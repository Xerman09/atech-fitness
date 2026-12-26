import { describe, expect, it } from "vitest";
import { buildServer } from "./index.js";

describe("Gamification: XP, Medals, Free Segments, Club Battles & Shoe Tracker", () => {
  it("tracks shoe mileage alerts (500-800km), unlocks 3D medals, logs free segment efforts, and joins club battles", async () => {
    const app = buildServer();

    const reg = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "gamer@atechfitness.app",
        password: "StrongPassword123!",
        name: "Athlete Pro",
        username: "athletepro"
      }
    });
    const token = reg.json().data.accessToken as string;

    // Add shoe & log 550km -> triggers replace_soon alert
    const shoeRes = await app.inject({
      method: "POST",
      url: "/api/gear/shoes",
      headers: { authorization: `Bearer ${token}` },
      payload: { brand: "ASICS", model: "Novablast 5", maxKm: 650, isPrimary: true }
    });
    expect(shoeRes.statusCode).toBe(201);
    const shoeId = shoeRes.json().data.id as string;

    const kmRes = await app.inject({
      method: "POST",
      url: `/api/gear/shoes/${shoeId}/log-km`,
      headers: { authorization: `Bearer ${token}` },
      payload: { addedKm: 550 }
    });
    expect(kmRes.statusCode).toBe(200);
    expect(kmRes.json().data.alertStatus).toBe("replace_soon");

    // Unlock 3D medal & check XP summary
    const medalRes = await app.inject({
      method: "POST",
      url: "/api/medals",
      headers: { authorization: `Bearer ${token}` },
      payload: { challengeId: "chal-baguio-2026", title: "Baguio 21K Finisher", distanceKey: "21K" }
    });
    expect(medalRes.statusCode).toBe(201);

    const summaryRes = await app.inject({
      method: "GET",
      url: "/api/gamification/summary",
      headers: { authorization: `Bearer ${token}` }
    });
    expect(summaryRes.statusCode).toBe(200);
    expect(summaryRes.json().data.medalsCount).toBe(1);
    expect(summaryRes.json().data.shoesNeedingReplacement).toBe(1);

    // Free segment effort
    const effortRes = await app.inject({
      method: "POST",
      url: "/api/segments/seg-session-climb/efforts",
      headers: { authorization: `Bearer ${token}` },
      payload: { elapsedSec: 330 }
    });
    expect(effortRes.statusCode).toBe(201);
    expect(effortRes.json().data.efforts[0].username).toBe("athletepro");

    // Club battle join
    const joinClubRes = await app.inject({
      method: "POST",
      url: "/api/clubs/club-baguio/join",
      headers: { authorization: `Bearer ${token}` }
    });
    expect(joinClubRes.statusCode).toBe(200);

    await app.close();
  });
});
