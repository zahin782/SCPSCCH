import type { Express, Request, Response, NextFunction } from "express";
import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { createHash } from "crypto";

export function isProductionRuntime(): boolean {
  return process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
}

export function getAllowedOrigins(): Set<string> {
  const raw = process.env.ALLOWED_ORIGINS || "";
  const origins = raw
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return new Set(origins);
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

/** Short non-reversible hint for audit log display without exposing raw IPs or PII */
export function getSafeIpHint(req: Request): string {
  const ip = getClientIp(req);
  if (!ip || ip === "unknown") return "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 10);
}

export function isSecureRequest(req: Request): boolean {
  const proto = req.headers["x-forwarded-proto"];
  if (typeof proto === "string" && proto.split(",")[0].trim() === "https") {
    return true;
  }
  return req.secure || isProductionRuntime();
}

export function getRequestOriginHost(req: Request): string | null {
  const hostHeader = req.headers["x-forwarded-host"] ?? req.headers.host;
  if (typeof hostHeader !== "string" || hostHeader.trim().length === 0) {
    return null;
  }
  return hostHeader.split(",")[0].trim().toLowerCase();
}

export function isTrustedOrigin(req: Request): boolean {
  const originHeader = req.headers.origin;
  const refererHeader = req.headers.referer;
  const candidate =
    typeof originHeader === "string" && originHeader.length > 0
      ? originHeader
      : typeof refererHeader === "string" && refererHeader.length > 0
        ? refererHeader
        : null;

  if (!candidate) {
    // Same-origin non-browser clients (e.g. curl) may omit Origin; CSRF token check still protects mutations
    return true;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return false;
  }

  const normalizedOrigin = parsed.origin.toLowerCase();
  const allowedOrigins = getAllowedOrigins();
  if (allowedOrigins.has(normalizedOrigin)) {
    return true;
  }

  const requestHost = getRequestOriginHost(req);
  if (requestHost && parsed.host.toLowerCase() === requestHost) {
    return true;
  }

  return false;
}

export function applySecurityMiddleware(app: Express): void {
  const isProd = isProductionRuntime();

  // Trust first proxy so req.ip / req.secure / X-Forwarded-* behave correctly on Vercel/Cloud Run
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  // Helmet with CSP compatible with Google Fonts, Formfacade embed, and preview iframe
  app.use(
    helmet({
      frameguard: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: "same-site" },
      contentSecurityPolicy: {
        useDefaults: false,
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: isProd
            ? ["'self'", "'unsafe-inline'", "https://formfacade.com", "https://*.formfacade.com"]
            : [
                "'self'",
                "'unsafe-inline'",
                "'unsafe-eval'",
                "https://formfacade.com",
                "https://*.formfacade.com",
              ],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
          imgSrc: ["'self'", "data:", "blob:", "https:"],
          connectSrc: isProd
            ? ["'self'", "https://formfacade.com", "https://*.formfacade.com"]
            : [
                "'self'",
                "ws:",
                "wss:",
                "https://formfacade.com",
                "https://*.formfacade.com",
              ],
          frameSrc: [
            "'self'",
            "https://formfacade.com",
            "https://*.formfacade.com",
            "https://docs.google.com",
          ],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'self'", "https://aistudio.google.com", "https://*.google.com"],
        },
      },
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      hsts: isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
    })
  );

  // Strict CORS — never wildcard "*"; only explicitly allowlisted origins receive CORS headers
  app.use((req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    if (typeof origin === "string" && origin.length > 0) {
      const normalized = origin.replace(/\/+$/, "").toLowerCase();
      const allowed = getAllowedOrigins();
      const requestHost = getRequestOriginHost(req);
      let isSameHost = false;
      try {
        isSameHost = Boolean(requestHost && new URL(origin).host.toLowerCase() === requestHost);
      } catch {
        isSameHost = false;
      }

      if (allowed.has(normalized) || isSameHost) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Access-Control-Allow-Credentials", "true");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
        res.setHeader(
          "Access-Control-Allow-Headers",
          "Content-Type, X-CSRF-Token, X-Requested-With"
        );
        res.setHeader("Vary", "Origin");
      }
    }

    if (req.method === "OPTIONS") {
      return res.status(204).end();
    }
    next();
  });

  // Reasonable request body size limits
  app.use(express.json({ limit: "64kb" }));
  app.use(express.urlencoded({ extended: false, limit: "64kb" }));
  app.use(cookieParser());
}

export function safeErrorHandler(
  err: { status?: number; statusCode?: number; type?: string; message?: string },
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (res.headersSent) return;

  if (err?.type === "entity.too.large") {
    res.status(413).json({ message: "Request payload too large" });
    return;
  }

  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ message: "Invalid JSON payload" });
    return;
  }

  const rawStatus = err?.status || err?.statusCode || 500;
  const status = rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
  const isProd = isProductionRuntime();

  if (status >= 500) {
    console.error("[Server] Internal error occurred (status %d)", status);
  }

  res.status(status).json({
    message: status >= 500 && isProd ? "Internal Server Error" : status >= 500 ? "Internal Server Error" : err.message || "Request failed",
  });
}
