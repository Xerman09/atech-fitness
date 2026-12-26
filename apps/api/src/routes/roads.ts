import type { FastifyInstance } from "fastify";
import { okResponse } from "@atech/shared";
import { authenticate } from "../auth/rbac.js";
import type { InMemoryActivityStore } from "./activities.js";
import type { InMemoryRoadVaultStore } from "../roads/extractor.js";

export async function registerRoadRoutes(
  app: FastifyInstance,
  roadStore: InMemoryRoadVaultStore,
  activityStore: InMemoryActivityStore
): Promise<void> {
  app.get<{ Querystring: { q?: string } }>(
    "/api/roads",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const roads = roadStore.searchUserRoads(request.authUser!.sub, request.query.q);
      const totalKm = Math.round(roads.reduce((acc, r) => acc + r.totalKm, 0) * 100) / 100;
      return reply.code(200).send(
        okResponse(roads, {
          total: roads.length,
          totalKm
        })
      );
    }
  );

  app.get("/api/roads/heatmap", { preHandler: [authenticate] }, async (request, reply) => {
    const userActivities = activityStore.listByUser(request.authUser!.sub);
    const idSet = new Set(userActivities.map((a) => a.id));
    const geojson = roadStore.getUserHeatmapGeoJson(request.authUser!.sub, idSet);
    return reply.code(200).send(okResponse(geojson, { featureCount: geojson.features.length }));
  });

  app.get<{ Params: { id: string } }>(
    "/api/activities/:id/roads",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const roads = roadStore.getRoadsForActivity(request.params.id);
      return reply.code(200).send(okResponse(roads, { total: roads.length }));
    }
  );
}
