import { describe, expect, it } from "vitest";
import { buildServer } from "./index.js";

describe("Activities GPS Ingestion & Public Run Endpoint", () => {
  it("persists a simulated GPS run and exposes a zero-login public run record", async () => {
    const app = buildServer();

    const reg = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "runner@atechfitness.app",
        password: "StrongPassword123!",
        name: "Maya Santos",
        username: "mayasantos"
      }
    });
    const token = reg.json().data.accessToken as string;

    const createRes = await app.inject({
      method: "POST",
      url: "/api/activities",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        title: "Session Road Tempo",
        city: "Baguio City",
        points: [
          { lat: 16.412, lng: 120.596, altitudeM: 1470, cadenceSpm: 174, timestampMs: 1700000000000 },
          { lat: 16.414, lng: 120.598, altitudeM: 1485, cadenceSpm: 176, timestampMs: 1700000100000 },
          { lat: 16.416, lng: 120.6, altitudeM: 1500, cadenceSpm: 178, timestampMs: 1700000200000 }
        ]
      }
    });

    expect(createRes.statusCode).toBe(201);
    const created = createRes.json().data;
    expect(created.distanceM).toBeGreaterThan(500);
    expect(created.elevationGainM).toBe(30);
    expect(created.avgCadenceSpm).toBe(177);

    // Zero-login public fetch
    const publicRes = await app.inject({
      method: "GET",
      url: `/api/public/run/${created.slug}`
    });
    expect(publicRes.statusCode).toBe(200);
    expect(publicRes.json().data.title).toBe("Session Road Tempo");

    await app.close();
  });
});
