import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { errorResponse, okResponse, UserRoleSchema } from "@atech/shared";
import {
  hashPassword,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyPassword,
  verifyRefreshToken
} from "../auth/crypto.js";
import { authenticate, requireRoles } from "../auth/rbac.js";
import type { AuthAndPrivacyStore } from "../auth/store.js";

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(2).max(100),
  username: z
    .string()
    .min(3)
    .max(32)
    .regex(/^[a-zA-Z0-9_.-]+$/),
  role: UserRoleSchema.optional().default("athlete"),
  city: z.string().max(100).optional()
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

const RefreshSchema = z.object({
  refreshToken: z.string().min(1)
});

export async function registerAuthRoutes(
  app: FastifyInstance,
  store: AuthAndPrivacyStore
): Promise<void> {
  app.post("/api/auth/register", async (request, reply) => {
    const parsed = RegisterSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send(errorResponse("VALIDATION_ERROR", "Invalid registration payload", parsed.error.flatten()));
    }

    const existing = await store.findUserByEmail(parsed.data.email);
    if (existing) {
      return reply.code(409).send(errorResponse("EMAIL_EXISTS", "Email is already registered"));
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await store.createUser({
      email: parsed.data.email,
      passwordHash,
      name: parsed.data.name,
      username: parsed.data.username,
      role: parsed.data.role,
      city: parsed.data.city
    });

    const accessToken = await signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      username: user.username
    });
    const refresh = await signRefreshToken(user.id);
    await store.saveRefreshToken({
      userId: user.id,
      tokenHash: refresh.tokenHash,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    });

    return reply.code(201).send(
      okResponse({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          username: user.username,
          role: user.role,
          city: user.city,
          timezone: user.timezone
        },
        accessToken,
        refreshToken: refresh.token
      })
    );
  });

  app.post("/api/auth/login", async (request, reply) => {
    const parsed = LoginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send(errorResponse("VALIDATION_ERROR", "Invalid login payload", parsed.error.flatten()));
    }

    const user = await store.findUserByEmail(parsed.data.email);
    if (!user) {
      return reply.code(401).send(errorResponse("INVALID_CREDENTIALS", "Invalid email or password"));
    }

    const valid = await verifyPassword(user.passwordHash, parsed.data.password);
    if (!valid) {
      return reply.code(401).send(errorResponse("INVALID_CREDENTIALS", "Invalid email or password"));
    }

    const accessToken = await signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      username: user.username
    });
    const refresh = await signRefreshToken(user.id);
    await store.saveRefreshToken({
      userId: user.id,
      tokenHash: refresh.tokenHash,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    });

    return reply.code(200).send(
      okResponse({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          username: user.username,
          role: user.role,
          city: user.city,
          timezone: user.timezone
        },
        accessToken,
        refreshToken: refresh.token
      })
    );
  });

  app.post("/api/auth/refresh", async (request, reply) => {
    const parsed = RefreshSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send(errorResponse("VALIDATION_ERROR", "Missing refreshToken"));
    }

    try {
      const { sub } = await verifyRefreshToken(parsed.data.refreshToken);
      const tokenHash = hashToken(parsed.data.refreshToken);
      const stored = await store.findValidRefreshToken(tokenHash);
      if (!stored || stored.userId !== sub) {
        return reply.code(401).send(errorResponse("INVALID_REFRESH", "Refresh token revoked or expired"));
      }

      const user = await store.findUserById(sub);
      if (!user) {
        return reply.code(401).send(errorResponse("USER_NOT_FOUND", "Account not found"));
      }

      await store.revokeRefreshToken(tokenHash);
      const accessToken = await signAccessToken({
        sub: user.id,
        email: user.email,
        role: user.role,
        username: user.username
      });
      const nextRefresh = await signRefreshToken(user.id);
      await store.saveRefreshToken({
        userId: user.id,
        tokenHash: nextRefresh.tokenHash,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      });

      return reply.code(200).send(
        okResponse({
          accessToken,
          refreshToken: nextRefresh.token
        })
      );
    } catch {
      return reply.code(401).send(errorResponse("INVALID_REFRESH", "Invalid refresh token"));
    }
  });

  app.post("/api/auth/logout", { preHandler: [authenticate] }, async (request, reply) => {
    const parsed = RefreshSchema.safeParse(request.body);
    if (parsed.success) {
      await store.revokeRefreshToken(hashToken(parsed.data.refreshToken));
    }
    return reply.code(200).send(okResponse({ loggedOut: true }));
  });

  app.get("/api/auth/me", { preHandler: [authenticate] }, async (request, reply) => {
    const user = await store.findUserById(request.authUser!.sub);
    if (!user) {
      return reply.code(404).send(errorResponse("NOT_FOUND", "User not found"));
    }
    return reply.code(200).send(
      okResponse({
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
        role: user.role,
        city: user.city,
        xp: user.xp,
        streakDays: user.streakDays,
        timezone: user.timezone
      })
    );
  });

  app.get(
    "/api/admin/rbac-check",
    { preHandler: [authenticate, requireRoles("organizer", "super_admin")] },
    async (request, reply) => {
      return reply.code(200).send(okResponse({ authorized: true, role: request.authUser!.role }));
    }
  );

  // RA 10173 Right to Data Portability
  app.get("/api/auth/export", { preHandler: [authenticate] }, async (request, reply) => {
    const user = await store.findUserById(request.authUser!.sub);
    if (!user) {
      return reply.code(404).send(errorResponse("NOT_FOUND", "User not found"));
    }
    const privacyZones = await store.listPrivacyZones(user.id);
    return reply.code(200).send(
      okResponse({
        compliance: "RA_10173_PH_DATA_PRIVACY_ACT",
        exportedAt: new Date().toISOString(),
        profile: {
          id: user.id,
          email: user.email,
          name: user.name,
          username: user.username,
          city: user.city,
          country: user.country,
          timezone: user.timezone
        },
        privacyZones
      })
    );
  });

  // RA 10173 Self-Serve Account & Data Deletion (Soft Delete)
  app.delete("/api/auth/account", { preHandler: [authenticate] }, async (request, reply) => {
    const deleted = await store.softDeleteUser(request.authUser!.sub);
    if (!deleted) {
      return reply.code(404).send(errorResponse("NOT_FOUND", "Account not found"));
    }
    return reply.code(200).send(
      okResponse({
        deleted: true,
        compliance: "RA_10173_PH_DATA_PRIVACY_ACT",
        deletedAt: new Date().toISOString()
      })
    );
  });
}
