import { describe, expect, it } from "vitest";
import { buildServer } from "./index.js";

describe("GET /api/health", () => {
  it("returns 200 healthy envelope when PostGIS and Redis are reachable", async () => {
    const app = buildServer({
      healthChecker: {
        checkDb: async () => ({ ok: true, postgisVersion: "3.4 USE_GEOS=1" }),
        checkRedis: async () => ({ ok: true, pong: "PONG" })
      }
    });

    const response = await app.inject({ method: "GET", url: "/api/health" });
    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe("healthy");
    expect(body.data.dependencies.database.ok).toBe(true);
    expect(body.data.dependencies.redis.ok).toBe(true);
    await app.close();
  });

  it("returns 503 degraded envelope when a dependency is unreachable", async () => {
    const app = buildServer({
      healthChecker: {
        checkDb: async () => ({ ok: false, error: "ECONNREFUSED" }),
        checkRedis: async () => ({ ok: true, pong: "PONG" })
      }
    });

    const response = await app.inject({ method: "GET", url: "/api/health" });
    expect(response.statusCode).toBe(503);
    const body = response.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("SERVICE_DEGRADED");
    await app.close();
  });
});
