import Fastify from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import { ATECH_SPEC_VERSION, okResponse } from "@atech/shared";
import { registerHealthRoutes, type HealthChecker } from "./routes/health.js";
import { registerAuthRoutes } from "./routes/auth.js";
import { registerPrivacyZoneRoutes } from "./routes/privacy-zones.js";
import { InMemoryActivityStore, registerActivityRoutes } from "./routes/activities.js";
import { registerRoadRoutes } from "./routes/roads.js";
import { InMemoryRaceStore, registerRaceRoutes } from "./routes/races.js";
import { InMemoryLiveRaceStore, registerLiveRaceRoutes } from "./routes/live-race.js";
import { InMemoryOrderStore, registerPaymentRoutes } from "./routes/payments.js";
import { InMemoryGamificationStore, registerGamificationRoutes } from "./routes/gamification.js";
import { InMemorySafetyStore, registerSafetyRoutes } from "./routes/safety.js";
import { InMemoryAuthAndPrivacyStore, type AuthAndPrivacyStore } from "./auth/store.js";
import { processSpatialJob } from "./workers/spatial-worker.js";
import { extractOrderedRoadSegments, InMemoryRoadVaultStore } from "./roads/extractor.js";

export interface BuildServerOptions {
  healthChecker?: HealthChecker;
  authStore?: AuthAndPrivacyStore;
  activityStore?: InMemoryActivityStore;
  roadStore?: InMemoryRoadVaultStore;
  raceStore?: InMemoryRaceStore;
  liveRaceStore?: InMemoryLiveRaceStore;
  orderStore?: InMemoryOrderStore;
  gamificationStore?: InMemoryGamificationStore;
  safetyStore?: InMemorySafetyStore;
}

export function buildServer(options: BuildServerOptions = {}) {
  const app = Fastify({ logger: process.env.NODE_ENV !== "test" });
  const authStore = options.authStore ?? new InMemoryAuthAndPrivacyStore();
  const activityStore = options.activityStore ?? new InMemoryActivityStore();
  const roadStore = options.roadStore ?? new InMemoryRoadVaultStore();
  const raceStore = options.raceStore ?? new InMemoryRaceStore();
  const liveRaceStore = options.liveRaceStore ?? new InMemoryLiveRaceStore();
  const orderStore = options.orderStore ?? new InMemoryOrderStore();
  const gamificationStore = options.gamificationStore ?? new InMemoryGamificationStore();
  const safetyStore = options.safetyStore ?? new InMemorySafetyStore();

  app.register(cors, {
    origin: process.env.CORS_ORIGIN ?? true,
    credentials: true
  });
  app.register(websocket);

  // Production security headers (CSP, HSTS, nosniff, DENY framing)
  app.addHook("onSend", async (_request, reply, payload) => {
    reply.header("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
    reply.header("X-Content-Type-Options", "nosniff");
    reply.header("X-Frame-Options", "DENY");
    reply.header("Referrer-Policy", "strict-origin-when-cross-origin");
    reply.header("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
    return payload;
  });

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
    await registerActivityRoutes(
      instance,
      activityStore,
      async (activity) => {
        const privacyZones = await authStore.listPrivacyZones(activity.userId);
        const spatial = await processSpatialJob({
          activityId: activity.id,
          userId: activity.userId,
          points: activity.rawPoints,
          privacyZones
        });
        activity.maskedPoints = spatial.maskedPoints;
        const segments = extractOrderedRoadSegments(activity.id, spatial.matchedPoints);
        roadStore.saveActivityRoads(activity.userId, activity.id, segments);
      },
      (activityId) => roadStore.getRoadsForActivity(activityId)
    );
    await registerRoadRoutes(instance, roadStore, activityStore);
    await registerRaceRoutes(instance, raceStore);
    await registerLiveRaceRoutes(instance, liveRaceStore);
    await registerPaymentRoutes(instance, orderStore);
    await registerGamificationRoutes(instance, gamificationStore);
    await registerSafetyRoutes(instance, safetyStore);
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
