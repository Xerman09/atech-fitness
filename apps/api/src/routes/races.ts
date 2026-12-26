import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import {
  ChallengeFormatSchema,
  errorResponse,
  KitOptionSchema,
  okResponse,
  type ChallengeFormat,
  type KitOption
} from "@atech/shared";
import { authenticate, requireRoles } from "../auth/rbac.js";

export interface ChallengeDistanceOption {
  key: string;
  label: string;
  targetKm: number;
}

export interface ChallengeRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  format: ChallengeFormat;
  distances: ChallengeDistanceOption[];
  medalOnlyPrice: string; // DECIMAL(10,2)
  fullKitPrice: string; // DECIMAL(10,2)
  currency: string;
  startsAt: string;
  endsAt: string;
  switchCutoffAt: string;
  organizerName: string;
}

export interface RegistrationRecord {
  id: string;
  challengeId: string;
  userId: string;
  runnerName: string;
  ebibNo: string;
  distanceKey: string;
  targetKm: number;
  completedKm: number;
  kitOption: KitOption;
  amountPaid: string; // DECIMAL(10,2)
  currency: string;
  status: "registered" | "completed" | "cancelled";
  ecertQrCode: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
}

export class InMemoryRaceStore {
  private challenges = new Map<string, ChallengeRecord>();
  private registrations = new Map<string, RegistrationRecord>();
  private bibCounter = 1001;

  constructor() {
    const defaultChallenge: ChallengeRecord = {
      id: "chal-baguio-2026",
      slug: "baguio-virtual-marathon-2026",
      title: "Baguio Virtual Marathon 2026",
      description: "Conquer the pine-lined hills of Baguio or run anywhere with live cheering and verified QR e-Certs.",
      format: "single_shot",
      distances: [
        { key: "5K", label: "5K Fun Run", targetKm: 5 },
        { key: "10K", label: "10K Tempo", targetKm: 10 },
        { key: "21K", label: "21K Half Marathon", targetKm: 21.1 },
        { key: "42K", label: "42K Full Marathon", targetKm: 42.2 }
      ],
      medalOnlyPrice: "599.00",
      fullKitPrice: "1299.00",
      currency: "PHP",
      startsAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      endsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      switchCutoffAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      organizerName: "ATECH Fitness"
    };
    this.challenges.set(defaultChallenge.id, defaultChallenge);
  }

  listChallenges(): ChallengeRecord[] {
    return Array.from(this.challenges.values());
  }

  findChallenge(id: string): ChallengeRecord | null {
    return this.challenges.get(id) ?? null;
  }

  createChallenge(challenge: ChallengeRecord): ChallengeRecord {
    this.challenges.set(challenge.id, challenge);
    return challenge;
  }

  nextBibNo(): string {
    return `ATECH-2026-${this.bibCounter++}`;
  }

  saveRegistration(reg: RegistrationRecord): RegistrationRecord {
    this.registrations.set(reg.id, reg);
    return reg;
  }

  findRegistration(id: string): RegistrationRecord | null {
    return this.registrations.get(id) ?? null;
  }

  findRegistrationByEcert(qrCode: string): RegistrationRecord | null {
    for (const reg of this.registrations.values()) {
      if (reg.ecertQrCode === qrCode) return reg;
    }
    return null;
  }

  listUserRegistrations(userId: string): RegistrationRecord[] {
    return Array.from(this.registrations.values()).filter((r) => r.userId === userId);
  }
}

const CreateChallengeSchema = z.object({
  title: z.string().min(3).max(160),
  description: z.string().min(5).max(1000),
  format: ChallengeFormatSchema,
  distances: z
    .array(
      z.object({
        key: z.string().min(1).max(16),
        label: z.string().min(1).max(64),
        targetKm: z.number().positive()
      })
    )
    .min(1),
  medalOnlyPrice: z.string().regex(/^\d+(\.\d{2})?$/),
  fullKitPrice: z.string().regex(/^\d+(\.\d{2})?$/),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  switchCutoffAt: z.string().datetime()
});

const RegisterRaceSchema = z.object({
  distanceKey: z.string().min(1),
  kitOption: KitOptionSchema.default("free_digital")
});

const SwitchDistanceSchema = z.object({
  distanceKey: z.string().min(1)
});

const LogProgressSchema = z.object({
  addedKm: z.number().positive()
});

export async function registerRaceRoutes(
  app: FastifyInstance,
  store: InMemoryRaceStore
): Promise<void> {
  app.get("/api/challenges", async (_request, reply) => {
    const items = store.listChallenges();
    return reply.code(200).send(okResponse(items, { total: items.length }));
  });

  app.post(
    "/api/challenges",
    { preHandler: [authenticate, requireRoles("organizer", "super_admin")] },
    async (request, reply) => {
      const parsed = CreateChallengeSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply
          .code(400)
          .send(errorResponse("VALIDATION_ERROR", "Invalid challenge payload", parsed.error.flatten()));
      }

      const id = randomUUID();
      const slug = `${parsed.data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 32)}-${id.slice(0, 5)}`;

      const created = store.createChallenge({
        id,
        slug,
        ...parsed.data,
        currency: "PHP",
        organizerName: request.authUser!.username
      });

      return reply.code(201).send(okResponse(created));
    }
  );

  app.post<{ Params: { id: string } }>(
    "/api/challenges/:id/register",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const challenge = store.findChallenge(request.params.id);
      if (!challenge) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Challenge not found"));
      }

      const parsed = RegisterRaceSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply
          .code(400)
          .send(errorResponse("VALIDATION_ERROR", "Invalid registration payload", parsed.error.flatten()));
      }

      const dist = challenge.distances.find((d) => d.key === parsed.data.distanceKey);
      if (!dist) {
        return reply.code(400).send(errorResponse("INVALID_DISTANCE", "Distance category not available"));
      }

      const amountPaid =
        parsed.data.kitOption === "free_digital"
          ? "0.00"
          : parsed.data.kitOption === "medal_only"
            ? challenge.medalOnlyPrice
            : challenge.fullKitPrice;

      const reg: RegistrationRecord = {
        id: randomUUID(),
        challengeId: challenge.id,
        userId: request.authUser!.sub,
        runnerName: request.authUser!.username,
        ebibNo: store.nextBibNo(),
        distanceKey: dist.key,
        targetKm: dist.targetKm,
        completedKm: 0,
        kitOption: parsed.data.kitOption,
        amountPaid,
        currency: challenge.currency,
        status: "registered",
        ecertQrCode: null,
        completedAt: null,
        cancelledAt: null,
        createdAt: new Date().toISOString()
      };

      store.saveRegistration(reg);
      return reply.code(201).send(okResponse(reg));
    }
  );

  app.patch<{ Params: { id: string } }>(
    "/api/registrations/:id/distance",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const reg = store.findRegistration(request.params.id);
      if (!reg || reg.userId !== request.authUser!.sub) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Registration not found"));
      }
      if (reg.status !== "registered") {
        return reply.code(400).send(errorResponse("INVALID_STATE", "Only active registrations can switch distance"));
      }

      const challenge = store.findChallenge(reg.challengeId);
      if (!challenge || Date.now() > new Date(challenge.switchCutoffAt).getTime()) {
        return reply.code(400).send(errorResponse("CUTOFF_PASSED", "Distance switch cutoff has passed"));
      }

      const parsed = SwitchDistanceSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send(errorResponse("VALIDATION_ERROR", "Missing distanceKey"));
      }

      const nextDist = challenge.distances.find((d) => d.key === parsed.data.distanceKey);
      if (!nextDist) {
        return reply.code(400).send(errorResponse("INVALID_DISTANCE", "Target distance not found"));
      }

      reg.distanceKey = nextDist.key;
      reg.targetKm = nextDist.targetKm;
      return reply.code(200).send(okResponse(reg));
    }
  );

  app.post<{ Params: { id: string } }>(
    "/api/registrations/:id/cancel",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const reg = store.findRegistration(request.params.id);
      if (!reg || reg.userId !== request.authUser!.sub) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Registration not found"));
      }
      const challenge = store.findChallenge(reg.challengeId);
      if (!challenge || Date.now() > new Date(challenge.switchCutoffAt).getTime()) {
        return reply.code(400).send(errorResponse("CUTOFF_PASSED", "Cancellation cutoff has passed"));
      }

      reg.status = "cancelled";
      reg.cancelledAt = new Date().toISOString();
      return reply.code(200).send(okResponse(reg));
    }
  );

  app.post<{ Params: { id: string } }>(
    "/api/registrations/:id/progress",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const reg = store.findRegistration(request.params.id);
      if (!reg || reg.userId !== request.authUser!.sub) {
        return reply.code(404).send(errorResponse("NOT_FOUND", "Registration not found"));
      }
      const parsed = LogProgressSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send(errorResponse("VALIDATION_ERROR", "addedKm must be positive"));
      }

      reg.completedKm = Math.round((reg.completedKm + parsed.data.addedKm) * 100) / 100;
      if (reg.completedKm >= reg.targetKm && reg.status === "registered") {
        reg.status = "completed";
        reg.completedAt = new Date().toISOString();
        reg.ecertQrCode = `ECERT-${reg.ebibNo}-${randomUUID().slice(0, 6).toUpperCase()}`;
      }

      return reply.code(200).send(okResponse(reg));
    }
  );

  app.get<{ Params: { qrCode: string } }>("/api/ecert/:qrCode", async (request, reply) => {
    const reg = store.findRegistrationByEcert(request.params.qrCode);
    if (!reg) {
      return reply.code(404).send(errorResponse("NOT_FOUND", "e-Certificate QR not found"));
    }
    const challenge = store.findChallenge(reg.challengeId);
    return reply.code(200).send(
      okResponse({
        verified: true,
        qrCode: reg.ecertQrCode,
        ebibNo: reg.ebibNo,
        runnerName: reg.runnerName,
        challengeTitle: challenge?.title ?? "ATECH Virtual Marathon",
        distanceKey: reg.distanceKey,
        completedKm: reg.completedKm,
        completedAt: reg.completedAt
      })
    );
  });
}
