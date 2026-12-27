import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import rateLimit from "express-rate-limit";
import {
  initializeDatabase,
  isPersistentDbActive,
  eventsRepo,
  projectsRepo,
  applicationsRepo,
  sessionsRepo,
  activityRepo,
  loginAttemptsRepo,
} from "./db";
import {
  requireAdmin,
  requireCsrfAndOrigin,
  verifyOriginOnly,
  getCredentialState,
  claimInitialAdminPassword,
  updateAdminPasswordHash,
  verifyPassword,
  createAdminSession,
  clearSessionCookie,
  extractRawSessionToken,
  hashSessionToken,
  toSafeSessionInfo,
  isAuthSystemReady,
} from "./auth";
import { getSafeIpHint } from "./security";
import {
  positiveIntIdSchema,
  eventPayloadSchema,
  projectPayloadSchema,
  applicationCreateSchema,
  applicationUpdateSchema,
  loginPayloadSchema,
  setupPasswordSchema,
  changePasswordSchema,
  paginationQuerySchema,
  formatZodError,
} from "./validation";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_LOGINS = 5;

const loginRateLimiter = rateLimit({
  windowMs: LOGIN_WINDOW_MS,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many authentication attempts. Please try again later." },
});

const applicationRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many submissions. Please try again later." },
});

function parseIdParam(req: Request, res: Response): number | null {
  const parsed = positiveIntIdSchema.safeParse(req.params.id);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid resource ID" });
    return null;
  }
  return parsed.data;
}

export async function registerRoutes(app: Express): Promise<Server> {
  await initializeDatabase();

  // Public health endpoint (no internal secrets or stack info)
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // --- Admin Auth & Session Management ---

  app.get("/api/admin/session", async (req, res) => {
    try {
      const health = isAuthSystemReady();
      if (!health.ready) {
        return res.status(503).json({
          authenticated: false,
          setupRequired: false,
          unavailable: true,
          message: "Authentication service unavailable",
        });
      }

      const creds = await getCredentialState();
      const rawToken = extractRawSessionToken(req);
      let activeSession = null;

      if (rawToken) {
        const tokenHash = hashSessionToken(rawToken);
        activeSession = await sessionsRepo.findActiveByTokenHash(tokenHash);
        if (activeSession) {
          await sessionsRepo.touch(activeSession.id);
        } else {
          clearSessionCookie(req, res);
        }
      }

      return res.json({
        authenticated: Boolean(activeSession),
        setupRequired: !creds.configured && creds.setupAllowed,
        unavailable: !creds.configured && !creds.setupAllowed,
        passwordManagedByEnv: creds.managedByEnv,
        persistentStorage: isPersistentDbActive(),
        session: activeSession ? toSafeSessionInfo(activeSession) : undefined,
      });
    } catch {
      return res.status(503).json({
        authenticated: false,
        setupRequired: false,
        unavailable: true,
        message: "Authentication service unavailable",
      });
    }
  });

  // One-time first-run setup when ADMIN_PASSWORD_HASH is unset and no hash is stored yet
  app.post("/api/admin/setup", loginRateLimiter, verifyOriginOnly, async (req, res) => {
    try {
      const health = isAuthSystemReady();
      if (!health.ready) {
        return res.status(503).json({ message: "Authentication service unavailable" });
      }

      const creds = await getCredentialState();
      if (creds.configured || !creds.setupAllowed) {
        return res.status(403).json({ message: "Admin setup is already completed or disabled" });
      }

      const parsed = setupPasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: formatZodError(parsed.error) });
      }

      const claimed = await claimInitialAdminPassword(parsed.data.password);
      if (!claimed) {
        return res.status(409).json({ message: "Admin password has already been configured" });
      }

      const session = await createAdminSession(req, res);
      await activityRepo.log({
        action: "ADMIN_SETUP",
        entityType: "auth",
        description: "Initial admin password configured and session started",
        ipHint: getSafeIpHint(req),
      });

      return res.status(201).json({
        authenticated: true,
        passwordManagedByEnv: false,
        persistentStorage: isPersistentDbActive(),
        session: toSafeSessionInfo(session),
      });
    } catch {
      return res.status(500).json({ message: "Failed to complete admin setup" });
    }
  });

  app.post("/api/admin/login", loginRateLimiter, verifyOriginOnly, async (req, res) => {
    try {
      const health = isAuthSystemReady();
      if (!health.ready) {
        return res.status(503).json({ message: "Authentication service unavailable" });
      }

      const ipKey = getSafeIpHint(req);
      const recentFailures = await loginAttemptsRepo.countRecent(ipKey, LOGIN_WINDOW_MS);
      if (recentFailures >= MAX_FAILED_LOGINS) {
        res.setHeader("Retry-After", String(Math.ceil(LOGIN_WINDOW_MS / 1000)));
        return res.status(429).json({
          message: "Too many failed login attempts. Please wait 15 minutes before trying again.",
        });
      }

      const creds = await getCredentialState();
      if (!creds.configured || !creds.hash) {
        return res.status(creds.setupAllowed ? 409 : 503).json({
          message: creds.setupAllowed
            ? "Admin setup required before signing in"
            : "Admin credentials are not configured",
        });
      }

      const parsed = loginPayloadSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: formatZodError(parsed.error) });
      }

      const isMatch = await verifyPassword(parsed.data.password, creds.hash);
      if (!isMatch) {
        await loginAttemptsRepo.recordFailure(ipKey);
        const updatedFailures = recentFailures + 1;
        await activityRepo.log({
          action: "ADMIN_LOGIN_FAILED",
          entityType: "auth",
          description: `Failed admin login attempt (${updatedFailures}/${MAX_FAILED_LOGINS})`,
          ipHint: ipKey,
        });

        if (updatedFailures >= MAX_FAILED_LOGINS) {
          res.setHeader("Retry-After", String(Math.ceil(LOGIN_WINDOW_MS / 1000)));
          return res.status(429).json({
            message: "Too many failed login attempts. Please wait 15 minutes before trying again.",
          });
        }

        return res.status(401).json({ message: "Invalid credentials" });
      }

      await loginAttemptsRepo.clear(ipKey);
      const session = await createAdminSession(req, res);

      await activityRepo.log({
        action: "ADMIN_LOGIN",
        entityType: "auth",
        description: "Admin signed in successfully",
        ipHint: ipKey,
      });

      return res.json({
        authenticated: true,
        passwordManagedByEnv: creds.managedByEnv,
        persistentStorage: isPersistentDbActive(),
        session: toSafeSessionInfo(session),
      });
    } catch {
      return res.status(500).json({ message: "Authentication failed" });
    }
  });

  app.post("/api/admin/logout", requireAdmin, requireCsrfAndOrigin, async (req, res) => {
    try {
      const session = req.adminSession!;
      await sessionsRepo.deleteByTokenHash(session.token_hash);
      clearSessionCookie(req, res);

      await activityRepo.log({
        action: "ADMIN_LOGOUT",
        entityType: "auth",
        description: "Admin signed out and session invalidated",
        ipHint: getSafeIpHint(req),
      });

      return res.json({ success: true });
    } catch {
      clearSessionCookie(req, res);
      return res.status(500).json({ message: "Failed to sign out cleanly" });
    }
  });

  app.post("/api/admin/password", requireAdmin, requireCsrfAndOrigin, async (req, res) => {
    try {
      const creds = await getCredentialState();
      if (!creds.configured || !creds.hash) {
        return res.status(503).json({ message: "Admin credentials are not configured" });
      }

      if (creds.managedByEnv) {
        return res.status(409).json({
          message:
            "Admin password is managed by the ADMIN_PASSWORD_HASH environment variable. Update it in your deployment environment.",
        });
      }

      const parsed = changePasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: formatZodError(parsed.error) });
      }

      const validCurrent = await verifyPassword(parsed.data.currentPassword, creds.hash);
      if (!validCurrent) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }

      await updateAdminPasswordHash(parsed.data.newPassword);

      // Invalidate all existing sessions and rotate the current session
      const currentSession = req.adminSession!;
      await sessionsRepo.deleteAllExcept(undefined);
      const rotated = await createAdminSession(req, res);

      await activityRepo.log({
        action: "PASSWORD_CHANGED",
        entityType: "auth",
        entityId: currentSession.id,
        description: "Admin password updated and previous sessions invalidated",
        ipHint: getSafeIpHint(req),
      });

      return res.json({
        success: true,
        session: toSafeSessionInfo(rotated),
      });
    } catch {
      return res.status(500).json({ message: "Failed to update password" });
    }
  });

  // --- Admin Dashboard Overview & Activity Log ---

  app.get("/api/admin/overview", requireAdmin, async (_req, res) => {
    try {
      const [events, projects, applications, activityData, activeSessionsCount] =
        await Promise.all([
          eventsRepo.list(),
          projectsRepo.list(),
          applicationsRepo.list(),
          activityRepo.list({ page: 1, pageSize: 8 }),
          sessionsRepo.countActive(),
        ]);

      const upcomingEvents = events.filter((e) => e.status === "upcoming");
      const archiveEvents = events.filter((e) => e.status === "archive");
      const featuredEvents = events.filter((e) => e.featured);
      const featuredProjects = projects.filter((p) => p.featured);
      const pendingApps = applications.filter((a) => a.status === "pending");
      const approvedApps = applications.filter((a) => a.status === "approved");
      const rejectedApps = applications.filter((a) => a.status === "rejected");

      return res.json({
        stats: {
          totalEvents: events.length,
          upcomingEventsCount: upcomingEvents.length,
          archiveEventsCount: archiveEvents.length,
          featuredEventsCount: featuredEvents.length,
          totalProjects: projects.length,
          featuredProjectsCount: featuredProjects.length,
          totalApplications: applications.length,
          pendingApplications: pendingApps.length,
          approvedApplications: approvedApps.length,
          rejectedApplications: rejectedApps.length,
          activeSessionsCount,
        },
        recentApplications: applications.slice(0, 5),
        upcomingEvents: upcomingEvents.slice(0, 5),
        recentActivity: activityData.items,
      });
    } catch {
      return res.status(500).json({ message: "Failed to load dashboard overview" });
    }
  });

  app.get("/api/admin/activity", requireAdmin, async (req, res) => {
    try {
      const parsed = paginationQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({ message: formatZodError(parsed.error) });
      }
      const { page, pageSize, search, entityType } = parsed.data;
      const result = await activityRepo.list({ page, pageSize, search, entityType });
      return res.json({
        items: result.items,
        total: result.total,
        page,
        pageSize,
      });
    } catch {
      return res.status(500).json({ message: "Failed to fetch activity log" });
    }
  });

  // --- Events Routes ---

  app.get("/api/events", async (_req, res) => {
    try {
      const rows = await eventsRepo.list();
      return res.json(rows);
    } catch {
      return res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    const id = parseIdParam(req, res);
    if (id === null) return;
    try {
      const row = await eventsRepo.findById(id);
      if (!row) {
        return res.status(404).json({ message: "Event not found" });
      }
      return res.json(row);
    } catch {
      return res.status(500).json({ message: "Failed to fetch event" });
    }
  });

  app.post("/api/events", requireAdmin, requireCsrfAndOrigin, async (req, res) => {
    try {
      const parsed = eventPayloadSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: formatZodError(parsed.error) });
      }
      const created = await eventsRepo.create({
        title: parsed.data.title,
        date: parsed.data.date,
        time: parsed.data.time ?? null,
        location: parsed.data.location ?? null,
        attendees: parsed.data.attendees ?? null,
        description: parsed.data.description ?? null,
        type: parsed.data.type,
        status: parsed.data.status,
        featured: parsed.data.featured,
        image: parsed.data.image ?? null,
      });

      await activityRepo.log({
        action: "EVENT_CREATED",
        entityType: "event",
        entityId: created.id,
        description: `Created event "${created.title}" (${created.status})`,
        ipHint: getSafeIpHint(req),
      });

      return res.status(201).json(created);
    } catch {
      return res.status(500).json({ message: "Failed to create event" });
    }
  });

  app.put("/api/events/:id", requireAdmin, requireCsrfAndOrigin, async (req, res) => {
    const id = parseIdParam(req, res);
    if (id === null) return;
    try {
      const parsed = eventPayloadSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: formatZodError(parsed.error) });
      }
      const existing = await eventsRepo.findById(id);
      if (!existing) {
        return res.status(404).json({ message: "Event not found" });
      }
      const updated = await eventsRepo.update(id, {
        title: parsed.data.title,
        date: parsed.data.date,
        time: parsed.data.time ?? null,
        location: parsed.data.location ?? null,
        attendees: parsed.data.attendees ?? null,
        description: parsed.data.description ?? null,
        type: parsed.data.type,
        status: parsed.data.status,
        featured: parsed.data.featured,
        image: parsed.data.image !== undefined ? parsed.data.image : existing.image,
      });

      await activityRepo.log({
        action: "EVENT_UPDATED",
        entityType: "event",
        entityId: id,
        description: `Updated event "${updated?.title ?? existing.title}"`,
        ipHint: getSafeIpHint(req),
      });

      return res.json(updated);
    } catch {
      return res.status(500).json({ message: "Failed to update event" });
    }
  });

  app.delete("/api/events/:id", requireAdmin, requireCsrfAndOrigin, async (req, res) => {
    const id = parseIdParam(req, res);
    if (id === null) return;
    try {
      const removed = await eventsRepo.remove(id);
      if (!removed) {
        return res.status(404).json({ message: "Event not found" });
      }

      await activityRepo.log({
        action: "EVENT_DELETED",
        entityType: "event",
        entityId: id,
        description: `Deleted event "${removed.title}"`,
        ipHint: getSafeIpHint(req),
      });

      return res.json({ message: "Event deleted" });
    } catch {
      return res.status(500).json({ message: "Failed to delete event" });
    }
  });

  // --- Projects Routes ---

  app.get("/api/projects", async (_req, res) => {
    try {
      const rows = await projectsRepo.list();
      return res.json(rows);
    } catch {
      return res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    const id = parseIdParam(req, res);
    if (id === null) return;
    try {
      const row = await projectsRepo.findById(id);
      if (!row) {
        return res.status(404).json({ message: "Project not found" });
      }
      return res.json(row);
    } catch {
      return res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", requireAdmin, requireCsrfAndOrigin, async (req, res) => {
    try {
      const parsed = projectPayloadSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: formatZodError(parsed.error) });
      }
      const created = await projectsRepo.create({
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        tech: parsed.data.tech,
        stars: parsed.data.stars,
        forks: parsed.data.forks,
        featured: parsed.data.featured,
        category: parsed.data.category,
        github_url: parsed.data.github_url ?? null,
        demo_url: parsed.data.demo_url ?? null,
      });

      await activityRepo.log({
        action: "PROJECT_CREATED",
        entityType: "project",
        entityId: created.id,
        description: `Created project "${created.title}" (${created.category})`,
        ipHint: getSafeIpHint(req),
      });

      return res.status(201).json(created);
    } catch {
      return res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.put("/api/projects/:id", requireAdmin, requireCsrfAndOrigin, async (req, res) => {
    const id = parseIdParam(req, res);
    if (id === null) return;
    try {
      const parsed = projectPayloadSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: formatZodError(parsed.error) });
      }
      const updated = await projectsRepo.update(id, {
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        tech: parsed.data.tech,
        stars: parsed.data.stars,
        forks: parsed.data.forks,
        featured: parsed.data.featured,
        category: parsed.data.category,
        github_url: parsed.data.github_url ?? null,
        demo_url: parsed.data.demo_url ?? null,
      });
      if (!updated) {
        return res.status(404).json({ message: "Project not found" });
      }

      await activityRepo.log({
        action: "PROJECT_UPDATED",
        entityType: "project",
        entityId: id,
        description: `Updated project "${updated.title}"`,
        ipHint: getSafeIpHint(req),
      });

      return res.json(updated);
    } catch {
      return res.status(500).json({ message: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", requireAdmin, requireCsrfAndOrigin, async (req, res) => {
    const id = parseIdParam(req, res);
    if (id === null) return;
    try {
      const removed = await projectsRepo.remove(id);
      if (!removed) {
        return res.status(404).json({ message: "Project not found" });
      }

      await activityRepo.log({
        action: "PROJECT_DELETED",
        entityType: "project",
        entityId: id,
        description: `Deleted project "${removed.title}"`,
        ipHint: getSafeIpHint(req),
      });

      return res.json({ message: "Project deleted" });
    } catch {
      return res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // --- Applications Routes ---

  app.post("/api/applications", applicationRateLimiter, async (req, res) => {
    try {
      const parsed = applicationCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: formatZodError(parsed.error) });
      }
      const created = await applicationsRepo.create({
        name: parsed.data.name,
        email: parsed.data.email,
        track: parsed.data.track ?? null,
        experience: parsed.data.experience ?? null,
        motivation: parsed.data.motivation ?? null,
      });
      // Do not echo back sensitive applicant data beyond safe acknowledgement
      return res.status(201).json({
        id: created.id,
        status: created.status,
        created_at: created.created_at,
      });
    } catch {
      return res.status(500).json({ message: "Failed to submit application" });
    }
  });

  app.get("/api/applications", requireAdmin, async (req, res) => {
    try {
      const all = await applicationsRepo.list();
      const usePaginated = req.query.paginated === "true";

      if (!usePaginated) {
        return res.json(all);
      }

      const parsed = paginationQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({ message: formatZodError(parsed.error) });
      }

      const { page, pageSize, search, status } = parsed.data;
      const counts = {
        all: all.length,
        pending: all.filter((a) => a.status === "pending").length,
        approved: all.filter((a) => a.status === "approved").length,
        rejected: all.filter((a) => a.status === "rejected").length,
      };

      let filtered = all;
      if (status && status !== "all") {
        filtered = filtered.filter((a) => a.status === status);
      }
      if (search) {
        const q = search.toLowerCase();
        filtered = filtered.filter(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            a.email.toLowerCase().includes(q) ||
            (a.track?.toLowerCase().includes(q) ?? false)
        );
      }

      const offset = (page - 1) * pageSize;
      return res.json({
        items: filtered.slice(offset, offset + pageSize),
        total: filtered.length,
        page,
        pageSize,
        counts,
      });
    } catch {
      return res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.put("/api/applications/:id", requireAdmin, requireCsrfAndOrigin, async (req, res) => {
    const id = parseIdParam(req, res);
    if (id === null) return;
    try {
      const parsed = applicationUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: formatZodError(parsed.error) });
      }
      const updated = await applicationsRepo.updateStatus(id, parsed.data.status);
      if (!updated) {
        return res.status(404).json({ message: "Application not found" });
      }

      await activityRepo.log({
        action: "APPLICATION_STATUS_UPDATED",
        entityType: "application",
        entityId: id,
        description: `Marked application #${id} as ${updated.status}`,
        ipHint: getSafeIpHint(req),
      });

      return res.json(updated);
    } catch {
      return res.status(500).json({ message: "Failed to update application" });
    }
  });

  app.delete("/api/applications/:id", requireAdmin, requireCsrfAndOrigin, async (req, res) => {
    const id = parseIdParam(req, res);
    if (id === null) return;
    try {
      const removed = await applicationsRepo.remove(id);
      if (!removed) {
        return res.status(404).json({ message: "Application not found" });
      }

      await activityRepo.log({
        action: "APPLICATION_DELETED",
        entityType: "application",
        entityId: id,
        description: `Deleted application #${id}`,
        ipHint: getSafeIpHint(req),
      });

      return res.json({ message: "Application deleted" });
    } catch {
      return res.status(500).json({ message: "Failed to delete application" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
