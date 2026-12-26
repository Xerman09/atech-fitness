import React from "react";
import Link from "next/link";
import { ATECH_SPEC_VERSION, formatDistance, formatPace } from "@atech/shared";
import { ArrowRight, Radio, Route, ShieldCheck } from "lucide-react";

const SAMPLE_ROADS = [
  { road: "Session Road", city: "Baguio City", surface: "PAVED", km: "28.4 km", runs: "14 runs" },
  { road: "Burnham Park Loop", city: "Baguio City", surface: "LOOP", km: "34.0 km", runs: "11 runs" },
  { road: "Leonard Wood Rd", city: "Baguio City", surface: "ASPHALT", km: "19.2 km", runs: "9 runs" },
  { road: "Camp John Hay Trail", city: "Baguio City", surface: "TRAIL", km: "26.5 km", runs: "6 runs" }
];

export default function HomePage(): React.JSX.Element {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      {/* Asymmetric Editorial Split Hero */}
      <section className="grid items-start gap-12 border-b border-slate-800/90 pb-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="font-mono-tech inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#10B981]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            <span>ATECH FITNESS • SPEC {ATECH_SPEC_VERSION}</span>
          </div>

          <h1 className="font-display mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-white md:text-5xl">
            Every road you run,
            <br />
            mapped and shareable
            <br />
            <span className="text-slate-400">with zero login walls.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400">
            Mobile-first GPS tracking with PostGIS road intelligence, MapLibre dark vector maps,
            live virtual marathon rooms with earbud audio cheering, and modular finisher medal
            fulfillment — with core stats and heatmaps 100% free forever.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/run/baguio-21k"
              className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:bg-[#059669]"
            >
              <span>Inspect Public 21K Run</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/live/demo-token"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#1E293B] px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-[#06B6D4] hover:text-white"
            >
              <Radio className="h-4 w-4 text-[#06B6D4]" />
              <span>Open Live Race Room</span>
            </Link>
          </div>

          <div className="font-mono-tech mt-8 flex flex-wrap gap-x-8 gap-y-2 text-xs text-slate-500">
            <span>MAPLIBRE NATIVE + GL JS</span>
            <span>POSTGIS ROAD VAULT</span>
            <span>RA 10173 PRIVACY MASKING</span>
          </div>
        </div>

        {/* Right 5 cols: Authentic Telemetry Console Preview */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0B1120]">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
              <span className="font-mono-tech text-[11px] text-slate-400">
                ROAD VAULT • BAGUIO CITY
              </span>
              <span className="font-mono-tech text-[11px] font-semibold text-[#10B981]">
                108.1 KM LOGGED
              </span>
            </div>

            <div className="grid grid-cols-3 divide-x divide-slate-800 border-b border-slate-800 bg-[#1E293B]/35">
              <div className="px-3.5 py-3">
                <p className="font-mono-tech text-[10px] text-slate-400">LAST RUN</p>
                <p className="font-display tabular-nums mt-0.5 text-lg font-bold text-white">
                  {formatDistance(21120)}
                </p>
              </div>
              <div className="px-3.5 py-3">
                <p className="font-mono-tech text-[10px] text-slate-400">PACE</p>
                <p className="font-display tabular-nums mt-0.5 text-lg font-bold text-[#06B6D4]">
                  {formatPace(324)}
                </p>
              </div>
              <div className="px-3.5 py-3">
                <p className="font-mono-tech text-[10px] text-slate-400">PRIVACY</p>
                <p className="font-mono-tech mt-1 text-xs font-semibold text-[#10B981]">
                  500m MASKED
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-800/70">
              {SAMPLE_ROADS.map((item) => (
                <div
                  key={item.road}
                  className="flex items-center justify-between px-4 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-100">{item.road}</p>
                    <p className="font-mono-tech mt-0.5 text-[10px] text-slate-500">
                      {item.city} • {item.surface} • {item.runs}
                    </p>
                  </div>
                  <span className="font-mono-tech font-semibold text-[#10B981]">{item.km}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Hairline-Divided 3-Column Specification Ledger (Anti-Slop Editorial Grid) */}
      <section className="grid divide-y divide-slate-800/80 pt-10 md:grid-cols-3 md:divide-x md:divide-y-0">
        <div className="py-6 md:pr-8 md:pt-0">
          <div className="flex items-center gap-2 font-mono-tech text-xs text-[#10B981]">
            <Route className="h-4 w-4" />
            <span>01 / ROAD INTELLIGENCE</span>
          </div>
          <h2 className="font-display mt-3 text-lg font-bold text-white">
            Map-Matched Street &amp; Trail Vault
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Every run snaps to OpenStreetMap roads and stores barangay, city, surface type, and
            elevation gain into PostGIS for instant road search and personal heatmaps.
          </p>
        </div>

        <div className="py-6 md:px-8 md:pt-0">
          <div className="flex items-center gap-2 font-mono-tech text-xs text-[#06B6D4]">
            <Radio className="h-4 w-4" />
            <span>02 / LIVE VIRTUAL RACES</span>
          </div>
          <h2 className="font-display mt-3 text-lg font-bold text-white">
            Earbud Audio Cheers &amp; Self-Serve Switching
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Switch distances before cutoff without emailing support, race with an adaptive Ghost
            Pacer, and receive live cheers from spectators on a zero-login web link.
          </p>
        </div>

        <div className="py-6 md:pl-8 md:pt-0">
          <div className="flex items-center gap-2 font-mono-tech text-xs text-[#F59E0B]">
            <ShieldCheck className="h-4 w-4" />
            <span>03 / PRIVACY &amp; FAIR PLAY</span>
          </div>
          <h2 className="font-display mt-3 text-lg font-bold text-white">
            Encrypted Home Zones &amp; Anti-Cheat
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Automatic 200m to 1,000m Home and Office route clipping compliant with RA 10173, paired
            with automated speed-spike, teleport, and cadence anomaly screening.
          </p>
        </div>
      </section>
    </main>
  );
}
