import { randomUUID } from "node:crypto";
import { haversineDistanceM } from "@atech/db";
import type { MatchedRoadPoint } from "../workers/spatial-worker.js";

export interface ExtractedRoadSegment {
  id: string;
  activityId: string;
  seqOrder: number;
  osmWayId?: string;
  roadName: string;
  surface: string;
  barangay: string;
  city: string;
  province: string;
  distanceM: number;
  avgPaceSec: number;
  elevGainM: number;
  coordinates: [number, number][];
}

export interface UserRoadHistoryRecord {
  id: string;
  userId: string;
  roadName: string;
  barangay: string;
  city: string;
  surface: string;
  totalRuns: number;
  totalKm: number;
  totalElevM: number;
  bestPaceSecKm: number;
  firstVisitedAt: string;
  lastVisitedAt: string;
}

export function reverseGeocodePlace(lat: number, lng: number): {
  barangay: string;
  city: string;
  province: string;
} {
  // Baguio City / Benguet bounding box
  if (lat >= 16.35 && lat <= 16.47 && lng >= 120.54 && lng <= 120.65) {
    if (lat < 16.413) {
      return { barangay: "Session Road-Governor Pack", city: "Baguio City", province: "Benguet" };
    }
    if (lat < 16.415) {
      return { barangay: "Burnham-Legarda", city: "Baguio City", province: "Benguet" };
    }
    return { barangay: "Cabinet Hill-Teachers Camp", city: "Baguio City", province: "Benguet" };
  }
  return { barangay: "Poblacion", city: "Makati City", province: "Metro Manila" };
}

/**
 * Groups consecutive matched GPS points on the same road into ordered ActivityRoad segments.
 */
export function extractOrderedRoadSegments(
  activityId: string,
  matchedPoints: MatchedRoadPoint[]
): ExtractedRoadSegment[] {
  if (matchedPoints.length === 0) return [];

  const groups: MatchedRoadPoint[][] = [];
  for (const pt of matchedPoints) {
    const currentGroup = groups[groups.length - 1];
    if (!currentGroup || currentGroup[0]!.matchedRoadName !== pt.matchedRoadName) {
      groups.push([pt]);
    } else {
      currentGroup.push(pt);
    }
  }

  return groups.map((group, idx) => {
    let distM = 0;
    let elevGainM = 0;
    for (let i = 1; i < group.length; i++) {
      const prev = group[i - 1]!;
      const curr = group[i]!;
      distM += haversineDistanceM(prev.lat, prev.lng, curr.lat, curr.lng);
      if (prev.altitudeM != null && curr.altitudeM != null && curr.altitudeM > prev.altitudeM) {
        elevGainM += curr.altitudeM - prev.altitudeM;
      }
    }
    // Single-point road group gets a minimum 50m segment estimate
    if (distM === 0 && group.length === 1) {
      distM = 50;
    }

    const durationSec = Math.max(
      1,
      Math.round((group[group.length - 1]!.timestampMs - group[0]!.timestampMs) / 1000)
    );
    const avgPaceSec = distM > 10 ? Math.round((durationSec / (distM / 1000)) * 10) / 10 : 320;
    const first = group[0]!;
    const place = reverseGeocodePlace(first.lat, first.lng);

    return {
      id: randomUUID(),
      activityId,
      seqOrder: idx + 1,
      osmWayId: first.osmWayId,
      roadName: first.matchedRoadName,
      surface: first.surface,
      barangay: place.barangay,
      city: place.city,
      province: place.province,
      distanceM: Math.round(distM * 100) / 100,
      avgPaceSec,
      elevGainM: Math.round(elevGainM * 10) / 10,
      coordinates: group.map((p) => [p.lng, p.lat])
    };
  });
}

export class InMemoryRoadVaultStore {
  private activityRoads = new Map<string, ExtractedRoadSegment[]>();
  private userHistory = new Map<string, UserRoadHistoryRecord>();

  saveActivityRoads(userId: string, activityId: string, segments: ExtractedRoadSegment[]): void {
    this.activityRoads.set(activityId, segments);
    const now = new Date().toISOString();

    for (const seg of segments) {
      const key = `${userId}::${seg.roadName.toLowerCase()}::${seg.city.toLowerCase()}`;
      const existing = this.userHistory.get(key);
      const addedKm = seg.distanceM / 1000;

      if (!existing) {
        this.userHistory.set(key, {
          id: randomUUID(),
          userId,
          roadName: seg.roadName,
          barangay: seg.barangay,
          city: seg.city,
          surface: seg.surface,
          totalRuns: 1,
          totalKm: Math.round(addedKm * 100) / 100,
          totalElevM: seg.elevGainM,
          bestPaceSecKm: seg.avgPaceSec,
          firstVisitedAt: now,
          lastVisitedAt: now
        });
      } else {
        existing.totalRuns += 1;
        existing.totalKm = Math.round((existing.totalKm + addedKm) * 100) / 100;
        existing.totalElevM = Math.round((existing.totalElevM + seg.elevGainM) * 10) / 10;
        if (seg.avgPaceSec > 0 && (existing.bestPaceSecKm === 0 || seg.avgPaceSec < existing.bestPaceSecKm)) {
          existing.bestPaceSecKm = seg.avgPaceSec;
        }
        existing.lastVisitedAt = now;
      }
    }
  }

  getRoadsForActivity(activityId: string): ExtractedRoadSegment[] {
    return this.activityRoads.get(activityId) ?? [];
  }

  searchUserRoads(userId: string, query?: string): UserRoadHistoryRecord[] {
    const q = query?.trim().toLowerCase();
    return Array.from(this.userHistory.values())
      .filter((r) => {
        if (r.userId !== userId) return false;
        if (!q) return true;
        return (
          r.roadName.toLowerCase().includes(q) ||
          r.barangay.toLowerCase().includes(q) ||
          r.city.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.totalKm - a.totalKm);
  }

  getUserHeatmapGeoJson(userId: string, userActivityIds: Set<string>) {
    const features = [];
    for (const [actId, segments] of this.activityRoads.entries()) {
      if (!userActivityIds.has(actId)) continue;
      for (const seg of segments) {
        if (seg.coordinates.length < 2) continue;
        features.push({
          type: "Feature" as const,
          properties: {
            roadName: seg.roadName,
            surface: seg.surface,
            city: seg.city,
            userId
          },
          geometry: {
            type: "LineString" as const,
            coordinates: seg.coordinates
          }
        });
      }
    }
    return {
      type: "FeatureCollection" as const,
      features
    };
  }
}
