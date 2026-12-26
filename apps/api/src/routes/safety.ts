import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { errorResponse, GpsPointSchema, okResponse, SportTypeSchema } from "@atech/shared";
import { authenticate, requireRoles } from "../auth/rbac.js";
import {
  computeHeatIndexAdvisory,
  screenActivityTelemetry,
  type AntiCheatFlagRecord
} from "../safety/anti-cheat.js";

export interface SosEventRecord {
  id: string;
  userId: string;
  pinLat: number;
  pinLng: number;
  sosPinUrl: string;
  emergencyContact: string;
  status: "active" | "resolved";
  createdAt: string;
  resolvedAt: string | null;
}

export class InMemorySafetyStore {
  private flags = new Map<string, AntiCheatFlagRecord>();
  private fingerprints = new Set<string>();
  private sosEvents = new Map<string, SosEventRecord>();

  screenAndSave(input: {
    activityId: string;
    sport: "run" | "trail_run" | "walk" | "cycle" | "treadmill";
    points: Array<{ lat: number; lng: number; timestampMs: number; cadenceSpm?: number }>;
  }): AntiCheatFlagRecord[] {
    const { flags, fingerprint } = screenActivityTelemetry({
      activityId: input.activityId,
      sport: input.sport,
      points: input.points,
      existingFingerprints: this.fingerprints
    });
    this.fingerprints.add(fingerprint);
    for (const f of flags) {
      this.flags.set(f.id, f);
    }
    return flags;
  }

  listFlags(): AntiCheatFlagRecord[] {
    return Array.from(this.flags.values());
  }

  reviewFlag(
    flagId: string,
    decision: "verified" | "flagged" | "disqualified",
    reviewerId: string
  ): AntiCheatFlagRecord | null {
    const flag = this.flags.get(flagId);
    if (!flag) return null;
    flag.decision = decision;
    flag.reviewedBy = reviewerId;
    flag.reviewedAt = new Date().toISOString();
    return flag;
  }

  createSos(userId: string, lat: number, lng: number, emergencyContact: string): SosEventRecord {
    const id = randomUUID();
    const record: SosEventRecord = {
      id,
      userId,
      pinLat: lat,
      pinLng: lng,
      sosPinUrl: `https://atechfitness.app/sos/${id}?lat=${lat}&lng=${lng}`,
      emergencyContact,
      status: "active",
      createdAt: new Date().toISOString(),
      resolvedAt: null
    };
    this.sosEvents.set(id, record);
    return record;
  }

  resolveSos(userId: string, id: string): SosEventRecord | null {
    const sos = this.sosEvents.get(id);
    if (!sos || sos.userId !== userId) return null;
    sos.status = "resolved";
    sos.resolvedAt = new Date().toISOString();
    return sos;
  }
}

const ScreenRequestSchema = z.object({
  activityId: z.string().min(1),
  sport: SportTypeSchema.default("run"),
  points: z.array(GpsPointSchema).min(2)
});

const ReviewFlagSchema = z.object({
  decision: z.enum(["verified", "flagged", "disqualified"])
});

const SosRequestSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  emergencyContact: z.string().min(3).max(120)
});

const TreadmillCalibrateSchema = z.object({
  cadenceSpm: z.number().min(100).max(240),
  beltSpeedKph: z.number().min(3).max(25),
  durationMinutes: z.number().positive()
});

export async function registerSafetyRoutes(
  app: FastifyInstance,
  store: InMemorySafetyStore
): Promise<void> {
  app.post("/api/safety/anti-cheat/screen", { preHandler: [authenticate] }, async (request, reply) => {
    const parsed = ScreenRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send(errorResponse("VALIDATION_ERROR", "Invalid telemetry screening payload"));
    }

    const flags = store.screenAndSave(parsed.data);
    return reply.code(200).send(
      okResponse({
        activityId: parsed.data.activityId,
        clean: flags.length === 0,
        flags
      })
    );
  });

  app.get(
    "/api/admin/anti-cheat/flags",
    { preHandler: [authenticate, requireRoles("organizer", "super_admin")] },
    async (_request, reply) => {
      const flags = store.listFlags();
      return reply.code(200).send(okResponse(flags, { total: flags.length }));
    }
  );

  app.patch<{ Params: { id: string } }>(
    "/api/admin/anti-cheat/flags/:id",
    { preHandler: [authenticate, requireRoles("organizer", "super_admin")] },
    async (request, reply) => {
      const parsed = ReviewFlagSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send(errorResponse("VALIDATION_ERROR", "Invalid decision"));
      }
      const updated = store.reviewFlag(
        request.params.id,
        parsed.data.decision,
        request.authUser!.sub
      );
      if (!updated) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Anti-cheat flag not found"));
      }
      return reply.code(200).send(okResponse(updated));
    }
  );

  app.get<{ Querystring: { tempC?: string; humidityPct?: string } }>(
    "/api/safety/heat-advisory",
    async (request, reply) => {
      const tempC = Number(request.query.tempC ?? 31);
      const humidityPct = Number(request.query.humidityPct ?? 75);
      if (!Number.isFinite(tempC) || !Number.isFinite(humidityPct)) {
        return reply.code(400).send(errorResponse("VALIDATION_ERROR", "Invalid weather inputs"));
      }
      const advisory = computeHeatIndexAdvisory(tempC, humidityPct);
      return reply.code(200).send(okResponse({ tempC, humidityPct, ...advisory }));
    }
  );

  app.post("/api/safety/sos", { preHandler: [authenticate] }, async (request, reply) => {
    const parsed = SosRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send(errorResponse("VALIDATION_ERROR", "Invalid SOS beacon payload"));
    }
    const sos = store.createSos(
      request.authUser!.sub,
      parsed.data.lat,
      parsed.data.lng,
      parsed.data.emergencyContact
    );
    return reply.code(201).send(okResponse(sos));
  });

  app.post<{ Params: { id: string } }>(
    "/api/safety/sos/:id/resolve",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const resolved = store.resolveSos(request.authUser!.sub, request.params.id);
      if (!resolved) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "SOS event not found"));
      }
      return reply.code(200).send(okResponse(resolved));
    }
  );

  app.post(
    "/api/safety/treadmill-calibrate",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const parsed = TreadmillCalibrateSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply
          .code(400)
          .send(errorResponse("VALIDATION_ERROR", "Invalid treadmill calibration inputs"));
      }
      const metersPerMin = (parsed.data.beltSpeedKph * 1000) / 60;
      const strideLengthM = Math.round((metersPerMin / parsed.data.cadenceSpm) * 1000) / 1000;
      const calibratedDistanceKm =
        Math.round(((parsed.data.beltSpeedKph * parsed.data.durationMinutes) / 60) * 100) / 100;

      return reply.code(200).send(
        okResponse({
          cadenceSpm: parsed.data.cadenceSpm,
          beltSpeedKph: parsed.data.beltSpeedKph,
          strideLengthM,
          calibratedDistanceKm
        })
      );
    }
  );
}
