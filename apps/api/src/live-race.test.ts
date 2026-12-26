import { describe, expect, it } from "vitest";
import { buildServer } from "./index.js";

describe("Live Virtual Race Rooms, Ghost Pacer & Spectator Audio Cheering", () => {
  it("joins a corral, tracks rank gaps + adaptive ghost delta, and delivers zero-login spectator cheers", async () => {
    const app = buildServer();

    const reg = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "live@atechfitness.app",
        password: "StrongPassword123!",
        name: "Live Runner",
        username: "liverunner"
      }
    });
    const token = reg.json().data.accessToken as string;

    const joinRes = await app.inject({
      method: "POST",
      url: "/api/live-races/join",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        challengeId: "chal-baguio-2026",
        corral: "A",
        ghostTargetPaceSecKm: 330
      }
    });
    expect(joinRes.statusCode).toBe(201);
    const room = joinRes.json().data;
    expect(room.corralCountdownSec).toBe(10);
    expect(room.spectatorToken).toBeTruthy();

    // Update live telemetry: running 320s/km vs 330s/km ghost target over 5km => -50s ahead!
    const telRes = await app.inject({
      method: "POST",
      url: `/api/live-races/${room.roomId}/telemetry`,
      headers: { authorization: `Bearer ${token}` },
      payload: {
        lat: 16.4125,
        lng: 120.5968,
        distanceM: 5000,
        paceSecKm: 320,
        currentRoad: "Session Road"
      }
    });
    expect(telRes.statusCode).toBe(200);
    expect(telRes.json().data.ghostDeltaSec).toBe(-50);

    // Zero-login spectator sends audio cheer
    const cheerRes = await app.inject({
      method: "POST",
      url: `/api/spectator/${room.spectatorToken}/cheer`,
      payload: {
        senderName: "Coach M.S.",
        message: "Push the last 5K!"
      }
    });
    expect(cheerRes.statusCode).toBe(201);

    const specRes = await app.inject({
      method: "GET",
      url: `/api/spectator/${room.spectatorToken}`
    });
    expect(specRes.statusCode).toBe(200);
    expect(specRes.json().data.cheers).toHaveLength(1);
    expect(specRes.json().data.cheers[0].message).toBe("Push the last 5K!");

    await app.close();
  });
});
