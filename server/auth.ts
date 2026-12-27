import bcrypt from "bcryptjs";
import { createHash, randomBytes, timingSafeEqual } from "crypto";
import type { Request, Response, NextFunction } from "express";
import {
  sessionsRepo,
  settingsRepo,
  isPersistentDbActive,
  type AdminSessionRecord,
} from "./db";
import {
  isProductionRuntime,
  isSecureRequest,
  isTrustedOrigin,
  getSafeIpHint,
} from "./security";

export const SESSION_COOKIE_NAME = "scpsc_admin_session";
const ADMIN_HASH_SETTINGS_KEY = "admin_password_hash";
const BCRYPT_ROUNDS = 12;

// Fallback ephemeral secret only for non-production environments; production fails closed without SESSION_SECRET
const devEphemeralSecret = randomBytes(32).toString("hex");

function getSessionSecret(): string | null {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }
  if (isProductionRuntime()) {
    return null;
  }
  return devEphemeralSecret;
}

export function getSessionTtlMs(): number {
  const rawMinutes = Number(process.env.SESSION_TTL_MINUTES);
  const clampedMinutes =
    Number.isFinite(rawMinutes) && rawMinutes >= 15 && rawMinutes <= 720
      ? rawMinutes
      : 120; // Default: 2 hours
  return clampedMinutes * 60 * 1000;
}

export function hashSessionToken(rawToken: string): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("Session secret is not configured");
  }
  return createHash("sha256").update(`${secret}:${rawToken}`).digest("hex");
}

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
}

export async function verifyPassword(plainPassword: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(plainPassword, hash);
  } catch {
    return false;
  }
}

export interface CredentialState {
  configured: boolean;
  managedByEnv: boolean;
  hash: string | null;
  setupAllowed: boolean;
}

export async function getCredentialState(): Promise<CredentialState> {
  const envHash = process.env.ADMIN_PASSWORD_HASH?.trim() || "";
  if (envHash.length > 0 && (envHash.startsWith("$2a$") || envHash.startsWith("$2b$") || envHash.startsWith("$2y$"))) {
    return {
      configured: true,
      managedByEnv: true,
      hash: envHash,
      setupAllowed: false,
    };
  }

  const dbHash = await settingsRepo.get(ADMIN_HASH_SETTINGS_KEY);
  if (dbHash && dbHash.length > 0) {
    return {
      configured: true,
      managedByEnv: false,
      hash: dbHash,
      setupAllowed: false,
    };
  }

  // First-run setup allowed when no password hash is configured (in production only if explicitly enabled)
  const allowFirstRunInProd = process.env.ALLOW_FIRST_RUN_SETUP === "true";
  return {
    configured: false,
    managedByEnv: false,
    hash: null,
    setupAllowed: !isProductionRuntime() || allowFirstRunInProd,
  };
}

export async function claimInitialAdminPassword(plainPassword: string): Promise<boolean> {
  const hash = await hashPassword(plainPassword);
  return settingsRepo.claimIfUnset(ADMIN_HASH_SETTINGS_KEY, hash);
}

export async function updateAdminPasswordHash(plainPassword: string): Promise<void> {
  const hash = await hashPassword(plainPassword);
  await settingsRepo.set(ADMIN_HASH_SETTINGS_KEY, hash);
}

export function isAuthSystemReady(): { ready: boolean; reason?: string } {
  if (isProductionRuntime()) {
    if (!isPersistentDbActive()) {
      return { ready: false, reason: "Persistent session storage is unavailable" };
    }
    if (!getSessionSecret()) {
      return { ready: false, reason: "SESSION_SECRET is missing or too short (min 32 chars)" };
    }
  }
  return { ready: true };
}

export function setSessionCookie(req: Request, res: Response, rawToken: string, expiresAt: Date): void {
  const secure = isSecureRequest(req);
  const maxAgeSeconds = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));

  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    "Path=/",
    "HttpOnly",
    `Max-Age=${maxAgeSeconds}`,
    `Expires=${expiresAt.toUTCString()}`,
  ];

  if (secure) {
    // SameSite=None + Partitioned + Secure supports both HTTPS production and embedded HTTPS preview frames
    parts.push("Secure", "SameSite=None", "Partitioned");
  } else {
    parts.push("SameSite=Lax");
  }

  res.setHeader("Set-Cookie", parts.join("; "));
}

export function clearSessionCookie(req: Request, res: Response): void {
  const secure = isSecureRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "Max-Age=0",
    "Expires=Thu, 01 Jan 1970 00:00:00 GMT",
  ];

  if (secure) {
    parts.push("Secure", "SameSite=None", "Partitioned");
  } else {
    parts.push("SameSite=Lax");
  }

  res.setHeader("Set-Cookie", parts.join("; "));
}

export function extractRawSessionToken(req: Request): string | null {
  const cookieValue = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieValue === "string" && cookieValue.length >= 24) {
    return cookieValue;
  }
  return null;
}

export async function createAdminSession(req: Request, res: Response): Promise<AdminSessionRecord> {
  const rawToken = randomBytes(32).toString("base64url");
  const csrfToken = randomBytes(24).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + getSessionTtlMs());

  const session = await sessionsRepo.create({
    tokenHash,
    csrfToken,
    expiresAt,
    ipHint: getSafeIpHint(req),
    userAgent: String(req.headers["user-agent"] || "unknown").slice(0, 250),
  });

  setSessionCookie(req, res, rawToken, expiresAt);
  return session;
}

export interface SafeSessionInfo {
  idPrefix: string;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  csrfToken: string;
  ttlMinutes: number;
  userAgent: string;
}

export function toSafeSessionInfo(session: AdminSessionRecord): SafeSessionInfo {
  return {
    idPrefix: `sess_${session.token_hash.slice(0, 8)}`,
    createdAt: session.created_at,
    lastSeenAt: session.last_seen_at,
    expiresAt: session.expires_at,
    csrfToken: session.csrf_token,
    ttlMinutes: Math.round(getSessionTtlMs() / 60000),
    userAgent: session.user_agent,
  };
}

export function safeCompareTokens(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      adminSession?: AdminSessionRecord;
    }
  }
}

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const health = isAuthSystemReady();
  if (!health.ready) {
    res.status(503).json({ message: "Authentication service unavailable" });
    return;
  }

  const rawToken = extractRawSessionToken(req);
  if (!rawToken) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const tokenHash = hashSessionToken(rawToken);
    const session = await sessionsRepo.findActiveByTokenHash(tokenHash);
    if (!session) {
      clearSessionCookie(req, res);
      res.status(401).json({ message: "Session expired or invalid" });
      return;
    }

    await sessionsRepo.touch(session.id);
    req.adminSession = session;
    next();
  } catch {
    res.status(503).json({ message: "Authentication service unavailable" });
  }
}

export function requireCsrfAndOrigin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    next();
    return;
  }

  if (!isTrustedOrigin(req)) {
    res.status(403).json({ message: "Cross-origin request rejected" });
    return;
  }

  const session = req.adminSession;
  if (!session) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const csrfHeader = req.headers["x-csrf-token"];
  if (typeof csrfHeader !== "string" || !safeCompareTokens(csrfHeader, session.csrf_token)) {
    res.status(403).json({ message: "Invalid CSRF token" });
    return;
  }

  next();
}

export function verifyOriginOnly(req: Request, res: Response, next: NextFunction): void {
  if (!isTrustedOrigin(req)) {
    res.status(403).json({ message: "Cross-origin request rejected" });
    return;
  }
  next();
}
