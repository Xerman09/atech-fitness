import { ImageResponse } from "next/og";
import { formatDistance, formatDuration, formatElevation, formatPace } from "@atech/shared";
import { fetchPublicRunBySlug } from "@/lib/public-run";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
): Promise<ImageResponse> {
  const { slug } = await context.params;
  const run = await fetchPublicRunBySlug(slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0F172A",
          color: "#F8FAFC",
          padding: "56px"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#10B981", letterSpacing: 2 }}>
            ATECH FITNESS • VERIFIED RUN
          </div>
          <div
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: "#F59E0B",
              backgroundColor: "#1E293B",
              padding: "8px 18px",
              borderRadius: 999
            }}
          >
            {run.qrVerifyCode}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1 }}>{run.title}</div>
          <div style={{ fontSize: 26, color: "#94A3B8", marginTop: 14 }}>
            {run.runnerName} • {run.city}, {run.province}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            backgroundColor: "#1E293B",
            borderRadius: 20,
            padding: "28px 36px"
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 18, color: "#94A3B8" }}>DISTANCE</div>
            <div style={{ fontSize: 40, fontWeight: 800, color: "#10B981" }}>
              {formatDistance(run.distanceM)}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 18, color: "#94A3B8" }}>AVG PACE</div>
            <div style={{ fontSize: 40, fontWeight: 800, color: "#06B6D4" }}>
              {formatPace(run.avgPaceSecKm)}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 18, color: "#94A3B8" }}>TIME</div>
            <div style={{ fontSize: 40, fontWeight: 800, color: "#F8FAFC" }}>
              {formatDuration(run.durationSec)}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 18, color: "#94A3B8" }}>ELEVATION</div>
            <div style={{ fontSize: 40, fontWeight: 800, color: "#F59E0B" }}>
              {formatElevation(run.elevationGainM)}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630
    }
  );
}
