import React from "react";
import { ATECH_SPEC_VERSION } from "@atech/shared";
import { SurfaceCard } from "@atech/ui";
import { Activity, MapPin, ShieldCheck, Trophy } from "lucide-react";

export default function HomePage(): React.JSX.Element {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#10B981]">
          ATECH Fitness Platform ({ATECH_SPEC_VERSION})
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-white">
          Zero-Login Public Run Pages &amp; Virtual Marathons
        </h1>
        <p className="mt-3 text-slate-400">
          Mobile-first GPS tracking, stored road intelligence, and verifiable virtual marathon
          medals with zero core paywalls.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <SurfaceCard>
          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-[#10B981]" />
            <h2 className="font-semibold text-white">Stored Road Intelligence</h2>
          </div>
          <p className="mt-2 text-sm text-slate-400">
            Map-matched road logs, barangay and city hierarchy, and lifetime personal heatmaps.
          </p>
        </SurfaceCard>

        <SurfaceCard>
          <div className="flex items-center gap-3">
            <Activity className="h-5 w-5 text-[#06B6D4]" />
            <h2 className="font-semibold text-white">Zero-Login Public Links</h2>
          </div>
          <p className="mt-2 text-sm text-slate-400">
            Share any run via atechfitness.app/run/slug with interactive maps and splits.
          </p>
        </SurfaceCard>

        <SurfaceCard>
          <div className="flex items-center gap-3">
            <Trophy className="h-5 w-5 text-[#F59E0B]" />
            <h2 className="font-semibold text-white">Self-Serve Virtual Marathons</h2>
          </div>
          <p className="mt-2 text-sm text-slate-400">
            Instant e-Bibs, Live Race Rooms with audio cheering, and modular medal fulfillment.
          </p>
        </SurfaceCard>

        <SurfaceCard>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-[#10B981]" />
            <h2 className="font-semibold text-white">Privacy-First Masking</h2>
          </div>
          <p className="mt-2 text-sm text-slate-400">
            Automatic 200m to 1000m Home and Office privacy zones compliant with RA 10173.
          </p>
        </SurfaceCard>
      </div>
    </main>
  );
}
