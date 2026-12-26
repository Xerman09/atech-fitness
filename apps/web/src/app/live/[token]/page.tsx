"use client";

import React, { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import { formatDistance, formatPace } from "@atech/shared";
import { Radio, Send, Volume2 } from "lucide-react";

const DARK_STYLE_URL =
  process.env.NEXT_PUBLIC_MAPLIBRE_STYLE_URL ??
  "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

const LIVE_RUNNER_COORD: [number, number] = [120.5978, 16.4121];

export default function LiveSpectatorPage({
  params
}: {
  params: Promise<{ token: string }>;
}): React.JSX.Element {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("Push the last 5K!");
  const [cheers, setCheers] = useState<Array<{ id: string; sender: string; message: string; time: string }>>([
    { id: "c-1", sender: "Coach M.S.", message: "Strong cadence up Session Road!", time: "06:48" },
    { id: "c-2", sender: "Baguio Pacers", message: "18 seconds ahead of Ghost Pacer.", time: "06:42" }
  ]);
  const [sentNotice, setSentNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;
    const map = new maplibregl.Map({
      container: mapRef.current,
      style: DARK_STYLE_URL,
      center: LIVE_RUNNER_COORD,
      zoom: 15.2,
      attributionControl: false
    });

    map.on("load", () => {
      map.addSource("live-runner", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "Point", coordinates: LIVE_RUNNER_COORD }
        }
      });

      map.addLayer({
        id: "live-runner-pulse",
        type: "circle",
        source: "live-runner",
        paint: {
          "circle-radius": 20,
          "circle-color": "#10B981",
          "circle-opacity": 0.22
        }
      });

      map.addLayer({
        id: "live-runner-dot",
        type: "circle",
        source: "live-runner",
        paint: {
          "circle-radius": 7,
          "circle-color": "#10B981",
          "circle-stroke-color": "#F8FAFC",
          "circle-stroke-width": 2.5
        }
      });
    });

    return () => {
      map.remove();
    };
  }, []);

  const handleSendCheer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !message.trim()) return;
    const resolved = await params;
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

    try {
      await fetch(`${apiBase}/api/spectator/${encodeURIComponent(resolved.token)}/cheer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderName: senderName.trim(), message: message.trim() })
      });
    } catch {
      // Offline demo fallback
    }

    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
    setCheers((prev) => [
      { id: `${Date.now()}`, sender: senderName.trim(), message: message.trim(), time },
      ...prev
    ]);
    setSentNotice("Audio cheer queued directly to runner earbuds.");
    setMessage("");
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="font-mono-tech inline-flex items-center gap-2 text-xs text-[#10B981]">
            <Radio className="h-3.5 w-3.5" />
            <span>LIVE VIRTUAL RACE ROOM • CORRAL A • ZERO LOGIN</span>
          </div>
          <h1 className="font-display mt-2 text-2xl font-bold text-white md:text-3xl">
            Alex Reyes — Baguio Virtual 21K
          </h1>
        </div>

        <div className="font-mono-tech flex items-center gap-4 text-xs">
          <span className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 font-semibold text-[#F59E0B]">
            RANK #14
          </span>
          <span className="rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 font-semibold text-[#06B6D4]">
            GHOST: -0:18 AHEAD
          </span>
        </div>
      </div>

      {/* Hairline Telemetry Strip */}
      <div className="mb-6 grid grid-cols-2 divide-y divide-slate-800 overflow-hidden rounded-xl border border-slate-800 bg-[#1E293B]/40 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="px-4 py-3">
          <p className="font-mono-tech text-[10px] text-slate-400">DISTANCE</p>
          <p className="font-display tabular-nums mt-0.5 text-2xl font-bold text-[#10B981]">
            {formatDistance(14280)}
          </p>
        </div>
        <div className="px-4 py-3">
          <p className="font-mono-tech text-[10px] text-slate-400">LIVE PACE</p>
          <p className="font-display tabular-nums mt-0.5 text-2xl font-bold text-[#06B6D4]">
            {formatPace(324)}
          </p>
        </div>
        <div className="px-4 py-3">
          <p className="font-mono-tech text-[10px] text-slate-400">CURRENT ROAD</p>
          <p className="font-display mt-1 text-base font-bold text-white">Session Rd, Baguio</p>
        </div>
        <div className="px-4 py-3">
          <p className="font-mono-tech text-[10px] text-slate-400">GAP TO LEADER</p>
          <p className="font-display tabular-nums mt-0.5 text-2xl font-bold text-white">340 m</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Live MapLibre Map */}
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0B1120] lg:col-span-7">
          <div ref={mapRef} className="h-[340px] w-full lg:h-[400px]" />
        </div>

        {/* Audio Cheer Console */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#1E293B]/35 p-5 lg:col-span-5">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-[#06B6D4]" />
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Send Earbud Audio Cheer
              </h2>
            </div>

            <form onSubmit={handleSendCheer} className="space-y-3">
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Your name (e.g., Coach Maya)"
                className="w-full rounded-lg border border-slate-700 bg-[#0F172A] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#10B981] focus:outline-none"
              />
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Short message to read aloud in runner earbuds..."
                className="w-full rounded-lg border border-slate-700 bg-[#0F172A] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#10B981] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#10B981] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0F172A] transition hover:bg-[#059669]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Transmit Audio Cheer</span>
              </button>
              {sentNotice && <p className="font-mono-tech text-xs text-[#10B981]">{sentNotice}</p>}
            </form>
          </div>

          <div className="mt-6 border-t border-slate-800 pt-4">
            <p className="font-mono-tech mb-2.5 text-[10px] uppercase tracking-wider text-slate-400">
              Live Cheer Stream
            </p>
            <div className="space-y-2">
              {cheers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-baseline justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#0F172A] px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#06B6D4]">{c.sender}: </span>
                    <span className="text-slate-200">{c.message}</span>
                  </div>
                  <span className="font-mono-tech shrink-0 text-[10px] text-slate-500">{c.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
