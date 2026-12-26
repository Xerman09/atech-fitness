import Fastify from "fastify";
import cors from "@fastify/cors";
import { ATECH_SPEC_VERSION, okResponse } from "@atech/shared";
import { registerHealthRoutes, type HealthChecker } from "./routes/health.js";

export interface BuildServerOptions {
  healthChecker?: HealthChecker;
}

export function buildServer(options: BuildServerOptions = {}) {
  const app = Fastify({ logger: process.env.NODE_ENV !== "test" });

  app.register(cors, {
    origin: process.env.CORS_ORIGIN ?? true,
    credentials: true
  });

  app.get("/", async () =>
    okResponse({
      service: "atech-fitness-api",
      version: ATECH_SPEC_VERSION
    })
  );

  app.register(async (instance) => {
    await registerHealthRoutes(instance, options.healthChecker);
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
