import express from "express";
import type { IncomingMessage, ServerResponse } from "http";
import { registerRoutes } from "../server/routes";
import { applySecurityMiddleware, safeErrorHandler } from "../server/security";

const app = express();
applySecurityMiddleware(app);

let initialized = false;
let initPromise: Promise<void> | null = null;

async function getApp() {
  if (!initialized) {
    if (!initPromise) {
      initPromise = registerRoutes(app).then(() => {
        app.use(safeErrorHandler);
        initialized = true;
      });
    }
    await initPromise;
  }
  return app;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const expressApp = await getApp();
  return expressApp(req as express.Request, res as express.Response);
}
