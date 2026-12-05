"use client";

import React from "react";
import { BunnyMood } from "@/lib/bunnyMood";

export function PixelBunnyLogo({
  size = 48,
  animate = true,
  mood = "happy",
  className = "",
}: {
  size?: number;
  animate?: boolean;
  mood?: BunnyMood;
  className?: string;
}) {
  const faceFill = mood === "angry" ? "#FFE4E6" : "#FFFFFF";
  const eyeFill = mood === "angry" ? "#DC143C" : "#111111";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${animate ? "animate-bunny-hop" : ""} ${className}`}
      style={{ imageRendering: "pixelated" }}
      aria-label={`Bunny To Learn Logo (${mood})`}
    >
      {/* Left Ear */}
      <rect x="3" y="1" width="2" height="5" fill="#111111" />
      <rect
        x="4"
        y="2"
        width="1"
        height="3"
        fill={mood === "angry" ? "#DC143C" : "#FFD600"}
      />
      <rect x="5" y="1" width="1" height="5" fill="#111111" />

      {/* Right Ear */}
      <rect x="10" y="1" width="2" height="5" fill="#111111" />
      <rect
        x="11"
        y="2"
        width="1"
        height="3"
        fill={mood === "angry" ? "#DC143C" : "#FFD600"}
      />
      <rect x="12" y="1" width="1" height="5" fill="#111111" />

      {/* Head Outline */}
      <rect x="3" y="6" width="10" height="8" fill="#111111" />
      <rect x="2" y="7" width="12" height="6" fill="#111111" />

      {/* Bunny Face */}
      <rect x="3" y="7" width="10" height="6" fill={faceFill} />
      <rect x="4" y="6" width="8" height="1" fill={faceFill} />

      {/* Eyebrows for worried / annoyed / angry */}
      {mood === "worried" && (
        <>
          <rect x="4" y="8" width="2" height="1" fill="#111111" />
          <rect x="10" y="8" width="2" height="1" fill="#111111" />
        </>
      )}
      {(mood === "annoyed" || mood === "angry") && (
        <>
          <rect x="4" y="8" width="1" height="1" fill="#111111" />
          <rect x="5" y="9" width="1" height="1" fill="#111111" />
          <rect x="11" y="8" width="1" height="1" fill="#111111" />
          <rect x="10" y="9" width="1" height="1" fill="#111111" />
        </>
      )}

      {/* Eyes */}
      <rect
        x="5"
        y={mood === "annoyed" || mood === "angry" ? 10 : 9}
        width="1"
        height={mood === "annoyed" || mood === "angry" ? 1 : 2}
        fill={eyeFill}
      />
      <rect
        x="10"
        y={mood === "annoyed" || mood === "angry" ? 10 : 9}
        width="1"
        height={mood === "annoyed" || mood === "angry" ? 1 : 2}
        fill={eyeFill}
      />

      {/* Cheeks & Nose / Frown */}
      <rect x="4" y="11" width="1" height="1" fill="#DC143C" />
      <rect x="11" y="11" width="1" height="1" fill="#DC143C" />
      <rect x="7" y="10" width="2" height="1" fill="#DC143C" />
      {mood === "angry" && (
        <>
          <rect x="6" y="12" width="4" height="1" fill="#111111" />
          {/* Steam / Anger Pixel */}
          <rect x="13" y="5" width="2" height="2" fill="#DC143C" />
        </>
      )}

      {/* Yellow Pixel Scarf / Collar */}
      <rect x="4" y="13" width="8" height="2" fill="#FFD600" />
      <rect x="3" y="14" width="10" height="1" fill="#111111" />
    </svg>
  );
}
