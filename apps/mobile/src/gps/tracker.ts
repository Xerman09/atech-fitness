import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import type { GpsPoint } from "@atech/shared";

export const ATECH_BACKGROUND_GPS_TASK = "ATECH_BACKGROUND_1HZ_GPS_TASK";

export interface GpsTrackingOptions {
  batterySaver?: boolean;
  onPoint: (point: GpsPoint) => void;
}

let activePointListener: ((point: GpsPoint) => void) | null = null;

if (!TaskManager.isTaskDefined(ATECH_BACKGROUND_GPS_TASK)) {
  TaskManager.defineTask(ATECH_BACKGROUND_GPS_TASK, async ({ data, error }) => {
    if (error || !data) return;
    const { locations } = data as { locations: Location.LocationObject[] };
    for (const loc of locations) {
      const point: GpsPoint = {
        lat: loc.coords.latitude,
        lng: loc.coords.longitude,
        altitudeM: loc.coords.altitude ?? undefined,
        speedMps: loc.coords.speed != null && loc.coords.speed >= 0 ? loc.coords.speed : undefined,
        accuracyM: loc.coords.accuracy ?? undefined,
        timestampMs: Math.round(loc.timestamp)
      };
      activePointListener?.(point);
    }
  });
}

export async function startBackgroundGpsTracking(options: GpsTrackingOptions): Promise<boolean> {
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== "granted") {
    return false;
  }
  const bg = await Location.requestBackgroundPermissionsAsync();
  if (bg.status !== "granted") {
    return false;
  }

  activePointListener = options.onPoint;

  const isBatterySaver = Boolean(options.batterySaver);
  await Location.startLocationUpdatesAsync(ATECH_BACKGROUND_GPS_TASK, {
    accuracy: isBatterySaver
      ? Location.Accuracy.Balanced
      : Location.Accuracy.BestForNavigation,
    timeInterval: isBatterySaver ? 3000 : 1000,
    distanceInterval: isBatterySaver ? 10 : 2,
    showsBackgroundLocationIndicator: true,
    foregroundService: {
      notificationTitle: "ATECH Fitness Live Track",
      notificationBody: "Recording your 1Hz GPS route and road intelligence.",
      notificationColor: "#10B981"
    }
  });

  return true;
}

export async function stopBackgroundGpsTracking(): Promise<void> {
  activePointListener = null;
  const started = await Location.hasStartedLocationUpdatesAsync(ATECH_BACKGROUND_GPS_TASK);
  if (started) {
    await Location.stopLocationUpdatesAsync(ATECH_BACKGROUND_GPS_TASK);
  }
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
