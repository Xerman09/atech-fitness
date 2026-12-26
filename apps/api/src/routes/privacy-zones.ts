import type { FastifyInstance } from "fastify";
import { errorResponse, okResponse, PrivacyZoneInputSchema } from "@atech/shared";
import { authenticate } from "../auth/rbac.js";
import type { AuthAndPrivacyStore } from "../auth/store.js";

const PartialPrivacyZoneSchema = PrivacyZoneInputSchema.partial();

export async function registerPrivacyZoneRoutes(
  app: FastifyInstance,
  store: AuthAndPrivacyStore
): Promise<void> {
  app.get("/api/privacy-zones", { preHandler: [authenticate] }, async (request, reply) => {
    const zones = await store.listPrivacyZones(request.authUser!.sub);
    return reply.code(200).send(okResponse(zones, { total: zones.length }));
  });

  app.post("/api/privacy-zones", { preHandler: [authenticate] }, async (request, reply) => {
    const parsed = PrivacyZoneInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send(
          errorResponse(
            "VALIDATION_ERROR",
            "Privacy zone radius must be between 200m and 1000m",
            parsed.error.flatten()
          )
        );
    }

    const zone = await store.createPrivacyZone(request.authUser!.sub, parsed.data);
    return reply.code(201).send(okResponse(zone));
  });

  app.patch<{ Params: { id: string } }>(
    "/api/privacy-zones/:id",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const parsed = PartialPrivacyZoneSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply
          .code(400)
          .send(errorResponse("VALIDATION_ERROR", "Invalid privacy zone update", parsed.error.flatten()));
      }

      const updated = await store.updatePrivacyZone(
        request.authUser!.sub,
        request.params.id,
        parsed.data
      );
      if (!updated) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Privacy zone not found"));
      }
      return reply.code(200).send(okResponse(updated));
    }
  );

  app.delete<{ Params: { id: string } }>(
    "/api/privacy-zones/:id",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const deleted = await store.softDeletePrivacyZone(request.authUser!.sub, request.params.id);
      if (!deleted) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Privacy zone not found"));
      }
      return reply.code(200).send(okResponse({ deleted: true, id: request.params.id }));
    }
  );
}
