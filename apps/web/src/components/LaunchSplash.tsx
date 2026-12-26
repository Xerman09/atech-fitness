"use client";

import React, { useEffect, useState } from "react";

/**
 * Animated Marathon Stride launch splash for the ATECH Fitness web portal.
 * Runs hardware-accelerated SVG stride keyframes and dissolves cleanly on load.
 */
export function LaunchSplash(): React.JSX.Element | null {
  const [phase, setPhase] = useState<"active" | "exiting" | "done">("active");

  useEffect(() => {
    const exitTimer = window.setTimeout(() => setPhase("exiting"), 1450);
    const doneTimer = window.setTimeout(() => setPhase("done"), 1800);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      role="status"
      aria-label="Loading ATECH Fitness"
      onClick={() => setPhase("exiting")}
      className={`atech-splash fixed inset-0 z-50 flex flex-col items-center justify-center transition-all duration-300 ease-out ${
        phase === "exiting" ? "pointer-events-none scale-105 opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center">
        {/* Animated Marathon Stride Runner SVG */}
        <svg
          width="108"
          height="108"
          viewBox="0 0 512 512"
          fill="none"
          className="overflow-visible"
          aria-hidden="true"
        >
          {/* Upper body + head with athletic stride bob & lean */}
          <g className="atech-stride-body">
            <circle cx="324" cy="130" r="29" className="atech-runner-ink" />
            <path
              d="M124 226 C164 174, 224 162, 276 184 C314 198, 348 190, 386 164 C366 208, 326 228, 280 222 L248 278 L208 268 L234 212 C198 202, 162 212, 124 226 Z"
              className="atech-runner-ink"
            />
          </g>

          {/* Trailing push-off leg pivoting cleanly from hip */}
          <g className="atech-stride-rear">
            <path
              d="M198 286 L234 298 C208 342, 168 370, 114 384 C154 352, 180 324, 198 286 Z"
              className="atech-runner-ink"
            />
          </g>

          {/* Emerald forward high-drive knee pivoting in counter-phase */}
          <g className="atech-stride-front">
            <path
              d="M258 270 L334 278 C348 280, 354 294, 346 308 L282 396 L298 312 L242 304 Z"
              fill="#10B981"
            />
          </g>
        </svg>

        {/* Ground contact shadow pulsing in sync with stride */}
        <div className="atech-stride-shadow -mt-1.5 h-1.5 w-14 rounded-full" />

        {/* Gliding track pace marks */}
        <div className="relative mt-2.5 h-3 w-32 overflow-hidden">
          <span className="atech-track-line-a absolute top-0.5 h-0.5 w-8 rounded-full bg-[#10B981]/80" />
          <span className="atech-track-line-b absolute top-2 h-0.5 w-5 rounded-full bg-slate-400/40" />
        </div>

        {/* Hairline progress sweep */}
        <div className="mt-7 h-0.5 w-24 overflow-hidden rounded-full bg-slate-500/20">
          <div className="atech-splash-progress h-full rounded-full bg-[#10B981]" />
        </div>
      </div>
    </div>
  );
}
