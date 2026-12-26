import { createHash, randomUUID } from "node:crypto";
import type { GpsPoint, SportType } from "@atech/shared";
import { haversineDistanceM } from "@atech/db";

export type AntiCheatRuleCode =
  | "SPEED_SPIKE_VEHICLE"
  | "GPS_TELEPORT_JUMP"
  | "CADENCE_MISMATCH"
  | "DUPLICATE_GPX_FINGERPRINT";

export interface AntiCheatFlagRecord {
  id: string;
  activityId: string;
  ruleCode: AntiCheatRuleCode;
  severity: "warning" | "critical";
  details: Record<string, unknown>;
  decision: "pending" | "verified" | "flagged" | "disqualified";
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export function computeTrackFingerprint(points: GpsPoint[]): string {
  const quantized = points
    .map((p) => `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`)
    .join("|");
  return createHash("sha256").update(quantized).digest("hex");
}

export function screenActivityTelemetry(input: {
  activityId: string;
  sport: SportType;
  points: GpsPoint[];
  existingFingerprints: Set<string>;
}): { flags: AntiCheatFlagRecord[]; fingerprint: string } {
  const flags: AntiCheatFlagRecord[] = [];
  const now = new Date().toISOString();
  const fingerprint = computeTrackFingerprint(input.points);

  if (input.existingFingerprints.has(fingerprint)) {
    flags.push({
      id: randomUUID(),
      activityId: input.activityId,
      ruleCode: "DUPLICATE_GPX_FINGERPRINT",
      severity: "critical",
      details: { fingerprint },
      decision: "pending",
      reviewedBy: null,
      reviewedAt: null,
      createdAt: now
    });
  }

  let speedSpikeDetected = false;
  let teleportDetected = false;
  let cadenceMismatchDetected = false;

  for (let i = 1; i < input.points.length; i++) {
    const prev = input.points[i - 1]!;
    const curr = input.points[i]!;
    const dtSec = Math.max(0.5, (curr.timestampMs - prev.timestampMs) / 1000);
    const distM = haversineDistanceM(prev.lat, prev.lng, curr.lat, curr.lng);
    const speedMps = distM / dtSec;

    if (!teleportDetected && distM > 250 && dtSec <= 5) {
      teleportDetected = true;
      flags.push({
        id: randomUUID(),
        activityId: input.activityId,
        ruleCode: "GPS_TELEPORT_JUMP",
        severity: "critical",
        details: { jumpMeters: Math.round(distM), deltaSeconds: dtSec },
        decision: "pending",
        reviewedBy: null,
        reviewedAt: null,
        createdAt: now
      });
    }

    if (
      !speedSpikeDetected &&
      (input.sport === "run" || input.sport === "trail_run") &&
      speedMps > 8.5
    ) {
      speedSpikeDetected = true;
      flags.push({
        id: randomUUID(),
        activityId: input.activityId,
        ruleCode: "SPEED_SPIKE_VEHICLE",
        severity: "critical",
        details: { maxSpeedMps: Math.round(speedMps * 10) / 10 },
        decision: "pending",
        reviewedBy: null,
        reviewedAt: null,
        createdAt: now
      });
    }

    if (
      !cadenceMismatchDetected &&
      (input.sport === "run" || input.sport === "trail_run") &&
      speedMps > 3.5 &&
      curr.cadenceSpm != null &&
      curr.cadenceSpm < 120
    ) {
      cadenceMismatchDetected = true;
      flags.push({
        id: randomUUID(),
        activityId: input.activityId,
        ruleCode: "CADENCE_MISMATCH",
        severity: "warning",
        details: { speedMps: Math.round(speedMps * 10) / 10, cadenceSpm: curr.cadenceSpm },
        decision: "pending",
        reviewedBy: null,
        reviewedAt: null,
        createdAt: now
      });
    }
  }

  return { flags, fingerprint };
}

/**
 * Computes PAGASA-aligned Heat Index (°C) and pre-run hydration guidance.
 */
export function computeHeatIndexAdvisory(tempC: number, humidityPct: number): {
  heatIndexC: number;
  level: "safe" | "caution" | "extreme_caution" | "danger" | "extreme_danger";
  hydrationMlPerHr: number;
  advisory: string;
} {
  const tF = (tempC * 9) / 5 + 32;
  const r = humidityPct;
  const hiF =
    -42.379 +
    2.04901523 * tF +
    10.14333127 * r -
    0.22475541 * tF * r -
    0.00683783 * tF * tF -
    0.05481717 * r * r +
    0.00122874 * tF * tF * r +
    0.00085282 * tF * r * r -
    0.00000199 * tF * tF * r * r;
  const heatIndexC = Math.round((((hiF - 32) * 5) / 9) * 10) / 10;

  if (heatIndexC >= 52) {
    return {
      heatIndexC,
      level: "extreme_danger",
      hydrationMlPerHr: 1000,
      advisory: "Extreme Danger: Move workout indoors to a calibrated treadmill."
    };
  }
  if (heatIndexC >= 42) {
    return {
      heatIndexC,
      level: "danger",
      hydrationMlPerHr: 850,
      advisory: "Danger: Heat cramps and exhaustion likely. Shorten distance and add electrolytes."
    };
  }
  if (heatIndexC >= 33) {
    return {
      heatIndexC,
      level: "extreme_caution",
      hydrationMlPerHr: 700,
      advisory: "Extreme Caution: Hydrate every 15 minutes and avoid peak noon sun."
    };
  }
  if (heatIndexC >= 27) {
    return {
      heatIndexC,
      level: "caution",
      hydrationMlPerHr: 550,
      advisory: "Caution: Carry water and monitor perceived exertion."
    };
  }
  return {
    heatIndexC,
    level: "safe",
    hydrationMlPerHr: 400,
    advisory: "Favorable running conditions."
  };
}
