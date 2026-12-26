import React from "react";
import type { Metadata } from "next";
import {
  formatDistance,
  formatDuration,
  formatElevation,
  formatManilaDate,
  formatPace
} from "@atech/shared";
import { SurfaceCard } from "@atech/ui";
import { MapPin, Mountain, QrCode, Route, ShieldCheck, Timer } from "lucide-react";
import { fetchPublicRunBySlug } from "@/lib/public-run";
import { PublicRouteViewer } from "@/components/PublicRouteViewer";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const run = await fetchPublicRunBySlug(slug);
  const title = `${run.title} — ${formatDistance(run.distanceM)} | ATECH Fitness`;
  const description = `${run.runnerName} ran ${formatDistance(run.distanceM)} at ${formatPace(
    run.avgPaceSecKm
  )} in ${run.city}. Zero-login interactive route & road breakdown.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [`/api/og/run/${encodeURIComponent(slug)}`]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/api/og/run/${encodeURIComponent(slug)}`]
    }
  };
}

export default async function PublicRunPage({ params }: PageProps): Promise<React.JSX.Element> {
  const { slug } = await params;
  const run = await fetchPublicRunBySlug(slug);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 md:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#10B981]">
            <ShieldCheck className="h-4 w-4" />
            <span>VERIFIED RUN • {run.qrVerifyCode} • ZERO LOGIN REQUIRED</span>
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">{run.title}</h1>
          <p className="mt-1 text-sm text-slate-400">
            {run.runnerName} • {run.city}, {run.province} •{" "}
            {formatManilaDate(run.startedAt, true)}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-[#1E293B] px-4 py-2.5">
          <QrCode className="h-5 w-5 text-[#F59E0B]" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Verified Seal
            </p>
            <p className="tabular-nums text-sm font-bold text-white">{run.qrVerifyCode}</p>
          </div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <SurfaceCard>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Distance</p>
          <p className="tabular-nums mt-1 text-2xl font-bold text-[#10B981]">
            {formatDistance(run.distanceM)}
          </p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Avg Pace</p>
          <p className="tabular-nums mt-1 text-2xl font-bold text-[#06B6D4]">
            {formatPace(run.avgPaceSecKm)}
          </p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Elapsed Time</p>
          <p className="tabular-nums mt-1 text-2xl font-bold text-white">
            {formatDuration(run.durationSec)}
          </p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Elevation Gain
          </p>
          <p className="tabular-nums mt-1 text-2xl font-bold text-[#F59E0B]">
            {formatElevation(run.elevationGainM)}
          </p>
        </SurfaceCard>
      </div>

      <div className="mb-6">
        <PublicRouteViewer
          coordinates={run.maskedCoordinates}
          initialKudos={run.kudosCount}
          privacyZoneMasked={run.privacyZoneMasked}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <SurfaceCard>
          <div className="mb-4 flex items-center gap-2">
            <Route className="h-5 w-5 text-[#10B981]" />
            <h2 className="text-base font-bold text-white">Stored Road-by-Road Breakdown</h2>
          </div>
          <div className="space-y-3">
            {run.roads.map((road) => (
              <div
                key={`${road.seqOrder}-${road.roadName}`}
                className="flex items-center justify-between rounded-xl border border-slate-700/70 bg-[#0F172A] px-3.5 py-2.5"
              >
                <div>
                  <p className="text-sm font-semibold text-white">
                    {road.seqOrder}. {road.roadName}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                    <MapPin className="h-3 w-3 text-[#06B6D4]" />
                    <span>
                      {road.barangay}, {road.city} • {road.surface}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="tabular-nums text-sm font-bold text-[#10B981]">
                    {formatDistance(road.distanceM)}
                  </p>
                  <p className="tabular-nums text-xs text-slate-400">
                    {formatPace(road.avgPaceSec)} • +{road.elevGainM} m
                  </p>
                </div>
              </div>
            ))}
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <div className="mb-4 flex items-center gap-2">
            <Timer className="h-5 w-5 text-[#06B6D4]" />
            <h2 className="text-base font-bold text-white">Kilometer Splits &amp; Elevation</h2>
          </div>
          <div className="space-y-2.5">
            {run.splits.map((split) => (
              <div
                key={split.km}
                className="flex items-center justify-between rounded-xl border border-slate-700/70 bg-[#0F172A] px-3.5 py-2"
              >
                <span className="tabular-nums text-xs font-bold text-slate-300">KM {split.km}</span>
                <span className="tabular-nums text-sm font-bold text-[#06B6D4]">
                  {formatPace(split.paceSecKm)}
                </span>
                <span className="tabular-nums flex items-center gap-1 text-xs text-[#F59E0B]">
                  <Mountain className="h-3 w-3" />
                  {formatElevation(split.elevDeltaM)}
                </span>
              </div>
            ))}
          </div>
        </SurfaceCard>
      </div>
    </main>
  );
}
