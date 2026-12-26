import type { FastifyInstance } from "fastify";
import { Pool } from "pg";
import { Redis } from "ioredis";
import { ATECH_SPEC_VERSION, DEFAULT_TIMEZONE, errorResponse, okResponse } from "@atech/shared";

export interface HealthChecker {
  checkDb: () => Promise<{ ok: boolean; postgisVersion?: string; error?: string }>;
  checkRedis: () => Promise<{ ok: boolean; pong?: string; error?: string }>;
}

export function createDefaultHealthChecker(): HealthChecker {
  return {
    async checkDb() {
      const connectionString =
        process.env.DATABASE_URL ??
        "postgresql://atech:atech_dev_password@localhost:5432/atech_fitness?schema=public";
      const pool = new Pool({ connectionString, connectionTimeoutMillis: 2500 });
      try {
        const result = await pool.query<{ version: string }>("SELECT PostGIS_Version() AS version");
        return { ok: true, postgisVersion: result.rows[0]?.version ?? "unknown" };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Database check failed"
        };
      } finally {
        await pool.end().catch(() => undefined);
      }
    },
    async checkRedis() {
      const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";
      const client = new Redis(redisUrl, {
        maxRetriesPerRequest: 1,
        connectTimeout: 2500,
        lazyConnect: true
      });
      try {
        await client.connect();
        const pong = await client.ping();
        return { ok: pong === "PONG", pong };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Redis check failed"
        };
      } finally {
        client.disconnect();
      }
    }
  };
}

export async function registerHealthRoutes(
  app: FastifyInstance,
  checker: HealthChecker = createDefaultHealthChecker()
): Promise<void> {
  app.get("/api/health", async (_request, reply) => {
    const [db, redis] = await Promise.all([checker.checkDb(), checker.checkRedis()]);
    const healthy = db.ok && redis.ok;

    const payload = {
      status: healthy ? "healthy" : "degraded",
      service: "atech-fitness-api",
      version: ATECH_SPEC_VERSION,
      timezone: DEFAULT_TIMEZONE,
      timestamp: new Date().toISOString(),
      dependencies: {
        database: db,
        redis
      }
    };

    if (!healthy) {
      return reply.code(503).send(errorResponse("SERVICE_DEGRADED", "Dependency check failed", payload));
    }

    return reply.code(200).send(okResponse(payload, { timezone: DEFAULT_TIMEZONE }));
  });
}
