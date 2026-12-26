"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Platform" },
  { href: "/run/baguio-21k", label: "Public Run" },
  { href: "/live/demo-token", label: "Live Race Room" },
  { href: "/privacy", label: "RA 10173 Privacy" }
];

export function SiteHeader(): React.JSX.Element {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#0F172A]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#10B981] text-[#0F172A]">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M2 13L7.2 3H9.3L14 13H11.6L10.5 10.6H5.5L4.4 13H2ZM6.4 8.6H9.6L8 5.2L6.4 8.6Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span className="font-display text-sm font-bold tracking-tight text-white">
            ATECH<span className="text-slate-400 font-medium"> FITNESS</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-[#1E293B] text-white"
                    : "text-slate-400 hover:bg-[#1E293B]/60 hover:text-slate-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <span className="font-mono-tech hidden items-center gap-1.5 text-[11px] text-slate-400 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            ZERO LOGIN WEB
          </span>
          <Link
            href="/run/baguio-21k"
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-slate-100 transition hover:border-[#10B981] hover:text-white"
          >
            <span>21K Sample</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#10B981]" />
          </Link>
        </div>
      </div>
    </header>
  );
}
