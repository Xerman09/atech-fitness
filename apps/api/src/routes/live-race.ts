import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { errorResponse, okResponse } from "@atech/shared";
import { authenticate } from "../auth/rbac.js";

export interface LiveRaceParticipant {
  roomId: string;
  challengeId: string;
  runnerId: string;
  runnerName: string;
  corral: string;
  spectatorToken: string;
  liveLat: number | null;
  liveLng: number | null;
  currentRoad: string;
  distanceM: number;
  paceSecKm: number;
  ghostTargetPaceSecKm: number;
  ghostDeltaSec: number;
  rank: number;
  gapToLeaderM: number;
  updatedAt: string;
}

export interface LiveCheerRecord {
  id: string;
  roomId: string;
  senderName: string;
  message: string;
  createdAt: string;
}

export class InMemoryLiveRaceStore {
  private participants = new Map<string, LiveRaceParticipant>();
  private cheers = new Map<string, LiveCheerRecord[]>();
  private listeners = new Map<string, Set<(event: string) => void>>();

  join(input: {
    challengeId: string;
    runnerId: string;
    runnerName: string;
    corral: string;
    ghostTargetPaceSecKm: number;
  }): LiveRaceParticipant {
    const roomId = randomUUID();
    const spectatorToken = `spec-${randomUUID().slice(0, 8)}`;
    const participant: LiveRaceParticipant = {
      roomId,
      challengeId: input.challengeId,
      runnerId: input.runnerId,
      runnerName: input.runnerName,
      corral: input.corral,
      spectatorToken,
      liveLat: null,
      liveLng: null,
      currentRoad: "Starting Corral",
      distanceM: 0,
      paceSecKm: 0,
      ghostTargetPaceSecKm: input.ghostTargetPaceSecKm,
      ghostDeltaSec: 0,
      rank: 1,
      gapToLeaderM: 0,
      updatedAt: new Date().toISOString()
    };
    this.participants.set(roomId, participant);
    this.recomputeRanks(input.challengeId);
    return participant;
  }

  findByRoomId(roomId: string): LiveRaceParticipant | null {
    return this.participants.get(roomId) ?? null;
  }

  findBySpectatorToken(token: string): LiveRaceParticipant | null {
    for (const p of this.participants.values()) {
      if (p.spectatorToken === token) return p;
    }
    return null;
  }

  updateTelemetry(
    roomId: string,
    input: { lat: number; lng: number; distanceM: number; paceSecKm: number; currentRoad?: string }
  ): LiveRaceParticipant | null {
    const p = this.participants.get(roomId);
    if (!p) return null;

    p.liveLat = input.lat;
    p.liveLng = input.lng;
    p.distanceM = input.distanceM;
    p.paceSecKm = input.paceSecKm;
    if (input.currentRoad) p.currentRoad = input.currentRoad;

    // Adaptive Ghost Pacer delta: negative = ahead of ghost, positive = behind ghost
    const completedKm = input.distanceM / 1000;
    p.ghostDeltaSec = Math.round((input.paceSecKm - p.ghostTargetPaceSecKm) * completedKm);
    p.updatedAt = new Date().toISOString();

    this.recomputeRanks(p.challengeId);
    this.broadcast(roomId, JSON.stringify({ type: "telemetry_update", data: p }));
    return p;
  }

  addCheer(roomId: string, senderName: string, message: string): LiveCheerRecord | null {
    if (!this.participants.has(roomId)) return null;
    const cheer: LiveCheerRecord = {
      id: randomUUID(),
      roomId,
      senderName,
      message,
      createdAt: new Date().toISOString()
    };
    const list = this.cheers.get(roomId) ?? [];
    list.push(cheer);
    this.cheers.set(roomId, list);
    this.broadcast(roomId, JSON.stringify({ type: "live_cheer", data: cheer }));
    return cheer;
  }

  getCheers(roomId: string): LiveCheerRecord[] {
    return this.cheers.get(roomId) ?? [];
  }

  subscribe(roomId: string, listener: (event: string) => void): () => void {
    let set = this.listeners.get(roomId);
    if (!set) {
      set = new Set();
      this.listeners.set(roomId, set);
    }
    set.add(listener);
    return () => {
      set?.delete(listener);
    };
  }

  private broadcast(roomId: string, payload: string): void {
    const set = this.listeners.get(roomId);
    if (!set) return;
    for (const listener of set) {
      listener(payload);
    }
  }

  private recomputeRanks(challengeId: string): void {
    const runners = Array.from(this.participants.values())
      .filter((p) => p.challengeId === challengeId)
      .sort((a, b) => b.distanceM - a.distanceM);

    const leaderDist = runners[0]?.distanceM ?? 0;
    runners.forEach((runner, idx) => {
      runner.rank = idx + 1;
      runner.gapToLeaderM = Math.max(0, Math.round(leaderDist - runner.distanceM));
    });
  }
}

const JoinRoomSchema = z.object({
  challengeId: z.string().min(1),
  corral: z.enum(["A", "B", "C"]).default("A"),
  ghostTargetPaceSecKm: z.number().min(150).max(900).default(330)
});

const TelemetrySchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  distanceM: z.number().min(0),
  paceSecKm: z.number().min(0),
  currentRoad: z.string().max(120).optional()
});

const CheerSchema = z.object({
  senderName: z.string().min(1).max(60),
  message: z.string().min(1).max(160)
});

export async function registerLiveRaceRoutes(
  app: FastifyInstance,
  store: InMemoryLiveRaceStore
): Promise<void> {
  app.post("/api/live-races/join", { preHandler: [authenticate] }, async (request, reply) => {
    const parsed = JoinRoomSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send(errorResponse("VALIDATION_ERROR", "Invalid live race join payload", parsed.error.flatten()));
    }

    const participant = store.join({
      challengeId: parsed.data.challengeId,
      runnerId: request.authUser!.sub,
      runnerName: request.authUser!.username,
      corral: parsed.data.corral,
      ghostTargetPaceSecKm: parsed.data.ghostTargetPaceSecKm
    });

    return reply.code(201).send(
      okResponse({
        ...participant,
        corralCountdownSec: 10,
        spectatorUrl: `/live/${participant.spectatorToken}`
      })
    );
  });

  app.post<{ Params: { roomId: string } }>(
    "/api/live-races/:roomId/telemetry",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const parsed = TelemetrySchema.safeParse(request.body);
      if (!parsed.success) {
        return reply
          .code(400)
          .send(errorResponse("VALIDATION_ERROR", "Invalid telemetry update", parsed.error.flatten()));
      }

      const updated = store.updateTelemetry(request.params.roomId, parsed.data);
      if (!updated) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Live race room not found"));
      }
      return reply.code(200).send(okResponse(updated));
    }
  );

  // Zero-login spectator view
  app.get<{ Params: { token: string } }>("/api/spectator/:token", async (request, reply) => {
    const participant = store.findBySpectatorToken(request.params.token);
    if (!participant) {
      return reply.code(404).send(errorResponse("NOT_FOUND", "Live spectator link not found"));
    }
    return reply.code(200).send(
      okResponse({
        runnerName: participant.runnerName,
        corral: participant.corral,
        currentRoad: participant.currentRoad,
        distanceM: participant.distanceM,
        paceSecKm: participant.paceSecKm,
        rank: participant.rank,
        gapToLeaderM: participant.gapToLeaderM,
        liveLat: participant.liveLat,
        liveLng: participant.liveLng,
        cheers: store.getCheers(participant.roomId)
      })
    );
  });

  // Zero-login spectator Send Cheer
  app.post<{ Params: { token: string } }>("/api/spectator/:token/cheer", async (request, reply) => {
    const participant = store.findBySpectatorToken(request.params.token);
    if (!participant) {
      return reply.code(404).send(errorResponse("NOT_FOUND", "Live spectator link not found"));
    }

    const parsed = CheerSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send(errorResponse("VALIDATION_ERROR", "Invalid cheer payload", parsed.error.flatten()));
    }

    const cheer = store.addCheer(participant.roomId, parsed.data.senderName, parsed.data.message);
    return reply.code(201).send(okResponse(cheer));
  });

  // Live Race Room WebSocket
  app.get<{ Params: { roomId: string } }>(
    "/ws/live-race/:roomId",
    { websocket: true },
    (socket, request) => {
      const unsubscribe = store.subscribe(request.params.roomId, (event) => {
        socket.send(event);
      });
      socket.on("close", () => {
        unsubscribe();
      });
    }
  );
}
