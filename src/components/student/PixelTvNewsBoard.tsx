"use client";

import React, { useEffect, useState } from "react";
import { AnnouncementItem } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { ChevronLeft, ChevronRight, Sparkles, Tv, Zap } from "lucide-react";

const SMPTE_BARS = [
  "#FFFFFF",
  "#FFD600",
  "#00E5FF",
  "#00E676",
  "#FF00E5",
  "#DC143C",
  "#1E40AF",
];

export function PixelTvNewsBoard({
  announcements,
}: {
  announcements: AnnouncementItem[];
}) {
  const { lang } = useLanguage();
  const active = [...announcements]
    .filter((a) => a.isActive)
    .sort((a, b) => b.createdAt - a.createdAt);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (active.length <= 1) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % active.length);
    }, 6500);
    return () => clearInterval(id);
  }, [active.length]);

  const safeIndex = active.length > 0 ? index % active.length : 0;
  const current = active[safeIndex];

  return (
    <div dir="ltr" className="relative pt-4 flex justify-start">
      <div className="relative w-full max-w-2xl -mb-3 sm:-mb-4 z-10">
        {/* Flying Pixel Debris, Sparks & Broken Parts */}
        <div className="pointer-events-none absolute -top-3 left-6 flex items-end gap-1 z-20">
          {/* Bent / Broken Antenna */}
          <div className="w-1.5 h-8 bg-pixel-black -rotate-45 origin-bottom border-t-4 border-pixel-crimson" />
          <div className="w-1.5 h-5 bg-pixel-black rotate-65 origin-bottom border-t-4 border-pixel-yellow" />
        </div>

        {/* Flying Pixel Shards & Sparks */}
        <span className="pointer-events-none absolute -top-2 right-12 w-2.5 h-2.5 bg-pixel-yellow border border-pixel-black rotate-12 animate-bounce z-20" />
        <span className="pointer-events-none absolute -top-4 right-24 w-2 h-2 bg-pixel-crimson border border-pixel-black -rotate-12 animate-pulse z-20" />
        <span className="pointer-events-none absolute top-4 -right-3 w-3 h-3 bg-pixel-black border border-pixel-yellow rotate-45 animate-ping z-20" />
        <Zap className="pointer-events-none absolute -bottom-1 -left-3 w-5 h-5 text-pixel-crimson fill-pixel-yellow -rotate-12 z-20 animate-pulse" />
        <span className="pointer-events-none absolute -bottom-2 left-10 w-3 h-1.5 bg-pixel-black rotate-12 z-20" />
        <span className="pointer-events-none absolute -bottom-1 right-8 w-2.5 h-2.5 bg-pixel-crimson border border-pixel-black rotate-45 z-20" />

        {/* Crashed / Tilted Retro Pixel TV resting on the yellow bar */}
        <div className="-rotate-2 sm:-rotate-3 hover:rotate-0 transition-transform duration-300 bg-pixel-black border-4 border-pixel-black shadow-[6px_6px_0px_#DC143C] p-2.5 sm:p-3.5 relative">
          {/* Pixel Crack SVG on Top-Right Corner */}
          <svg
            viewBox="0 0 60 60"
            className="pointer-events-none absolute top-0 right-0 w-14 h-14 z-30 opacity-90"
            fill="none"
          >
            <path
              d="M60 0 L42 14 L48 22 L28 32 L34 40 L16 52"
              stroke="#111111"
              strokeWidth="3"
            />
            <path
              d="M42 14 L30 8 M48 22 L56 30"
              stroke="#FFD600"
              strokeWidth="2"
            />
          </svg>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-stretch">
            {/* CRT Screen */}
            <div className="sm:col-span-10 bg-pixel-paper border-4 border-pixel-yellow relative overflow-hidden flex flex-col justify-between">
              {/* Top Mini SMPTE Color Bars Strip + Status */}
              <div className="grid grid-cols-7 h-2 w-full border-b-2 border-pixel-black">
                {SMPTE_BARS.map((color) => (
                  <div key={color} style={{ backgroundColor: color }} />
                ))}
              </div>

              <div className="bg-pixel-black text-pixel-white px-3 py-1 flex items-center justify-between text-[10px] font-bold">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-pixel-crimson animate-pixel-pulse inline-block" />
                  <Tv className="w-3.5 h-3.5 text-pixel-yellow" />
                  <span className="font-pixel text-pixel-yellow">
                    {lang === "ar" ? "BUNNY TV • إشارة متقطعة" : "BUNNY TV • CRASHED"}
                  </span>
                </div>
                <span className="bg-pixel-crimson text-pixel-white font-pixel px-1.5 py-0.5 text-[9px]">
                  CH {String(safeIndex + 1).padStart(2, "0")}
                </span>
              </div>

              {/* Screen Body */}
              {!current ? (
                /* Classic No-Signal Color Bars Screen */
                <div className="relative min-h-[120px] flex flex-col items-center justify-center p-4 text-center">
                  <div className="absolute inset-0 grid grid-cols-7 opacity-85">
                    {SMPTE_BARS.map((color) => (
                      <div key={color} style={{ backgroundColor: color }} />
                    ))}
                  </div>
                  <div className="relative z-10 bg-pixel-black text-pixel-yellow border-3 border-pixel-white px-4 py-2 shadow-[4px_4px_0px_#DC143C]">
                    <p className="font-pixel text-sm sm:text-base font-black">
                      NO SIGNAL • لا توجد أخبار
                    </p>
                    <p className="text-[11px] text-pixel-white font-bold mt-0.5">
                      {lang === "ar"
                        ? "التلفزيون وقع! بانتظار أول إعلان من الأدمن"
                        : "TV crashed! Waiting for admin broadcast"}
                    </p>
                  </div>
                </div>
              ) : (
                <div
                  dir={lang === "ar" ? "rtl" : "ltr"}
                  className="relative z-10 p-3 flex flex-col sm:flex-row items-center gap-3"
                >
                  {current.imageUrl && (
                    <div className="relative shrink-0 bg-pixel-black border-2 border-pixel-black shadow-[3px_3px_0px_#FFD600] p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={current.imageUrl}
                        alt={lang === "ar" ? current.titleAr : current.titleEn}
                        className="w-full sm:w-36 h-28 sm:h-24 object-cover object-top"
                      />
                    </div>
                  )}
                  <div className="flex-1 space-y-1 text-center sm:text-start">
                    <span className="inline-flex items-center gap-1 bg-pixel-crimson text-pixel-white text-[10px] font-black px-2 py-0.5">
                      <Sparkles className="w-3 h-3 text-pixel-yellow" />
                      <span>{lang === "ar" ? "خبر عاجل" : "BREAKING"}</span>
                    </span>
                    <h3 className="text-sm sm:text-base font-black text-pixel-black leading-snug">
                      {lang === "ar" ? current.titleAr : current.titleEn}
                    </h3>
                    {(current.textAr || current.textEn) && (
                      <p className="text-xs font-bold text-gray-800 line-clamp-2">
                        {lang === "ar" ? current.textAr : current.textEn}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Side Control Panel */}
            <div className="sm:col-span-2 bg-zinc-900 border-2 border-pixel-yellow/60 p-2 flex sm:flex-col items-center justify-between gap-2">
              <div className="flex sm:flex-col items-center gap-1.5">
                <div className="w-6 h-6 rounded-full bg-pixel-yellow border-2 border-pixel-white flex items-center justify-center">
                  <div className="w-1 h-2.5 bg-pixel-black rotate-45" />
                </div>
                <div className="w-6 h-6 rounded-full bg-pixel-crimson border-2 border-pixel-white flex items-center justify-center">
                  <div className="w-1 h-2.5 bg-pixel-white -rotate-12" />
                </div>
              </div>

              {active.length > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setIndex(
                        (prev) => (prev - 1 + active.length) % active.length
                      )
                    }
                    className="bg-pixel-yellow text-pixel-black p-1 border border-pixel-white hover:bg-pixel-crimson hover:text-pixel-white"
                    aria-label="Previous"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIndex((prev) => (prev + 1) % active.length)}
                    className="bg-pixel-yellow text-pixel-black p-1 border border-pixel-white hover:bg-pixel-crimson hover:text-pixel-white"
                    aria-label="Next"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="hidden sm:flex flex-col gap-1 w-full">
                <div className="h-1 bg-pixel-yellow/70 w-full" />
                <div className="h-1 bg-pixel-crimson/70 w-full" />
                <div className="h-1 bg-pixel-yellow/70 w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
