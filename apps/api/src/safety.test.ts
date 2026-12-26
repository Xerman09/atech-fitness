import { describe, expect, it } from "vitest";
import { buildServer } from "./index.js";

describe("Safety: Anti-Cheat Screening, Heat-Index Advisory, SOS Beacon & Treadmill Calibration", () => {
  it("flags vehicle speed spike & cadence mismatch, resolves in admin queue, returns heat advisory, and fires SOS beacon", async () => {
    const app = buildServer();

    const userReg = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "safety@atechfitness.app",
        password: "StrongPassword123!",
        name: "Safety Runner",
        username: "safetyrunner"
      }
    });
    const token = userReg.json().data.accessToken as string;

    const adminReg = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "admin@atechfitness.app",
        password: "StrongPassword123!",
        name: "Super Admin",
        username: "superadmin",
        role: "super_admin"
      }
    });
    const adminToken = adminReg.json().data.accessToken as string;

    // 1. Screen suspicious vehicle run (jumps ~350m in 3 seconds with 80 spm cadence)
    const screenRes = await app.inject({
      method: "POST",
      url: "/api/safety/anti-cheat/screen",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        activityId: "act-suspect-1",
        sport: "run",
        points: [
          { lat: 16.412, lng: 120.596, cadenceSpm: 80, timestampMs: 1700000000000 },
          { lat: 16.415, lng: 120.599, cadenceSpm: 80, timestampMs: 1700000003000 }
        ]
      }
    });
    expect(screenRes.statusCode).toBe(200);
    const { clean, flags } = screenRes.json().data;
    expect(clean).toBe(false);
    expect(flags.length).toBeGreaterThanOrEqual(2);

    // 2. Admin reviews and disqualifies
    const reviewRes = await app.inject({
      method: "PATCH",
      url: `/api/admin/anti-cheat/flags/${flags[0].id}`,
      headers: { authorization: `Bearer ${adminToken}` },
      payload: { decision: "disqualified" }
    });
    expect(reviewRes.statusCode).toBe(200);
    expect(reviewRes.json().data.decision).toBe("disqualified");

    // 3. PAGASA Heat-Index Advisory
    const heatRes = await app.inject({
      method: "GET",
      url: "/api/safety/heat-advisory?tempC=35&humidityPct=75"
    });
    expect(heatRes.statusCode).toBe(200);
    expect(["danger", "extreme_danger"]).toContain(heatRes.json().data.level);

    // 4. Emergency SOS Beacon
    const sosRes = await app.inject({
      method: "POST",
      url: "/api/safety/sos",
      headers: { authorization: `Bearer ${token}` },
      payload: { lat: 16.412, lng: 120.596, emergencyContact: "+639171234567" }
    });
    expect(sosRes.statusCode).toBe(201);
    const sosId = sosRes.json().data.id as string;

    const resolveRes = await app.inject({
      method: "POST",
      url: `/api/safety/sos/${sosId}/resolve`,
      headers: { authorization: `Bearer ${token}` }
    });
    expect(resolveRes.statusCode).toBe(200);
    expect(resolveRes.json().data.status).toBe("resolved");

    // 5. Indoor Treadmill Cadence Calibration
    const calRes = await app.inject({
      method: "POST",
      url: "/api/safety/treadmill-calibrate",
      headers: { authorization: `Bearer ${token}` },
      payload: { cadenceSpm: 175, beltSpeedKph: 10.5, durationMinutes: 30 }
    });
    expect(calRes.statusCode).toBe(200);
    expect(calRes.json().data.calibratedDistanceKm).toBe(5.25);

    await app.close();
  });
});
