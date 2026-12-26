import type { GpsPoint } from "@atech/shared";

export const ATECH_BACKGROUND_GPS_TASK = "ATECH_BACKGROUND_1HZ_GPS_TASK";

export interface GpsTrackingOptions {
  batterySaver?: boolean;
  onPoint: (point: GpsPoint) => void;
}

export async function startBackgroundGpsTracking(_options: GpsTrackingOptions): Promise<boolean> {
  return true;
}

export async function stopBackgroundGpsTracking(): Promise<void> {
  return undefined;
}

export function computeRouteStats(points: GpsPoint[]): {
  distanceM: number;
  durationSec: number;
  avgPaceSecKm: number;
  elevationGainM: number;
} {
  if (points.length < 2) {
    return { distanceM: 0, durationSec: 0, avgPaceSecKm: 0, elevationGainM: 0 };
  }

  let distanceM = 0;
  let elevationGainM = 0;
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]!;
    const curr = points[i]!;
    const dLat = toRad(curr.lat - prev.lat);
    const dLng = toRad(curr.lng - prev.lng);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(prev.lat)) * Math.cos(toRad(curr.lat)) * Math.sin(dLng / 2) ** 2;
    distanceM += R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    if (prev.altitudeM != null && curr.altitudeM != null && curr.altitudeM > prev.altitudeM) {
      elevationGainM += curr.altitudeM - prev.altitudeM;
    }
  }

  const durationSec = Math.max(
    1,
    Math.round((points[points.length - 1]!.timestampMs - points[0]!.timestampMs) / 1000)
  );
  const avgPaceSecKm = distanceM > 10 ? durationSec / (distanceM / 1000) : 0;

  return { distanceM, durationSec, avgPaceSecKm, elevationGainM };
}
