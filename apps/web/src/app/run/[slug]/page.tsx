import React from "react";
import type { Metadata } from "next";
import {
  formatDistance,
  formatDuration,
  formatElevation,
  formatManilaDate,
  formatPace
} from "@atech/shared";
import { MapPin, QrCode, Route, ShieldCheck } from "lucide-react";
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

  const maxRoadDist = Math.max(...run.roads.map((r) => r.distanceM), 1);
  const fastestPace = Math.min(...run.splits.map((s) => s.paceSecKm));
  const slowestPace = Math.max(...run.splits.map((s) => s.paceSecKm));
  const paceSpan = Math.max(slowestPace - fastestPace, 1);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-10">
      {/* Compact Editorial Masthead */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-800/90 pb-6 md:flex-row md:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#1E293B] font-mono-tech text-[10px] font-bold text-[#10B981] ring-1 ring-slate-700">
              AR
            </span>
            <span className="font-semibold text-slate-200">{run.runnerName}</span>
            <span className="text-slate-600">/</span>
            <span>
              {run.city}, {run.province}
            </span>
            <span className="text-slate-600">/</span>
            <span className="font-mono-tech text-slate-400">
              {formatManilaDate(run.startedAt, true)}
            </span>
          </div>

          <h1 className="font-display mt-3 text-2xl font-bold tracking-tight text-white md:text-4xl">
            {run.title}
          </h1>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-[#1E293B]/60 px-3 py-2">
            <QrCode className="h-4 w-4 text-[#F59E0B]" />
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                Verified Telemetry
              </p>
              <p className="font-mono-tech text-xs font-semibold text-white">{run.qrVerifyCode}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Single Hairline-Divided Telemetry Ribbon (Replaces 4 puffy cards) */}
      <section
        aria-label="Run Telemetry Summary"
        className="mb-6 grid grid-cols-2 divide-y divide-slate-800/90 overflow-hidden rounded-xl border border-slate-800 bg-[#1E293B]/45 sm:grid-cols-5 sm:divide-x sm:divide-y-0"
      >
        <div className="px-4 py-3.5">
          <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
            Distance
          </p>
          <p className="font-display tabular-nums mt-1 text-2xl font-bold tracking-tight text-[#10B981]">
            {formatDistance(run.distanceM)}
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
            Avg Pace
          </p>
          <p className="font-display tabular-nums mt-1 text-2xl font-bold tracking-tight text-white">
            {formatPace(run.avgPaceSecKm)}
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
            Elapsed Time
          </p>
          <p className="font-display tabular-nums mt-1 text-2xl font-bold tracking-tight text-white">
            {formatDuration(run.durationSec)}
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
            Elevation Gain
          </p>
          <p className="font-display tabular-nums mt-1 text-2xl font-bold tracking-tight text-[#F59E0B]">
            {formatElevation(run.elevationGainM)}
          </p>
        </div>
        <div className="col-span-2 px-4 py-3.5 sm:col-span-1">
          <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
            Avg Cadence
          </p>
          <p className="font-display tabular-nums mt-1 text-2xl font-bold tracking-tight text-[#06B6D4]">
            {run.avgCadenceSpm} <span className="text-sm font-medium text-slate-400">spm</span>
          </p>
        </div>
      </section>

      {/* Real MapLibre Dark Vector Map + Elevation Profile */}
      <section className="mb-8">
        <PublicRouteViewer
          coordinates={run.maskedCoordinates}
          splits={run.splits}
          initialKudos={run.kudosCount}
          privacyZoneMasked={run.privacyZoneMasked}
          slug={run.slug}
        />
      </section>

      {/* Asymmetric 7/5 Split: Stored Roads Table + Kilometer Splits */}
      <section className="grid gap-8 lg:grid-cols-12">
        {/* Left 7 cols: Stored Road Intelligence Table */}
        <div className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Route className="h-4 w-4 text-[#10B981]" />
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Stored Road-by-Road Log
              </h2>
            </div>
            <span className="font-mono-tech text-[11px] text-slate-400">
              {run.roads.length} MAP-MATCHED SEGMENTS
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#1E293B]/35">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-[#1E293B]/60 font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-2.5 font-medium"># / Road &amp; Barangay</th>
                  <th className="px-3 py-2.5 font-medium">Surface</th>
                  <th className="px-3 py-2.5 text-right font-medium">Dist</th>
                  <th className="px-4 py-2.5 text-right font-medium">Pace / Elev</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {run.roads.map((road) => {
                  const pct = Math.max(14, Math.round((road.distanceM / maxRoadDist) * 100));
                  return (
                    <tr
                      key={`${road.seqOrder}-${road.roadName}`}
                      className="transition-colors hover:bg-[#1E293B]/55"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono-tech text-xs text-slate-500">
                            0{road.seqOrder}
                          </span>
                          <span className="font-semibold text-white">{road.roadName}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                          <MapPin className="h-3 w-3 shrink-0 text-slate-500" />
                          <span>{road.barangay}</span>
                        </div>
                        <div className="mt-2 h-1 w-full max-w-[200px] overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-[#10B981]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-3 py-3 align-top">
                        <span className="font-mono-tech inline-block rounded border border-slate-700 bg-[#0F172A] px-1.5 py-0.5 text-[10px] uppercase text-slate-300">
                          {road.surface}
                        </span>
                      </td>
                      <td className="font-mono-tech px-3 py-3 text-right align-top font-semibold text-[#10B981]">
                        {formatDistance(road.distanceM)}
                      </td>
                      <td className="font-mono-tech px-4 py-3 text-right align-top">
                        <div className="text-slate-200">{formatPace(road.avgPaceSec)}</div>
                        <div className="text-xs text-[#F59E0B]">+{road.elevGainM} m</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 5 cols: Pace Splits Bar Breakdown */}
        <div className="lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Kilometer Splits
            </h2>
            <span className="font-mono-tech text-[11px] text-slate-400">FASTEST: {formatPace(fastestPace)}</span>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#1E293B]/35 p-4">
            <div className="space-y-2.5">
              {run.splits.map((split) => {
                // Faster pace = longer bar
                const speedRatio = 1 - (split.paceSecKm - fastestPace) / paceSpan;
                const barWidth = Math.round(52 + speedRatio * 48);
                const isFastest = split.paceSecKm === fastestPace;

                return (
                  <div key={split.km} className="grid grid-cols-12 items-center gap-2 text-xs">
                    <span className="font-mono-tech col-span-2 text-slate-400">
                      KM {split.km.toString().padStart(2, "0")}
                    </span>
                    <div className="col-span-6 h-5 overflow-hidden rounded bg-[#0F172A]">
                      <div
                        className={`flex h-full items-center px-2 font-mono-tech text-[11px] font-semibold ${
                          isFastest
                            ? "bg-[#10B981] text-[#0F172A]"
                            : "bg-[#06B6D4]/25 text-[#06B6D4]"
                        }`}
                        style={{ width: `${barWidth}%` }}
                      >
                        {formatPace(split.paceSecKm, false)}
                      </div>
                    </div>
                    <span
                      className={`font-mono-tech col-span-2 text-right ${
                        split.elevDeltaM >= 0 ? "text-[#F59E0B]" : "text-slate-400"
                      }`}
                    >
                      {formatElevation(split.elevDeltaM)}
                    </span>
                    <span className="font-mono-tech col-span-2 text-right text-slate-500">
                      {split.elevationM}m
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-slate-800 pt-3.5 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#10B981]" />
              <span>
                Anti-cheat verified • Zero login required to inspect route, splits, or road log.
              </span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
