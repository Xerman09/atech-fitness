import React from "react";

export interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * ATECH Fitness Marathon Stride icon-only brand mark (Option 4).
 */
export function BrandMark({ size = 28, className }: BrandMarkProps): React.JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      aria-label="ATECH Fitness"
      className={className}
    >
      <rect width="512" height="512" rx="116" fill="#0F172A" />
      <circle cx="324" cy="130" r="29" fill="#FFFFFF" />
      <path
        d="M124 226 C164 174, 224 162, 276 184 C314 198, 348 190, 386 164 C366 208, 326 228, 280 222 L248 278 L208 268 L234 212 C198 202, 162 212, 124 226 Z"
        fill="#FFFFFF"
      />
      <path
        d="M198 286 L234 298 C208 342, 168 370, 114 384 C154 352, 180 324, 198 286 Z"
        fill="#FFFFFF"
      />
      <path
        d="M258 270 L334 278 C348 280, 354 294, 346 308 L282 396 L298 312 L242 304 Z"
        fill="#10B981"
      />
    </svg>
  );
}
