import type { GpsPoint } from "@atech/shared";

export interface GeoJsonLineFeature {
  type: "Feature";
  properties: {
    pointCount: number;
  };
  geometry: {
    type: "LineString";
    coordinates: [number, number][];
  };
}

export interface GeoJsonPointFeature {
  type: "Feature";
  properties: {
    speedMps: number;
  };
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
}

export function buildRouteGeoJson(points: GpsPoint[]): GeoJsonLineFeature {
  return {
    type: "Feature",
    properties: {
      pointCount: points.length
    },
    geometry: {
      type: "LineString",
      coordinates: points.map((p) => [p.lng, p.lat])
    }
  };
}

export function buildRunnerPointGeoJson(point: GpsPoint | null): GeoJsonPointFeature | null {
  if (!point) return null;
  return {
    type: "Feature",
    properties: {
      speedMps: point.speedMps ?? 0
    },
    geometry: {
      type: "Point",
      coordinates: [point.lng, point.lat]
    }
  };
}
