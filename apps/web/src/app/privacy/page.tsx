import React from "react";
import { SurfaceCard } from "@atech/ui";
import { ShieldCheck } from "lucide-react";

export default function PrivacyPolicyPage(): React.JSX.Element {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#10B981]">
          <ShieldCheck className="h-4 w-4" />
          <span>PHILIPPINE DATA PRIVACY ACT OF 2012 (RA 10173)</span>
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white">Privacy Policy &amp; Location Safety</h1>
        <p className="mt-2 text-sm text-slate-400">Effective Date: December 26, 2026</p>
      </div>

      <div className="space-y-4">
        <SurfaceCard>
          <h2 className="text-base font-bold text-white">1. Home &amp; Office Privacy Zones</h2>
          <p className="mt-2 text-sm text-slate-300">
            Athletes may configure encrypted Privacy Zones between 200m and 1,000m radius. Raw GPS
            tracks remain in private encrypted storage while all public web links, GPX exports, and
            road heatmaps automatically clip start and end segments inside masked zones.
          </p>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-base font-bold text-white">2. Data Subject Rights (RA 10173)</h2>
          <p className="mt-2 text-sm text-slate-300">
            Under Republic Act No. 10173, you have the right to be informed, access, rectify, export
            (data portability via GET /api/auth/export), and erase your personal and location data
            at any time using self-serve account deletion (DELETE /api/auth/account).
          </p>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-base font-bold text-white">3. Zero Forced Login for Shared Runs</h2>
          <p className="mt-2 text-sm text-slate-300">
            Public run links only expose masked route geometries and metrics that you explicitly
            choose to share. Visitors viewing shared run links are never required to create an
            account or submit tracking cookies.
          </p>
        </SurfaceCard>
      </div>
    </main>
  );
}
