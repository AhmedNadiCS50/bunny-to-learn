"use client";

import React from "react";

export function PixelBunnyLogo({
  size = 48,
  animate = true,
  className = "",
}: {
  size?: number;
  animate?: boolean;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${animate ? "animate-bunny-hop" : ""} ${className}`}
      style={{ imageRendering: "pixelated" }}
      aria-label="Bunny To Learn Logo"
    >
      {/* Left Ear */}
      <rect x="3" y="1" width="2" height="5" fill="#111111" />
      <rect x="4" y="2" width="1" height="3" fill="#FFD600" />
      <rect x="5" y="1" width="1" height="5" fill="#111111" />

      {/* Right Ear */}
      <rect x="10" y="1" width="2" height="5" fill="#111111" />
      <rect x="11" y="2" width="1" height="3" fill="#FFD600" />
      <rect x="12" y="1" width="1" height="5" fill="#111111" />

      {/* Head Outline */}
      <rect x="3" y="6" width="10" height="8" fill="#111111" />
      <rect x="2" y="7" width="12" height="6" fill="#111111" />

      {/* White Bunny Face */}
      <rect x="3" y="7" width="10" height="6" fill="#FFFFFF" />
      <rect x="4" y="6" width="8" height="1" fill="#FFFFFF" />

      {/* Eyes */}
      <rect x="5" y="9" width="1" height="2" fill="#111111" />
      <rect x="10" y="9" width="1" height="2" fill="#111111" />

      {/* Crimson Cheeks & Nose */}
      <rect x="4" y="11" width="1" height="1" fill="#DC143C" />
      <rect x="11" y="11" width="1" height="1" fill="#DC143C" />
      <rect x="7" y="10" width="2" height="1" fill="#DC143C" />

      {/* Yellow Pixel Scarf / Collar */}
      <rect x="4" y="13" width="8" height="2" fill="#FFD600" />
      <rect x="3" y="14" width="10" height="1" fill="#111111" />
    </svg>
  );
}
