import React from "react";

export interface SurfaceCardProps {
  children: React.ReactNode;
  className?: string;
}

export function SurfaceCard({ children, className = "" }: SurfaceCardProps): React.JSX.Element {
  return (
    <div
      className={`rounded-2xl border border-slate-700/60 bg-[#1E293B] p-4 text-slate-100 ${className}`}
    >
      {children}
    </div>
  );
}
