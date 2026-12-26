import Fastify from "fastify";
import cors from "@fastify/cors";
import { ATECH_SPEC_VERSION } from "@atech/shared";

export function buildServer() {
  const app = Fastify({ logger: true });

  app.register(cors, {
    origin: process.env.CORS_ORIGIN ?? true,
    credentials: true
  });

  app.get("/", async () => ({
    service: "atech-fitness-api",
    version: ATECH_SPEC_VERSION
  }));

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
