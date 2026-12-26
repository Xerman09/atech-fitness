import type { Metadata } from "next";
import React from "react";
import "./globals.css";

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
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0F172A] text-slate-100 antialiased">{children}</body>
    </html>
  );
}
