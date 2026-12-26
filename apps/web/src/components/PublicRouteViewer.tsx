"use client";

import React, { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import { Check, Copy, Crosshair, Heart, Minus, Plus, ShieldCheck } from "lucide-react";
import type { PublicRunSplit } from "@/lib/public-run";

export interface PublicRouteViewerProps {
  coordinates: [number, number][];
  splits: PublicRunSplit[];
  initialKudos: number;
  privacyZoneMasked: boolean;
  slug: string;
}

const DARK_STYLE_URL =
  process.env.NEXT_PUBLIC_MAPLIBRE_STYLE_URL ??
  "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const LIGHT_STYLE_URL = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";

export function PublicRouteViewer({
  coordinates,
  splits,
  initialKudos,
  privacyZoneMasked,
  slug
}: PublicRouteViewerProps): React.JSX.Element {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [kudos, setKudos] = useState(initialKudos);
  const [sentKudos, setSentKudos] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hoveredKm, setHoveredKm] = useState<number | null>(null);
  const [isLightMap, setIsLightMap] = useState(false);

  useEffect(() => {
    setIsLightMap(document.documentElement.classList.contains("light"));
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ isLight: boolean }>;
      setIsLightMap(Boolean(custom.detail?.isLight));
    };
    window.addEventListener("atech-theme-change", handler);
    return () => window.removeEventListener("atech-theme-change", handler);
  }, []);

  useEffect(() => {
    if (!mapContainerRef.current || coordinates.length < 2) return;

    const bounds = new maplibregl.LngLatBounds(coordinates[0], coordinates[0]);
    for (const coord of coordinates) {
      bounds.extend(coord);
    }

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: isLightMap ? LIGHT_STYLE_URL : DARK_STYLE_URL,
      center: coordinates[0],
      zoom: 14,
      attributionControl: false
    });

    map.on("load", () => {
      map.addSource("atech-route", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates
          }
        }
      });

      map.addLayer({
        id: "atech-route-halo",
        type: "line",
        source: "atech-route",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#10B981",
          "line-width": 12,
          "line-opacity": 0.22,
          "line-blur": 4
        }
      });

      map.addLayer({
        id: "atech-route-core",
        type: "line",
        source: "atech-route",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#10B981",
          "line-width": 3.5,
          "line-opacity": 0.98
        }
      });

      const startCoord = coordinates[0]!;
      const endCoord = coordinates[coordinates.length - 1]!;

      map.addSource("atech-endpoints", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [
            {
              type: "Feature",
              properties: { kind: "start" },
              geometry: { type: "Point", coordinates: startCoord }
            },
            {
              type: "Feature",
              properties: { kind: "end" },
              geometry: { type: "Point", coordinates: endCoord }
            }
          ]
        }
      });

      map.addLayer({
        id: "atech-endpoints-ring",
        type: "circle",
        source: "atech-endpoints",
        paint: {
          "circle-radius": 14,
          "circle-color": ["match", ["get", "kind"], "start", "#06B6D4", "#10B981"],
          "circle-opacity": 0.16
        }
      });

      map.addLayer({
        id: "atech-endpoints-dot",
        type: "circle",
        source: "atech-endpoints",
        paint: {
          "circle-radius": 5.5,
          "circle-color": ["match", ["get", "kind"], "start", "#06B6D4", "#10B981"],
          "circle-stroke-color": "#0F172A",
          "circle-stroke-width": 2
        }
      });

      map.fitBounds(bounds, { padding: 56, duration: 0, maxZoom: 15.2 });
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [coordinates, isLightMap]);

  const fitRoute = () => {
    const map = mapRef.current;
    if (!map || coordinates.length < 2) return;
    const bounds = new maplibregl.LngLatBounds(coordinates[0], coordinates[0]);
    for (const c of coordinates) bounds.extend(c);
    map.fitBounds(bounds, { padding: 56, duration: 350, maxZoom: 15.2 });
  };

  const handleCopy = async () => {
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : `https://atechfitness.app/run/${slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard fallback ignored in non-HTTPS contexts
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // Build crisp elevation profile SVG path
  const elevW = 720;
  const elevH = 92;
  const minElev = Math.min(...splits.map((s) => s.elevationM)) - 10;
  const maxElev = Math.max(...splits.map((s) => s.elevationM)) + 10;
  const elevSpan = Math.max(maxElev - minElev, 1);

  const elevPoints = splits.map((s, idx) => {
    const x = splits.length > 1 ? (idx / (splits.length - 1)) * elevW : 0;
    const y = elevH - 14 - ((s.elevationM - minElev) / elevSpan) * (elevH - 26);
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, split: s };
  });

  const linePath = elevPoints.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath =
    elevPoints.length > 1
      ? `${linePath} L${elevW},${elevH} L0,${elevH} Z`
      : "";

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0B1120]">
      {/* Map Canvas */}
      <div className="relative h-[380px] w-full md:h-[440px]">
        <div ref={mapContainerRef} className="h-full w-full" />

        {/* Top-left Privacy Mask Status Pill */}
        {privacyZoneMasked && (
          <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-md border border-slate-700/80 bg-[#0F172A]/90 px-2.5 py-1.5 backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
            <span className="font-mono-tech text-[11px] text-slate-200">
              500M HOME/OFFICE PRIVACY MASK ACTIVE
            </span>
          </div>
        )}

        {/* Top-right Actions (Single-line, crisp) */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-700/90 bg-[#0F172A]/90 px-2.5 text-xs font-medium text-slate-200 backdrop-blur-sm transition hover:border-slate-500 hover:text-white"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#10B981]" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>{copied ? "Copied" : "Copy Link"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!sentKudos) {
                setSentKudos(true);
                setKudos((k) => k + 1);
              }
            }}
            className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md border px-3 text-xs font-semibold backdrop-blur-sm transition ${
              sentKudos
                ? "border-[#E11D48] bg-[#E11D48] text-white"
                : "border-slate-700/90 bg-[#0F172A]/90 text-slate-100 hover:border-[#10B981]"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${sentKudos ? "fill-white" : ""}`} />
            <span className="tabular-nums">{kudos}</span>
          </button>
        </div>

        {/* Bottom-right Map Controls */}
        <div className="absolute bottom-3 right-3 flex flex-col overflow-hidden rounded-md border border-slate-700/90 bg-[#0F172A]/90 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn({ duration: 200 })}
            className="flex h-8 w-8 items-center justify-center border-b border-slate-800 text-slate-300 hover:bg-[#1E293B] hover:text-white"
            aria-label="Zoom in"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut({ duration: 200 })}
            className="flex h-8 w-8 items-center justify-center border-b border-slate-800 text-slate-300 hover:bg-[#1E293B] hover:text-white"
            aria-label="Zoom out"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={fitRoute}
            className="flex h-8 w-8 items-center justify-center text-slate-300 hover:bg-[#1E293B] hover:text-white"
            aria-label="Recenter route"
          >
            <Crosshair className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Bottom-left Map Legend */}
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-3 rounded-md border border-slate-800 bg-[#0F172A]/85 px-2.5 py-1 text-[11px] text-slate-400 backdrop-blur-sm">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#06B6D4]" />
            Start (Trimmed)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            Finish
          </span>
        </div>
      </div>

      {/* Integrated Elevation Profile Strip */}
      <div className="border-t border-slate-800 bg-[#0F172A] px-4 py-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-mono-tech uppercase tracking-wider text-slate-400">
            Elevation Profile (m ASL)
          </span>
          <span className="font-mono-tech text-slate-300">
            {hoveredKm != null
              ? `KM ${hoveredKm} • ${splits.find((s) => s.km === hoveredKm)?.elevationM ?? 0} m`
              : `${minElev + 10} m – ${maxElev - 10} m`}
          </span>
        </div>
        <svg viewBox={`0 0 ${elevW} ${elevH}`} className="h-20 w-full">
          <defs>
            <linearGradient id="atechElevGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          {areaPath && <path d={areaPath} fill="url(#atechElevGrad)" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}
          {elevPoints.map((pt) => (
            <circle
              key={pt.split.km}
              cx={pt.x}
              cy={pt.y}
              r={hoveredKm === pt.split.km ? 4.5 : 2.5}
              fill={hoveredKm === pt.split.km ? "#F8FAFC" : "#F59E0B"}
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredKm(pt.split.km)}
              onMouseLeave={() => setHoveredKm(null)}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
