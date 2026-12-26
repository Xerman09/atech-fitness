import { describe, expect, it } from "vitest";
import { buildRouteGeoJson, buildRunnerPointGeoJson } from "./geojson";

describe("MapLibre GeoJSON Builders", () => {
  it("converts GPS waypoints into [lng, lat] LineString coordinates", () => {
    const geo = buildRouteGeoJson([
      { lat: 16.412, lng: 120.596, timestampMs: 1700000000000 },
      { lat: 16.413, lng: 120.597, timestampMs: 1700000001000 }
    ]);
    expect(geo.geometry.type).toBe("LineString");
    expect(geo.geometry.coordinates).toEqual([
      [120.596, 16.412],
      [120.597, 16.413]
    ]);
    expect(geo.properties.pointCount).toBe(2);
  });

  it("builds a live runner Point feature for the pulsing marker", () => {
    const pt = buildRunnerPointGeoJson({
      lat: 16.412,
      lng: 120.596,
      speedMps: 3.1,
      timestampMs: 1700000000000
    });
    expect(pt?.geometry.coordinates).toEqual([120.596, 16.412]);
    expect(pt?.properties.speedMps).toBe(3.1);
    expect(buildRunnerPointGeoJson(null)).toBeNull();
  });
});
