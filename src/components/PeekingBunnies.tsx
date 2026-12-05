"use client";

import React from "react";
import { PixelBunnyLogo } from "./PixelBunnyLogo";

export function PeekingBunnies() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      {/* Bottom-Left Peeking Bunny */}
      <div className="hidden md:block absolute -bottom-3 left-4 transition-transform duration-300">
        <PixelBunnyLogo size={58} animate />
      </div>

      {/* Bottom-Right Peeking Bunny */}
      <div className="hidden md:block absolute -bottom-3 right-5 -rotate-12">
        <PixelBunnyLogo size={52} animate />
      </div>

      {/* Left-Edge Sideways Peeking Bunny (Desktop XL+) */}
      <div className="hidden xl:block absolute top-1/2 -left-4 rotate-90">
        <PixelBunnyLogo size={54} animate={false} />
      </div>

      {/* Right-Edge Sideways Peeking Bunny (Desktop XL+) */}
      <div className="hidden xl:block absolute top-1/3 -right-4 -rotate-90">
        <PixelBunnyLogo size={54} animate={false} />
      </div>
    </div>
  );
}
