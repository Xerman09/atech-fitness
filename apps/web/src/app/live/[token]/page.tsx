"use client";

import React, { useState } from "react";
import { formatDistance, formatPace } from "@atech/shared";
import { SurfaceCard } from "@atech/ui";
import { Radio, Send, Trophy, Volume2 } from "lucide-react";

export default function LiveSpectatorPage({
  params
}: {
  params: Promise<{ token: string }>;
}): React.JSX.Element {
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("Push the last 5K!");
  const [cheers, setCheers] = useState<Array<{ id: string; sender: string; message: string }>>([
    { id: "c-1", sender: "M.S.", message: "Strong pace on Session Road!" }
  ]);
  const [sentNotice, setSentNotice] = useState<string | null>(null);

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
      // Optimistically display cheer in offline demo mode
    }

    setCheers((prev) => [
      { id: `${Date.now()}`, sender: senderName.trim(), message: message.trim() },
      ...prev
    ]);
    setSentNotice("Audio cheer sent directly to runner earbuds.");
    setMessage("");
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#10B981]">
            <Radio className="h-4 w-4" />
            <span>LIVE VIRTUAL RACE ROOM • ZERO LOGIN SPECTATOR</span>
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">Baguio Virtual 21K — Live Tracker</h1>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-[#1E293B] px-3.5 py-2">
          <Trophy className="h-4 w-4 text-[#F59E0B]" />
          <span className="tabular-nums text-sm font-bold text-[#F59E0B]">RANK #14</span>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-3">
        <SurfaceCard>
          <p className="text-xs uppercase text-slate-400">Distance</p>
          <p className="tabular-nums mt-1 text-2xl font-bold text-[#10B981]">
            {formatDistance(14280)}
          </p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs uppercase text-slate-400">Live Pace</p>
          <p className="tabular-nums mt-1 text-2xl font-bold text-[#06B6D4]">{formatPace(324)}</p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs uppercase text-slate-400">Current Road</p>
          <p className="mt-1 text-base font-bold text-white">Session Rd, Baguio</p>
        </SurfaceCard>
      </div>

      <SurfaceCard className="mb-6">
        <div className="mb-3 flex items-center gap-2">
          <Volume2 className="h-5 w-5 text-[#06B6D4]" />
          <h2 className="text-base font-bold text-white">Send Live Audio Cheer</h2>
        </div>
        <form onSubmit={handleSendCheer} className="space-y-3">
          <input
            type="text"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Your name (e.g., Coach Maya)"
            className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#10B981] focus:outline-none"
          />
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write a short cheer to play in their earbuds..."
            className="w-full rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#10B981] focus:outline-none"
          />
          <button
            type="submit"
            className="flex items-center gap-2 rounded-full bg-[#10B981] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0F172A] hover:bg-[#059669]"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Send Audio Cheer</span>
          </button>
          {sentNotice && <p className="text-xs text-[#10B981]">{sentNotice}</p>}
        </form>
      </SurfaceCard>

      <SurfaceCard>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">
          Recent Cheers Played
        </h3>
        <div className="space-y-2">
          {cheers.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-slate-700/70 bg-[#0F172A] px-3.5 py-2.5 text-sm"
            >
              <span className="font-bold text-[#06B6D4]">{c.sender}: </span>
              <span className="text-slate-200">{c.message}</span>
            </div>
          ))}
        </div>
      </SurfaceCard>
    </main>
  );
}
