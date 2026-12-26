"use client";

import React, { useState } from "react";
import { Heart, ShieldCheck, ZoomIn, ZoomOut } from "lucide-react";

export interface PublicRouteViewerProps {
  coordinates: [number, number][];
  initialKudos: number;
  privacyZoneMasked: boolean;
}

export function PublicRouteViewer({
  coordinates,
  initialKudos,
  privacyZoneMasked
}: PublicRouteViewerProps): React.JSX.Element {
  const [zoom, setZoom] = useState(1);
  const [kudos, setKudos] = useState(initialKudos);
  const [sentKudos, setSentKudos] = useState(false);

  const width = 760;
  const height = 300;
  const pad = 34;

  const lngs = coordinates.map((c) => c[0]);
  const lats = coordinates.map((c) => c[1]);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const spanLng = Math.max(maxLng - minLng, 0.0001);
  const spanLat = Math.max(maxLat - minLat, 0.0001);

  const pts = coordinates.map(([lng, lat]): [number, number] => [
    Math.round((pad + ((lng - minLng) / spanLng) * (width - pad * 2)) * 10) / 10,
    Math.round((height - pad - ((lat - minLat) / spanLat) * (height - pad * 2)) * 10) / 10
  ]);

  const pointsAttr = pts.map(([x, y]) => `${x},${y}`).join(" ");
  const start = pts[0] ?? [pad, height / 2];
  const end = pts[pts.length - 1] ?? [width - pad, height / 2];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0F172A]">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-[#10B981]">
          <ShieldCheck className="h-4 w-4" />
          <span>
            {privacyZoneMasked
              ? "Start/End 500m Home & Office Privacy Zone Auto-Masked"
              : "Public GPS Route"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.2).toFixed(1))))}
            className="rounded-lg border border-slate-700 bg-[#1E293B] p-1.5 text-slate-300 hover:text-white"
            aria-label="Zoom out route"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, Number((z + 0.2).toFixed(1))))}
            className="rounded-lg border border-slate-700 bg-[#1E293B] p-1.5 text-slate-300 hover:text-white"
            aria-label="Zoom in route"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!sentKudos) {
                setSentKudos(true);
                setKudos((k) => k + 1);
              }
            }}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold transition ${
              sentKudos
                ? "bg-[#E11D48] text-white"
                : "border border-slate-700 bg-[#1E293B] text-slate-200 hover:border-[#10B981]"
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            <span className="tabular-nums">{kudos} Kudos</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-72 w-full transition-transform duration-200"
          style={{ transform: `scale(${zoom})` }}
        >
          <line x1="0" y1="75" x2={width} y2="75" stroke="#1E293B" strokeWidth="1" />
          <line x1="0" y1="150" x2={width} y2="150" stroke="#1E293B" strokeWidth="1" />
          <line x1="0" y1="225" x2={width} y2="225" stroke="#1E293B" strokeWidth="1" />
          <line x1="190" y1="0" x2="190" y2={height} stroke="#1E293B" strokeWidth="1" />
          <line x1="380" y1="0" x2="380" y2={height} stroke="#1E293B" strokeWidth="1" />
          <line x1="570" y1="0" x2="570" y2={height} stroke="#1E293B" strokeWidth="1" />

          <polyline
            points={pointsAttr}
            fill="none"
            stroke="#10B981"
            strokeOpacity="0.25"
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={pointsAttr}
            fill="none"
            stroke="#10B981"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={start[0]} cy={start[1]} r="6" fill="#06B6D4" stroke="#F8FAFC" strokeWidth="2" />
          <circle cx={end[0]} cy={end[1]} r="7" fill="#10B981" stroke="#F8FAFC" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
}
