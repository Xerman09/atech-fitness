import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  errorResponse,
  GpsPointSchema,
  okResponse,
  SportTypeSchema,
  VisibilitySchema,
  type GpsPoint,
  type SportType,
  type Visibility
} from "@atech/shared";
import { haversineDistanceM } from "@atech/db";
import { authenticate } from "../auth/rbac.js";

export interface ActivityRecord {
  id: string;
  userId: string;
  slug: string;
  title: string;
  sport: SportType;
  visibility: Visibility;
  distanceM: number;
  durationSec: number;
  avgPaceSecKm: number;
  elevationGainM: number;
  avgCadenceSpm: number | null;
  rawPoints: GpsPoint[];
  maskedPoints: GpsPoint[];
  city: string | null;
  province: string | null;
  country: string;
  startedAt: string;
  finishedAt: string;
  kudosCount: number;
  commentsCount: number;
  isDeleted: boolean;
}

export class InMemoryActivityStore {
  private activities = new Map<string, ActivityRecord>();

  create(record: ActivityRecord): ActivityRecord {
    this.activities.set(record.id, record);
    return record;
  }

  listByUser(userId: string): ActivityRecord[] {
    return Array.from(this.activities.values())
      .filter((a) => a.userId === userId && !a.isDeleted)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  }

  findById(id: string): ActivityRecord | null {
    const act = this.activities.get(id);
    return act && !act.isDeleted ? act : null;
  }

  findBySlug(slug: string): ActivityRecord | null {
    for (const act of this.activities.values()) {
      if (act.slug === slug && !act.isDeleted) return act;
    }
    return null;
  }

  listPublic(): ActivityRecord[] {
    return Array.from(this.activities.values())
      .filter((a) => !a.isDeleted && a.visibility === "everyone")
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  }
}

const CreateActivitySchema = z.object({
  title: z.string().min(1).max(160),
  sport: SportTypeSchema.optional().default("run"),
  visibility: VisibilitySchema.optional().default("everyone"),
  city: z.string().max(100).optional(),
  province: z.string().max(100).optional(),
  points: z.array(GpsPointSchema).min(2)
});

function summarizePoints(points: GpsPoint[]): {
  distanceM: number;
  durationSec: number;
  avgPaceSecKm: number;
  elevationGainM: number;
  avgCadenceSpm: number | null;
} {
  let distanceM = 0;
  let elevationGainM = 0;
  const cadences: number[] = [];

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]!;
    const curr = points[i]!;
    distanceM += haversineDistanceM(prev.lat, prev.lng, curr.lat, curr.lng);
    if (prev.altitudeM != null && curr.altitudeM != null && curr.altitudeM > prev.altitudeM) {
      elevationGainM += curr.altitudeM - prev.altitudeM;
    }
    if (curr.cadenceSpm != null) cadences.push(curr.cadenceSpm);
  }

  const durationSec = Math.max(
    1,
    Math.round((points[points.length - 1]!.timestampMs - points[0]!.timestampMs) / 1000)
  );
  const avgPaceSecKm = distanceM > 10 ? durationSec / (distanceM / 1000) : 0;
  const avgCadenceSpm =
    cadences.length > 0 ? cadences.reduce((acc, v) => acc + v, 0) / cadences.length : null;

  return { distanceM, durationSec, avgPaceSecKm, elevationGainM, avgCadenceSpm };
}

export async function registerActivityRoutes(
  app: FastifyInstance,
  store: InMemoryActivityStore,
  onActivityCreated?: (activity: ActivityRecord) => Promise<void>,
  getActivityRoads?: (activityId: string) => unknown[]
): Promise<void> {
  app.post("/api/activities", { preHandler: [authenticate] }, async (request, reply) => {
    const parsed = CreateActivitySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send(errorResponse("VALIDATION_ERROR", "Invalid GPS activity payload", parsed.error.flatten()));
    }

    const summary = summarizePoints(parsed.data.points);
    const slugBase = parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 32);
    const shortId = randomUUID().slice(0, 6);

    const record: ActivityRecord = {
      id: randomUUID(),
      userId: request.authUser!.sub,
      slug: `${slugBase || "run"}-${shortId}`,
      title: parsed.data.title,
      sport: parsed.data.sport,
      visibility: parsed.data.visibility,
      distanceM: Math.round(summary.distanceM * 100) / 100,
      durationSec: summary.durationSec,
      avgPaceSecKm: Math.round(summary.avgPaceSecKm * 10) / 10,
      elevationGainM: Math.round(summary.elevationGainM * 10) / 10,
      avgCadenceSpm: summary.avgCadenceSpm ? Math.round(summary.avgCadenceSpm) : null,
      rawPoints: parsed.data.points,
      maskedPoints: parsed.data.points,
      city: parsed.data.city ?? "Baguio City",
      province: parsed.data.province ?? "Benguet",
      country: "Philippines",
      startedAt: new Date(parsed.data.points[0]!.timestampMs).toISOString(),
      finishedAt: new Date(parsed.data.points[parsed.data.points.length - 1]!.timestampMs).toISOString(),
      kudosCount: 0,
      commentsCount: 0,
      isDeleted: false
    };

    store.create(record);
    if (onActivityCreated) {
      await onActivityCreated(record);
    }

    return reply.code(201).send(okResponse(record));
  });

  app.get("/api/activities", { preHandler: [authenticate] }, async (request, reply) => {
    const items = store.listByUser(request.authUser!.sub);
    return reply.code(200).send(okResponse(items, { total: items.length }));
  });

  app.get<{ Params: { slug: string } }>("/api/public/run/:slug", async (request, reply) => {
    const activity = store.findBySlug(request.params.slug);
    if (!activity || activity.visibility !== "everyone") {
      return reply.code(404).send(errorResponse("NOT_FOUND", "Public run not found"));
    }
    return reply.code(200).send(
      okResponse({
        id: activity.id,
        slug: activity.slug,
        title: activity.title,
        sport: activity.sport,
        distanceM: activity.distanceM,
        durationSec: activity.durationSec,
        avgPaceSecKm: activity.avgPaceSecKm,
        elevationGainM: activity.elevationGainM,
        city: activity.city,
        province: activity.province,
        country: activity.country,
        startedAt: activity.startedAt,
        maskedPoints: activity.maskedPoints,
        roads: getActivityRoads ? getActivityRoads(activity.id) : [],
        kudosCount: activity.kudosCount,
        commentsCount: activity.commentsCount
      })
    );
  });

  // Queue 15s animated Route Replay MP4 export job
  app.post<{ Params: { id: string } }>(
    "/api/activities/:id/replay-mp4",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const activity = store.findById(request.params.id);
      if (!activity || activity.userId !== request.authUser!.sub) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Activity not found"));
      }
      return reply.code(202).send(
        okResponse({
          jobId: randomUUID(),
          activityId: activity.id,
          format: "mp4_15s_vertical_9_16",
          status: "queued",
          estimatedSeconds: 12
        })
      );
    }
  );

  // Live 1Hz GPS WebSocket stream
  app.get("/ws/gps/:sessionId", { websocket: true }, (socket) => {
    socket.on("message", (raw: Buffer | string) => {
      try {
        const parsed = JSON.parse(raw.toString()) as { type?: string; sessionId?: string };
        socket.send(
          JSON.stringify({
            type: "ack",
            receivedType: parsed.type ?? "unknown",
            sessionId: parsed.sessionId ?? null,
            serverTimeMs: Date.now()
          })
        );
      } catch {
        socket.send(JSON.stringify({ type: "error", message: "Invalid JSON payload" }));
      }
    });
  });
}
