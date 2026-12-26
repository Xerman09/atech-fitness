import Fastify from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import { ATECH_SPEC_VERSION, okResponse } from "@atech/shared";
import { registerHealthRoutes, type HealthChecker } from "./routes/health.js";
import { registerAuthRoutes } from "./routes/auth.js";
import { registerPrivacyZoneRoutes } from "./routes/privacy-zones.js";
import { InMemoryActivityStore, registerActivityRoutes } from "./routes/activities.js";
import { InMemoryAuthAndPrivacyStore, type AuthAndPrivacyStore } from "./auth/store.js";

export interface BuildServerOptions {
  healthChecker?: HealthChecker;
  authStore?: AuthAndPrivacyStore;
  activityStore?: InMemoryActivityStore;
}

export function buildServer(options: BuildServerOptions = {}) {
  const app = Fastify({ logger: process.env.NODE_ENV !== "test" });
  const authStore = options.authStore ?? new InMemoryAuthAndPrivacyStore();
  const activityStore = options.activityStore ?? new InMemoryActivityStore();

  app.register(cors, {
    origin: process.env.CORS_ORIGIN ?? true,
    credentials: true
  });
  app.register(websocket);

  app.get("/", async () =>
    okResponse({
      service: "atech-fitness-api",
      version: ATECH_SPEC_VERSION
    })
  );

  app.register(async (instance) => {
    await registerHealthRoutes(instance, options.healthChecker);
    await registerAuthRoutes(instance, authStore);
    await registerPrivacyZoneRoutes(instance, authStore);
    await registerActivityRoutes(instance, activityStore);
  });

  return app;
}

if (process.env.NODE_ENV !== "test") {
  const port = Number(process.env.API_PORT ?? 4000);
  const host = process.env.API_HOST ?? "0.0.0.0";
  const server = buildServer();
  server.listen({ port, host }).catch((err) => {
    server.log.error(err);
    process.exit(1);
  });
}
