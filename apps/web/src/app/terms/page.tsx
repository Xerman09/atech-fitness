import React from "react";
import { SurfaceCard } from "@atech/ui";
import { FileText } from "lucide-react";

export default function TermsOfServicePage(): React.JSX.Element {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#06B6D4]">
          <FileText className="h-4 w-4" />
          <span>ATECH FITNESS PLATFORM TERMS</span>
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white">Terms of Service</h1>
        <p className="mt-2 text-sm text-slate-400">Effective Date: December 26, 2026</p>
      </div>

      <div className="space-y-4">
        <SurfaceCard>
          <h2 className="text-base font-bold text-white">1. Zero Core Paywalls Guarantee</h2>
          <p className="mt-2 text-sm text-slate-300">
            Core GPS tracking, stored road logs, personal heatmaps, segment leaderboards, and
            zero-login public web run pages are provided 100% free forever. Optional physical
            medals and full race kits are offered transparently in PHP.
          </p>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-base font-bold text-white">2. Fair Play &amp; Anti-Cheat Screening</h2>
          <p className="mt-2 text-sm text-slate-300">
            All virtual marathon submissions undergo automated telemetry verification for vehicle
            speed spikes, GPS teleport jumps, cadence anomalies, and duplicate GPX tracks. Flagged
            entries are reviewed by race organizers before medal or leaderboard certification.
          </p>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-base font-bold text-white">3. Self-Serve Virtual Marathon Changes</h2>
          <p className="mt-2 text-sm text-slate-300">
            Registered athletes may switch distance categories or cancel registrations self-serve in
            the app prior to each challenge&apos;s published cutoff timestamp (Asia/Manila UTC+8).
          </p>
        </SurfaceCard>
      </div>
    </main>
  );
}
