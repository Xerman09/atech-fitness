"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

const NAV_ITEMS = [
  { href: "/", label: "Platform" },
  { href: "/run/baguio-21k", label: "Public Run" },
  { href: "/live/demo-token", label: "Live Race Room" },
  { href: "/privacy", label: "RA 10173 Privacy" }
];

export function SiteHeader(): React.JSX.Element {
  const pathname = usePathname();
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("atech_web_theme");
    if (saved === "light") {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light");
      setIsLight(true);
    }
  }, []);

  const toggleTheme = () => {
    const nextLight = !isLight;
    setIsLight(nextLight);
    document.documentElement.classList.toggle("light", nextLight);
    document.documentElement.classList.toggle("dark", !nextLight);
    window.localStorage.setItem("atech_web_theme", nextLight ? "light" : "dark");
    window.dispatchEvent(new CustomEvent("atech-theme-change", { detail: { isLight: nextLight } }));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#0F172A]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="ATECH Fitness Home">
          <BrandMark size={30} className="rounded-lg ring-1 ring-slate-700/70" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href.split("/").slice(0, 2).join("/"));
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

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-700 bg-[#1E293B] text-slate-200 transition hover:border-[#10B981]"
            aria-label={isLight ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-[#F59E0B]" />}
          </button>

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
