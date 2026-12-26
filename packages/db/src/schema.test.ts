import { describe, expect, it } from "vitest";
import { haversineDistanceM, pointToWkt, pointsToLineStringWkt } from "./spatial.js";

describe("PostGIS Spatial Helpers", () => {
  it("generates SRID 4326 EWKT Point", () => {
    expect(pointToWkt(16.412, 120.596)).toBe("SRID=4326;POINT(120.596 16.412)");
  });

  it("generates SRID 4326 EWKT LineString for valid tracks", () => {
    const wkt = pointsToLineStringWkt([
      { lat: 16.412, lng: 120.596 },
      { lat: 16.413, lng: 120.597 }
    ]);
    expect(wkt).toBe("SRID=4326;LINESTRING(120.596 16.412, 120.597 16.413)");
    expect(pointsToLineStringWkt([{ lat: 16.412, lng: 120.596 }])).toBeNull();
  });

  it("computes accurate Haversine distance along Session Road, Baguio", () => {
    const dist = haversineDistanceM(16.412, 120.596, 16.415, 120.599);
    expect(dist).toBeGreaterThan(400);
    expect(dist).toBeLessThan(500);
  });
});
