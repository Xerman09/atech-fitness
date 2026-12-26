import { describe, expect, it } from "vitest";
import { buildServer } from "./index.js";

describe("ATECH Fitness v1.0.0 Full End-to-End Platform QA", () => {
  it("executes full athlete lifecycle, security headers, and RA 10173 self-serve data deletion", async () => {
    const app = buildServer();

    // 1. Register athlete + verify security headers
    const reg = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "e2e@atechfitness.app",
        password: "StrongPassword123!",
        name: "E2E Finisher",
        username: "e2efinisher",
        city: "Baguio City"
      }
    });
    expect(reg.statusCode).toBe(201);
    expect(reg.headers["strict-transport-security"]).toContain("max-age=63072000");
    expect(reg.headers["x-content-type-options"]).toBe("nosniff");
    expect(reg.headers["x-frame-options"]).toBe("DENY");
    const token = reg.json().data.accessToken as string;

    // 2. Configure Home Privacy Zone (500m)
    const pz = await app.inject({
      method: "POST",
      url: "/api/privacy-zones",
      headers: { authorization: `Bearer ${token}` },
      payload: { label: "Home", centerLat: 16.412, centerLng: 120.596, radiusM: 500 }
    });
    expect(pz.statusCode).toBe(201);

    // 3. Record GPS run -> auto privacy clip + road vault extraction
    const act = await app.inject({
      method: "POST",
      url: "/api/activities",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        title: "E2E Baguio 21K",
        points: [
          { lat: 16.412, lng: 120.596, altitudeM: 1470, cadenceSpm: 174, timestampMs: 1700000000000 },
          { lat: 16.419, lng: 120.603, altitudeM: 1490, cadenceSpm: 176, timestampMs: 1700000300000 },
          { lat: 16.424, lng: 120.608, altitudeM: 1520, cadenceSpm: 178, timestampMs: 1700000600000 }
        ]
      }
    });
    expect(act.statusCode).toBe(201);
    const slug = act.json().data.slug as string;

    // 4. Verify zero-login public run page API
    const pub = await app.inject({ method: "GET", url: `/api/public/run/${slug}` });
    expect(pub.statusCode).toBe(200);
    expect(pub.json().data.maskedPoints.length).toBe(2);

    // 5. Register Virtual Marathon -> Switch Distance -> Join Live Race Room -> Spectator Cheer -> Unlock e-Cert
    const chalList = await app.inject({ method: "GET", url: "/api/challenges" });
    const chalId = chalList.json().data[0].id as string;

    const raceReg = await app.inject({
      method: "POST",
      url: `/api/challenges/${chalId}/register`,
      headers: { authorization: `Bearer ${token}` },
      payload: { distanceKey: "5K", kitOption: "free_digital" }
    });
    const regId = raceReg.json().data.id as string;

    const switched = await app.inject({
      method: "PATCH",
      url: `/api/registrations/${regId}/distance`,
      headers: { authorization: `Bearer ${token}` },
      payload: { distanceKey: "10K" }
    });
    expect(switched.statusCode).toBe(200);

    const liveRoom = await app.inject({
      method: "POST",
      url: "/api/live-races/join",
      headers: { authorization: `Bearer ${token}` },
      payload: { challengeId: chalId, corral: "A", ghostTargetPaceSecKm: 320 }
    });
    const spectatorToken = liveRoom.json().data.spectatorToken as string;

    const cheer = await app.inject({
      method: "POST",
      url: `/api/spectator/${spectatorToken}/cheer`,
      payload: { senderName: "Family", message: "Go finish strong!" }
    });
    expect(cheer.statusCode).toBe(201);

    const finish = await app.inject({
      method: "POST",
      url: `/api/registrations/${regId}/progress`,
      headers: { authorization: `Bearer ${token}` },
      payload: { addedKm: 10.2 }
    });
    expect(finish.json().data.status).toBe("completed");
    expect(finish.json().data.ecertQrCode).toBeTruthy();

    // 6. RA 10173 Data Export + Self-Serve Account Deletion
    const exp = await app.inject({
      method: "GET",
      url: "/api/auth/export",
      headers: { authorization: `Bearer ${token}` }
    });
    expect(exp.statusCode).toBe(200);
    expect(exp.json().data.compliance).toBe("RA_10173_PH_DATA_PRIVACY_ACT");

    const del = await app.inject({
      method: "DELETE",
      url: "/api/auth/account",
      headers: { authorization: `Bearer ${token}` }
    });
    expect(del.statusCode).toBe(200);
    expect(del.json().data.deleted).toBe(true);

    // Confirm account is no longer accessible
    const meAfter = await app.inject({
      method: "GET",
      url: "/api/auth/me",
      headers: { authorization: `Bearer ${token}` }
    });
    expect(meAfter.statusCode).toBe(404);

    await app.close();
  });
});
