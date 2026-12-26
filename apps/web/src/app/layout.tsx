import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { LaunchSplash } from "@/components/LaunchSplash";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap"
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap"
});

export const metadata: Metadata = {
  title: "ATECH Fitness — Interactive Runs & Virtual Marathons",
  description:
    "Mobile-first, online-first fitness tracking, stored road intelligence, and zero-login shareable run pages."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#0F172A] text-slate-100 antialiased">
        <LaunchSplash />
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-slate-800/80 py-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-500 md:px-6">
            <span className="font-mono-tech">ATECH FITNESS • ASIA/MANILA (UTC+8) • ZERO CORE PAYWALLS</span>
            <div className="flex items-center gap-5">
              <Link href="/privacy" className="hover:text-slate-300">
                Privacy (RA 10173)
              </Link>
              <Link href="/terms" className="hover:text-slate-300">
                Terms
              </Link>
              <Link href="/live/demo-token" className="hover:text-slate-300">
                Live Spectator
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
