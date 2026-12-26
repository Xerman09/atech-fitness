export interface PublicRunRoad {
  seqOrder: number;
  roadName: string;
  surface: string;
  barangay: string;
  city: string;
  distanceM: number;
  avgPaceSec: number;
  elevGainM: number;
}

export interface PublicRunSplit {
  km: number;
  paceSecKm: number;
  elevDeltaM: number;
}

export interface PublicRunData {
  slug: string;
  title: string;
  runnerName: string;
  city: string;
  province: string;
  distanceM: number;
  durationSec: number;
  avgPaceSecKm: number;
  elevationGainM: number;
  startedAt: string;
  privacyZoneMasked: boolean;
  qrVerifyCode: string;
  kudosCount: number;
  maskedCoordinates: [number, number][];
  splits: PublicRunSplit[];
  roads: PublicRunRoad[];
}

const FALLBACK_BAGUIO_RUN: PublicRunData = {
  slug: "baguio-21k",
  title: "Baguio Virtual 21K — Session Rd Loop",
  runnerName: "Alex Reyes",
  city: "Baguio City",
  province: "Benguet",
  distanceM: 21120,
  durationSec: 6848,
  avgPaceSecKm: 324,
  elevationGainM: 248,
  startedAt: "2026-12-26T06:12:00+08:00",
  privacyZoneMasked: true,
  qrVerifyCode: "QR-RA21K",
  kudosCount: 42,
  maskedCoordinates: [
    [120.5945, 16.4105],
    [120.5968, 16.4126],
    [120.5992, 16.4148],
    [120.6031, 16.4139],
    [120.6075, 16.4162],
    [120.611, 16.4128],
    [120.6042, 16.4088]
  ],
  splits: [
    { km: 1, paceSecKm: 332, elevDeltaM: 18 },
    { km: 2, paceSecKm: 325, elevDeltaM: 14 },
    { km: 3, paceSecKm: 318, elevDeltaM: -8 },
    { km: 4, paceSecKm: 322, elevDeltaM: 22 },
    { km: 5, paceSecKm: 315, elevDeltaM: 12 }
  ],
  roads: [
    {
      seqOrder: 1,
      roadName: "Session Road",
      surface: "Paved",
      barangay: "Session Road-Governor Pack",
      city: "Baguio City",
      distanceM: 1800,
      avgPaceSec: 328,
      elevGainM: 64
    },
    {
      seqOrder: 2,
      roadName: "Burnham Park Loop",
      surface: "Loop",
      barangay: "Burnham-Legarda",
      city: "Baguio City",
      distanceM: 3200,
      avgPaceSec: 316,
      elevGainM: 22
    },
    {
      seqOrder: 3,
      roadName: "Leonard Wood Rd",
      surface: "Asphalt",
      barangay: "Cabinet Hill-Teachers Camp",
      city: "Baguio City",
      distanceM: 2100,
      avgPaceSec: 324,
      elevGainM: 88
    }
  ]
};

export async function fetchPublicRunBySlug(slug: string): Promise<PublicRunData> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL;
  if (apiBase) {
    try {
      const res = await fetch(`${apiBase}/api/public/run/${encodeURIComponent(slug)}`, {
        cache: "no-store"
      });
      if (res.ok) {
        const json = (await res.json()) as {
          success: boolean;
          data?: {
            slug: string;
            title: string;
            city?: string;
            province?: string;
            distanceM: number;
            durationSec: number;
            avgPaceSecKm: number;
            elevationGainM: number;
            startedAt: string;
            kudosCount?: number;
            maskedPoints?: Array<{ lat: number; lng: number }>;
            roads?: PublicRunRoad[];
          };
        };
        if (json.success && json.data) {
          return {
            slug: json.data.slug,
            title: json.data.title,
            runnerName: "ATECH Athlete",
            city: json.data.city ?? "Baguio City",
            province: json.data.province ?? "Benguet",
            distanceM: json.data.distanceM,
            durationSec: json.data.durationSec,
            avgPaceSecKm: json.data.avgPaceSecKm,
            elevationGainM: json.data.elevationGainM,
            startedAt: json.data.startedAt,
            privacyZoneMasked: true,
            qrVerifyCode: `QR-${json.data.slug.slice(0, 6).toUpperCase()}`,
            kudosCount: json.data.kudosCount ?? 0,
            maskedCoordinates:
              json.data.maskedPoints?.map((p) => [p.lng, p.lat] as [number, number]) ??
              FALLBACK_BAGUIO_RUN.maskedCoordinates,
            splits: FALLBACK_BAGUIO_RUN.splits,
            roads: json.data.roads && json.data.roads.length > 0 ? json.data.roads : FALLBACK_BAGUIO_RUN.roads
          };
        }
      }
    } catch {
      // Fall through to deterministic public preview
    }
  }

  return {
    ...FALLBACK_BAGUIO_RUN,
    slug
  };
}
