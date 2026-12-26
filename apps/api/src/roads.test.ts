import { describe, expect, it } from "vitest";
import { buildServer } from "./index.js";

describe("Road Extraction, Privacy Clipping & User Road Vault", () => {
  it("clips home privacy zone, populates activity_roads, rolls up user_road_history, and supports road search", async () => {
    const app = buildServer();

    const reg = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "roads@atechfitness.app",
        password: "StrongPassword123!",
        name: "Baguio Runner",
        username: "baguiorunner"
      }
    });
    const token = reg.json().data.accessToken as string;

    // Create 500m Home Privacy Zone
    await app.inject({
      method: "POST",
      url: "/api/privacy-zones",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        label: "Home",
        centerLat: 16.412,
        centerLng: 120.596,
        radiusM: 500
      }
    });

    // Complete a run starting inside Home zone and traversing outside
    const actRes = await app.inject({
      method: "POST",
      url: "/api/activities",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        title: "Baguio Road Explorer",
        city: "Baguio City",
        points: [
          { lat: 16.412, lng: 120.596, altitudeM: 1470, timestampMs: 1700000000000 }, // masked
          { lat: 16.418, lng: 120.602, altitudeM: 1480, timestampMs: 1700000100000 },
          { lat: 16.42, lng: 120.604, altitudeM: 1495, timestampMs: 1700000200000 },
          { lat: 16.422, lng: 120.606, altitudeM: 1510, timestampMs: 1700000300000 },
          { lat: 16.424, lng: 120.608, altitudeM: 1525, timestampMs: 1700000400000 },
          { lat: 16.426, lng: 120.61, altitudeM: 1540, timestampMs: 1700000500000 }
        ]
      }
    });

    expect(actRes.statusCode).toBe(201);
    const activity = actRes.json().data;
    expect(activity.maskedPoints.length).toBe(5); // First point inside 500m Home zone clipped!

    const actRoadsRes = await app.inject({
      method: "GET",
      url: `/api/activities/${activity.id}/roads`,
      headers: { authorization: `Bearer ${token}` }
    });
    expect(actRoadsRes.statusCode).toBe(200);
    expect(actRoadsRes.json().data.length).toBeGreaterThanOrEqual(2);

    const searchRes = await app.inject({
      method: "GET",
      url: "/api/roads?q=Session",
      headers: { authorization: `Bearer ${token}` }
    });
    expect(searchRes.statusCode).toBe(200);
    expect(searchRes.json().data.length).toBe(1);
    expect(searchRes.json().data[0].roadName).toBe("Session Road");

    const heatmapRes = await app.inject({
      method: "GET",
      url: "/api/roads/heatmap",
      headers: { authorization: `Bearer ${token}` }
    });
    expect(heatmapRes.statusCode).toBe(200);
    expect(heatmapRes.json().data.type).toBe("FeatureCollection");

    await app.close();
  });
});
