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
  elevationM: number;
}

export interface PublicRunData {
  slug: string;
  title: string;
  runnerName: string;
  runnerHandle: string;
  city: string;
  province: string;
  distanceM: number;
  durationSec: number;
  avgPaceSecKm: number;
  elevationGainM: number;
  avgCadenceSpm: number;
  startedAt: string;
  privacyZoneMasked: boolean;
  qrVerifyCode: string;
  kudosCount: number;
  maskedCoordinates: [number, number][];
  splits: PublicRunSplit[];
  roads: PublicRunRoad[];
}

// Authentic Baguio City street loop: Lower Session Rd -> Harrison Rd -> Burnham Park -> Kisad -> South Drive -> Leonard Wood -> Upper Session
const BAGUIO_21K_COORDINATES: [number, number][] = [
  [120.5964, 16.4136],
  [120.5973, 16.4126],
  [120.5983, 16.4114],
  [120.5994, 16.4102],
  [120.5988, 16.4091],
  [120.5968, 16.4096],
  [120.5949, 16.4106],
  [120.5934, 16.4119],
  [120.5923, 16.4131],
  [120.5931, 16.4143],
  [120.5946, 16.4136],
  [120.5959, 16.4121],
  [120.5976, 16.4095],
  [120.6001, 16.4084],
  [120.6032, 16.4076],
  [120.6064, 16.4082],
  [120.6091, 16.4099],
  [120.6114, 16.4122],
  [120.6102, 16.4145],
  [120.6075, 16.4158],
  [120.6043, 16.4153],
  [120.6015, 16.4144],
  [120.5991, 16.4138],
  [120.5975, 16.4135]
];

const FALLBACK_BAGUIO_RUN: PublicRunData = {
  slug: "baguio-21k",
  title: "Baguio Virtual 21K — Session Rd Loop",
  runnerName: "Alex Reyes",
  runnerHandle: "@alexreyes",
  city: "Baguio City",
  province: "Benguet",
  distanceM: 21120,
  durationSec: 6848,
  avgPaceSecKm: 324,
  elevationGainM: 248,
  avgCadenceSpm: 176,
  startedAt: "2026-12-26T06:12:00+08:00",
  privacyZoneMasked: true,
  qrVerifyCode: "QR-RA21K",
  kudosCount: 42,
  maskedCoordinates: BAGUIO_21K_COORDINATES,
  splits: [
    { km: 1, paceSecKm: 332, elevDeltaM: 18, elevationM: 1472 },
    { km: 2, paceSecKm: 325, elevDeltaM: 14, elevationM: 1486 },
    { km: 3, paceSecKm: 318, elevDeltaM: -8, elevationM: 1478 },
    { km: 4, paceSecKm: 322, elevDeltaM: 22, elevationM: 1500 },
    { km: 5, paceSecKm: 315, elevDeltaM: 12, elevationM: 1512 },
    { km: 6, paceSecKm: 328, elevDeltaM: 26, elevationM: 1538 },
    { km: 7, paceSecKm: 319, elevDeltaM: -14, elevationM: 1524 },
    { km: 8, paceSecKm: 312, elevDeltaM: -6, elevationM: 1518 }
  ],
  roads: [
    {
      seqOrder: 1,
      roadName: "Session Road",
      surface: "Paved",
      barangay: "Session Road-Governor Pack",
      city: "Baguio City",
      distanceM: 4820,
      avgPaceSec: 328,
      elevGainM: 64
    },
    {
      seqOrder: 2,
      roadName: "Burnham Park Loop",
      surface: "Loop",
      barangay: "Burnham-Legarda",
      city: "Baguio City",
      distanceM: 6400,
      avgPaceSec: 316,
      elevGainM: 22
    },
    {
      seqOrder: 3,
      roadName: "South Drive",
      surface: "Asphalt",
      barangay: "Camp John Hay",
      city: "Baguio City",
      distanceM: 4250,
      avgPaceSec: 329,
      elevGainM: 74
    },
    {
      seqOrder: 4,
      roadName: "Leonard Wood Rd",
      surface: "Asphalt",
      barangay: "Cabinet Hill-Teachers Camp",
      city: "Baguio City",
      distanceM: 5650,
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
            runnerHandle: "@atechrunner",
            city: json.data.city ?? "Baguio City",
            province: json.data.province ?? "Benguet",
            distanceM: json.data.distanceM,
            durationSec: json.data.durationSec,
            avgPaceSecKm: json.data.avgPaceSecKm,
            elevationGainM: json.data.elevationGainM,
            avgCadenceSpm: 176,
            startedAt: json.data.startedAt,
            privacyZoneMasked: true,
            qrVerifyCode: `QR-${json.data.slug.slice(0, 6).toUpperCase()}`,
            kudosCount: json.data.kudosCount ?? 0,
            maskedCoordinates:
              json.data.maskedPoints && json.data.maskedPoints.length >= 2
                ? json.data.maskedPoints.map((p) => [p.lng, p.lat] as [number, number])
                : FALLBACK_BAGUIO_RUN.maskedCoordinates,
            splits: FALLBACK_BAGUIO_RUN.splits,
            roads:
              json.data.roads && json.data.roads.length > 0
                ? json.data.roads
                : FALLBACK_BAGUIO_RUN.roads
          };
        }
      }
    } catch {
      // Fall through to deterministic Baguio preview
    }
  }

  return {
    ...FALLBACK_BAGUIO_RUN,
    slug
  };
}
