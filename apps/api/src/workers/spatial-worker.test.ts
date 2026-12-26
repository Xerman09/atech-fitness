import { describe, expect, it } from "vitest";
import { clipPrivacyZones, processSpatialJob } from "./spatial-worker.js";

describe("Spatial Worker: Privacy Zone Clipping & Map Matching", () => {
  it("clips start and end GPS points inside a 500m Home Privacy Zone", () => {
    const homeZone = { centerLat: 16.412, centerLng: 120.596, radiusM: 500 };
    const track = [
      { lat: 16.412, lng: 120.596, timestampMs: 1700000000000 }, // inside home
      { lat: 16.4125, lng: 120.5962, timestampMs: 1700000010000 }, // inside home
      { lat: 16.42, lng: 120.605, timestampMs: 1700000100000 }, // outside (>1km)
      { lat: 16.425, lng: 120.61, timestampMs: 1700000200000 }, // outside
      { lat: 16.4121, lng: 120.5961, timestampMs: 1700000300000 } // back inside home
    ];

    const clipped = clipPrivacyZones(track, [homeZone]);
    expect(clipped.trimmedStartCount).toBe(2);
    expect(clipped.trimmedEndCount).toBe(1);
    expect(clipped.maskedPoints).toHaveLength(2);
    expect(clipped.maskedPoints[0]?.lat).toBe(16.42);
  });

  it("produces matched road points from spatial job", async () => {
    const res = await processSpatialJob({
      activityId: "act-1",
      userId: "user-1",
      privacyZones: [],
      points: [
        { lat: 16.412, lng: 120.596, timestampMs: 1700000000000 },
        { lat: 16.414, lng: 120.598, timestampMs: 1700000060000 },
        { lat: 16.416, lng: 120.6, timestampMs: 1700000120000 }
      ]
    });

    expect(res.matchedPoints).toHaveLength(3);
    expect(res.matchedPoints[0]?.matchedRoadName).toBe("Session Road");
  });
});
