"use client";

import React, { useEffect, useState } from "react";
import { PixelBunnyLogo } from "./PixelBunnyLogo";
import { useLanguage } from "@/context/LanguageContext";
import {
  BunnyMood,
  getAbsenceDays,
  getBunnyMoodFromDays,
  getBunnyMoodMessage,
} from "@/lib/bunnyMood";

const CHEER_AR = ["يلا نتعلم! 🥕", "أنت بطل! ★", "افتح المرحلة الجاية! ⚡"];
const CHEER_EN = ["Let's learn! 🥕", "You got this! ★", "Level Up! ⚡"];

function PixelCarrot() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 12 12"
      fill="none"
      style={{ imageRendering: "pixelated" }}
      aria-hidden="true"
    >
      <rect x="7" y="1" width="2" height="2" fill="#16A34A" />
      <rect x="9" y="2" width="2" height="2" fill="#16A34A" />
      <rect x="5" y="3" width="4" height="3" fill="#FF7A00" />
      <rect x="3" y="5" width="4" height="3" fill="#FF7A00" />
      <rect x="2" y="7" width="3" height="3" fill="#DC143C" />
      <rect x="1" y="9" width="2" height="2" fill="#111111" />
    </svg>
  );
}

export function PeekingBunnies() {
  const { lang } = useLanguage();
  const [cheerIdx, setCheerIdx] = useState<number | null>(null);
  const [mood, setMood] = useState<BunnyMood>("happy");

  useEffect(() => {
    const prevVisit = Number(localStorage.getItem("bunny_last_visit") || 0);
    const computed = getBunnyMoodFromDays(getAbsenceDays(prevVisit));
    const id = setTimeout(() => setMood(computed), 0);
    return () => clearTimeout(id);
  }, []);

  const cheers = lang === "ar" ? CHEER_AR : CHEER_EN;

  const handleTap = () => {
    setCheerIdx((prev) => (prev === null ? 0 : (prev + 1) % cheers.length));
  };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      {/* Bottom-Left Interactive Peeking Bunny + Carrot */}
      <div className="hidden md:flex items-end gap-1 absolute -bottom-2 left-4 pointer-events-auto">
        <button
          type="button"
          onClick={handleTap}
          title={lang === "ar" ? "اضغط عليا!" : "Click me!"}
          className="relative group cursor-pointer focus:outline-none"
        >
          {(cheerIdx !== null || mood !== "happy") && (
            <span className="absolute -top-9 left-0 whitespace-nowrap bg-pixel-black text-pixel-yellow border-2 border-pixel-yellow px-2.5 py-1 text-[11px] font-black shadow-[3px_3px_0px_#DC143C]">
              {cheerIdx !== null ? cheers[cheerIdx] : getBunnyMoodMessage(mood, lang)}
            </span>
          )}
          <PixelBunnyLogo
            size={58}
            animate
            mood={mood}
            className="group-hover:scale-110 transition-transform"
          />
        </button>
        <div className="mb-3 -rotate-12">
          <PixelCarrot />
        </div>
      </div>

      {/* Bottom-Right Peeking Bunny */}
      <div className="hidden md:block absolute -bottom-3 right-5 -rotate-12">
        <PixelBunnyLogo size={50} animate mood={mood} />
      </div>

      {/* Left-Edge Sideways Peeking Bunny (Desktop XL+) */}
      <div className="hidden xl:block absolute top-1/2 -left-4 rotate-90">
        <PixelBunnyLogo size={54} animate={false} mood={mood} />
      </div>

      {/* Right-Edge Sideways Peeking Bunny (Desktop XL+) */}
      <div className="hidden xl:block absolute top-1/3 -right-4 -rotate-90">
        <PixelBunnyLogo size={54} animate={false} mood={mood} />
      </div>
    </div>
  );
}
