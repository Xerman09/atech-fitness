import type { GpsPoint } from "@atech/shared";

/**
 * Converts an array of GPS points into an EWKT LineString (SRID 4326) for PostGIS.
 */
export function pointsToLineStringWkt(points: Pick<GpsPoint, "lat" | "lng">[]): string | null {
  if (points.length < 2) {
    return null;
  }
  const coords = points.map((p) => `${p.lng} ${p.lat}`).join(", ");
  return `SRID=4326;LINESTRING(${coords})`;
}

/**
 * Converts a lat/lng coordinate into an EWKT Point (SRID 4326) for PostGIS.
 */
export function pointToWkt(lat: number, lng: number): string {
  return `SRID=4326;POINT(${lng} ${lat})`;
}

/**
 * Computes Haversine distance in meters between two WGS84 coordinates.
 */
export function haversineDistanceM(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
