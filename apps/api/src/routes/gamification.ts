import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { errorResponse, okResponse } from "@atech/shared";
import { authenticate } from "../auth/rbac.js";

export interface MedalRecord {
  id: string;
  userId: string;
  challengeId: string;
  title: string;
  distanceKey: string;
  tier: string;
  asset3dUrl: string;
  unlockedAt: string;
}

export interface ShoeRecord {
  id: string;
  userId: string;
  brand: string;
  model: string;
  nickname: string | null;
  kmLogged: number;
  maxKm: number;
  alertStatus: "ok" | "replace_soon" | "retire_now";
  isPrimary: boolean;
  isRetired: boolean;
}

export interface ClubBattleRecord {
  id: string;
  slug: string;
  name: string;
  city: string;
  monthlyGoalKm: number;
  monthlyLoggedKm: number;
  memberIds: string[];
}

export interface SegmentRecord {
  id: string;
  name: string;
  roadName: string;
  city: string;
  distanceM: number;
  elevGainM: number;
  efforts: Array<{
    userId: string;
    username: string;
    elapsedSec: number;
    paceSecKm: number;
    achievedAt: string;
  }>;
}

export class InMemoryGamificationStore {
  private medals = new Map<string, MedalRecord[]>();
  private shoes = new Map<string, ShoeRecord[]>();
  private xpMap = new Map<string, { xp: number; streakDays: number }>();
  private clubs = new Map<string, ClubBattleRecord>();
  private segments = new Map<string, SegmentRecord>();

  constructor() {
    this.clubs.set("club-baguio", {
      id: "club-baguio",
      slug: "baguio-pine-pacers",
      name: "Baguio Pine Pacers",
      city: "Baguio City",
      monthlyGoalKm: 1500,
      monthlyLoggedKm: 1124.5,
      memberIds: []
    });
    this.clubs.set("club-bgc", {
      id: "club-bgc",
      slug: "bgc-midnight-striders",
      name: "BGC Midnight Striders",
      city: "Taguig City",
      monthlyGoalKm: 1500,
      monthlyLoggedKm: 980.2,
      memberIds: []
    });

    this.segments.set("seg-session-climb", {
      id: "seg-session-climb",
      name: "Session Road Uphill Sprint",
      roadName: "Session Road",
      city: "Baguio City",
      distanceM: 1200,
      elevGainM: 68,
      efforts: [
        {
          userId: "seed-1",
          username: "alexreyes",
          elapsedSec: 342,
          paceSecKm: 285,
          achievedAt: new Date().toISOString()
        }
      ]
    });
  }

  getXp(userId: string) {
    return this.xpMap.get(userId) ?? { xp: 1250, streakDays: 6 };
  }

  awardXp(userId: string, xpGain: number) {
    const curr = this.getXp(userId);
    const next = { xp: curr.xp + xpGain, streakDays: curr.streakDays + 1 };
    this.xpMap.set(userId, next);
    return next;
  }

  listMedals(userId: string): MedalRecord[] {
    return this.medals.get(userId) ?? [];
  }

  unlockMedal(userId: string, input: Omit<MedalRecord, "id" | "userId" | "unlockedAt">): MedalRecord {
    const list = this.medals.get(userId) ?? [];
    const medal: MedalRecord = {
      id: randomUUID(),
      userId,
      ...input,
      unlockedAt: new Date().toISOString()
    };
    list.push(medal);
    this.medals.set(userId, list);
    this.awardXp(userId, 500);
    return medal;
  }

  private computeShoeAlert(kmLogged: number, maxKm: number): ShoeRecord["alertStatus"] {
    if (kmLogged >= maxKm) return "retire_now";
    if (kmLogged >= 500 || kmLogged >= maxKm * 0.8) return "replace_soon";
    return "ok";
  }

  listShoes(userId: string): ShoeRecord[] {
    return this.shoes.get(userId) ?? [];
  }

  addShoe(
    userId: string,
    input: { brand: string; model: string; nickname?: string; maxKm: number; isPrimary?: boolean }
  ): ShoeRecord {
    const list = this.shoes.get(userId) ?? [];
    const shoe: ShoeRecord = {
      id: randomUUID(),
      userId,
      brand: input.brand,
      model: input.model,
      nickname: input.nickname ?? null,
      kmLogged: 0,
      maxKm: input.maxKm,
      alertStatus: "ok",
      isPrimary: Boolean(input.isPrimary),
      isRetired: false
    };
    list.push(shoe);
    this.shoes.set(userId, list);
    return shoe;
  }

  logShoeKm(userId: string, shoeId: string, addedKm: number): ShoeRecord | null {
    const list = this.shoes.get(userId) ?? [];
    const shoe = list.find((s) => s.id === shoeId);
    if (!shoe) return null;
    shoe.kmLogged = Math.round((shoe.kmLogged + addedKm) * 100) / 100;
    shoe.alertStatus = this.computeShoeAlert(shoe.kmLogged, shoe.maxKm);
    return shoe;
  }

  listClubBattles(): ClubBattleRecord[] {
    return Array.from(this.clubs.values()).sort((a, b) => b.monthlyLoggedKm - a.monthlyLoggedKm);
  }

  joinClub(clubId: string, userId: string): ClubBattleRecord | null {
    const club = this.clubs.get(clubId);
    if (!club) return null;
    if (!club.memberIds.includes(userId)) {
      club.memberIds.push(userId);
    }
    return club;
  }

  listSegments(): SegmentRecord[] {
    return Array.from(this.segments.values());
  }

  recordSegmentEffort(
    segmentId: string,
    userId: string,
    username: string,
    elapsedSec: number
  ): SegmentRecord | null {
    const seg = this.segments.get(segmentId);
    if (!seg) return null;
    const paceSecKm = Math.round((elapsedSec / (seg.distanceM / 1000)) * 10) / 10;
    seg.efforts.push({
      userId,
      username,
      elapsedSec,
      paceSecKm,
      achievedAt: new Date().toISOString()
    });
    seg.efforts.sort((a, b) => a.elapsedSec - b.elapsedSec);
    return seg;
  }
}

const CreateShoeSchema = z.object({
  brand: z.string().min(1).max(60),
  model: z.string().min(1).max(80),
  nickname: z.string().max(60).optional(),
  maxKm: z.number().min(300).max(1200).default(650),
  isPrimary: z.boolean().optional()
});

const LogKmSchema = z.object({
  addedKm: z.number().positive()
});

const SegmentEffortSchema = z.object({
  elapsedSec: z.number().int().positive()
});

export async function registerGamificationRoutes(
  app: FastifyInstance,
  store: InMemoryGamificationStore
): Promise<void> {
  app.get("/api/gamification/summary", { preHandler: [authenticate] }, async (request, reply) => {
    const xp = store.getXp(request.authUser!.sub);
    const medals = store.listMedals(request.authUser!.sub);
    const shoes = store.listShoes(request.authUser!.sub);
    return reply.code(200).send(
      okResponse({
        season: "2026-Q4",
        xp: xp.xp,
        level: Math.floor(xp.xp / 500) + 1,
        streakDays: xp.streakDays,
        medalsCount: medals.length,
        shoesNeedingReplacement: shoes.filter((s) => s.alertStatus !== "ok").length
      })
    );
  });

  app.get("/api/medals", { preHandler: [authenticate] }, async (request, reply) => {
    const medals = store.listMedals(request.authUser!.sub);
    return reply.code(200).send(okResponse(medals, { total: medals.length }));
  });

  app.post("/api/medals", { preHandler: [authenticate] }, async (request, reply) => {
    const parsed = z
      .object({
        challengeId: z.string().min(1),
        title: z.string().min(2),
        distanceKey: z.string().min(1),
        tier: z.string().default("finisher"),
        asset3dUrl: z.string().url().default("https://cdn.atechfitness.app/medals/baguio-21k.glb")
      })
      .safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send(errorResponse("VALIDATION_ERROR", "Invalid medal payload"));
    }
    const medal = store.unlockMedal(request.authUser!.sub, parsed.data);
    return reply.code(201).send(okResponse(medal));
  });

  app.get("/api/gear/shoes", { preHandler: [authenticate] }, async (request, reply) => {
    const shoes = store.listShoes(request.authUser!.sub);
    return reply.code(200).send(okResponse(shoes, { total: shoes.length }));
  });

  app.post("/api/gear/shoes", { preHandler: [authenticate] }, async (request, reply) => {
    const parsed = CreateShoeSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send(errorResponse("VALIDATION_ERROR", "Invalid shoe payload"));
    }
    const shoe = store.addShoe(request.authUser!.sub, parsed.data);
    return reply.code(201).send(okResponse(shoe));
  });

  app.post<{ Params: { id: string } }>(
    "/api/gear/shoes/:id/log-km",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const parsed = LogKmSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send(errorResponse("VALIDATION_ERROR", "addedKm must be positive"));
      }
      const updated = store.logShoeKm(request.authUser!.sub, request.params.id, parsed.data.addedKm);
      if (!updated) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Shoe not found"));
      }
      return reply.code(200).send(okResponse(updated));
    }
  );

  app.get("/api/clubs/battles", async (_request, reply) => {
    const battles = store.listClubBattles();
    return reply.code(200).send(okResponse(battles, { total: battles.length }));
  });

  app.post<{ Params: { id: string } }>(
    "/api/clubs/:id/join",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const club = store.joinClub(request.params.id, request.authUser!.sub);
      if (!club) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Club not found"));
      }
      return reply.code(200).send(okResponse(club));
    }
  );

  // 100% Free Community Segments & Leaderboards
  app.get("/api/segments", async (_request, reply) => {
    const segments = store.listSegments();
    return reply.code(200).send(okResponse(segments, { total: segments.length, paywallFree: true }));
  });

  app.post<{ Params: { id: string } }>(
    "/api/segments/:id/efforts",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const parsed = SegmentEffortSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send(errorResponse("VALIDATION_ERROR", "elapsedSec required"));
      }
      const seg = store.recordSegmentEffort(
        request.params.id,
        request.authUser!.sub,
        request.authUser!.username,
        parsed.data.elapsedSec
      );
      if (!seg) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Segment not found"));
      }
      return reply.code(201).send(okResponse(seg));
    }
  );
}
