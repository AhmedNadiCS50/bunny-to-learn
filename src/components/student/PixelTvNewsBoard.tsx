"use client";

import React, { useEffect, useState } from "react";
import { AnnouncementItem } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { ChevronLeft, ChevronRight, Sparkles, Tv } from "lucide-react";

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
    <div className="relative pt-2 pb-4 flex flex-col items-center">
      {/* Ceiling Bracket & Hanging Pixel Chains */}
      <div className="w-56 sm:w-72 h-2.5 bg-pixel-black border-2 border-pixel-black flex items-center justify-between px-4">
        <span className="w-2 h-2 bg-pixel-yellow inline-block" />
        <span className="w-2 h-2 bg-pixel-crimson inline-block" />
        <span className="w-2 h-2 bg-pixel-yellow inline-block" />
      </div>
      <div className="w-44 sm:w-56 flex justify-between px-3">
        <div className="flex flex-col items-center gap-0.5">
          <span className="w-2 h-2.5 border-2 border-pixel-black bg-pixel-yellow" />
          <span className="w-1.5 h-2.5 bg-pixel-black" />
          <span className="w-2 h-2.5 border-2 border-pixel-black bg-pixel-yellow" />
        </div>
        {/* Pixel Bunny Antennas between the chains */}
        <div className="flex items-end gap-4 -mb-1">
          <div className="w-1.5 h-6 bg-pixel-black -rotate-20 origin-bottom border-t-4 border-pixel-crimson" />
          <div className="w-1.5 h-6 bg-pixel-black rotate-20 origin-bottom border-t-4 border-pixel-yellow" />
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <span className="w-2 h-2.5 border-2 border-pixel-black bg-pixel-yellow" />
          <span className="w-1.5 h-2.5 bg-pixel-black" />
          <span className="w-2 h-2.5 border-2 border-pixel-black bg-pixel-yellow" />
        </div>
      </div>

      {/* Tilted Retro Pixel TV Chassis */}
      <div className="w-full max-w-4xl -rotate-1 hover:rotate-0 transition-transform duration-300 bg-pixel-black border-4 border-pixel-black shadow-[8px_8px_0px_#DC143C] p-3 sm:p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
          {/* Main CRT Screen (10 cols on desktop) */}
          <div className="md:col-span-10 bg-pixel-paper border-4 border-pixel-yellow relative overflow-hidden flex flex-col justify-between">
            {/* Subtle CRT Scanline Overlay */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, #111 0px, #111 1px, transparent 1px, transparent 4px)",
              }}
            />

            {/* Screen Top Status Bar */}
            <div className="relative z-10 bg-pixel-black/95 text-pixel-white px-3 py-1.5 flex items-center justify-between text-[11px] font-bold border-b-2 border-pixel-yellow">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-pixel-crimson border border-pixel-white animate-pixel-pulse inline-block" />
                <span className="font-pixel text-pixel-yellow flex items-center gap-1.5">
                  <Tv className="w-3.5 h-3.5 text-pixel-crimson" />
                  <span>
                    {lang === "ar" ? "قناة أخبار المنصة" : "BUNNY NEWS TV"}
                  </span>
                </span>
              </div>
              <span className="bg-pixel-yellow text-pixel-black font-pixel px-2 py-0.5 text-[10px]">
                CH {String(safeIndex + 1).padStart(2, "0")}
              </span>
            </div>

            {/* Screen Body */}
            <div className="relative z-10 p-3 sm:p-4">
              {!current ? (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
                  <div className="space-y-1.5 text-center sm:text-start">
                    <span className="inline-flex items-center gap-1 bg-pixel-crimson text-pixel-white text-[10px] font-black px-2 py-0.5">
                      <Sparkles className="w-3 h-3" />
                      <span>{lang === "ar" ? "البث المباشر" : "ON AIR"}</span>
                    </span>
                    <h3 className="text-base sm:text-xl font-black text-pixel-black">
                      {lang === "ar"
                        ? "أهلاً بيك في قناة أخبار Bunny To Learn!"
                        : "Welcome to Bunny To Learn News TV!"}
                    </h3>
                    <p className="text-xs sm:text-sm font-bold text-gray-700">
                      {lang === "ar"
                        ? "هنا هتظهرلك أحدث الأخبار والإعلانات والمواعيد المهمة من الإدارة."
                        : "Stay tuned here for the latest announcements and updates."}
                    </p>
                  </div>
                  <div className="font-pixel text-xl text-pixel-crimson bg-pixel-yellow border-3 border-pixel-black px-4 py-2.5 shadow-[3px_3px_0px_#111]">
                    ★ LIVE ★
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {current.imageUrl && (
                    <div className="relative shrink-0 bg-pixel-black border-3 border-pixel-black shadow-[4px_4px_0px_#FFD600] p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={current.imageUrl}
                        alt={lang === "ar" ? current.titleAr : current.titleEn}
                        className="w-full sm:w-52 h-36 sm:h-32 object-cover object-top"
                      />
                      <span className="absolute top-2 left-2 bg-pixel-crimson text-pixel-white font-pixel text-[9px] px-1.5 py-0.5 border border-pixel-white">
                        NEW
                      </span>
                    </div>
                  )}
                  <div className="flex-1 space-y-2 text-center sm:text-start">
                    <div className="inline-flex items-center gap-1.5 bg-pixel-crimson text-pixel-white text-[10px] font-black px-2.5 py-0.5 border border-pixel-black">
                      <Sparkles className="w-3 h-3 text-pixel-yellow" />
                      <span>
                        {lang === "ar" ? "خبر عاجل" : "BREAKING NEWS"}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-xl font-black text-pixel-black leading-snug">
                      {lang === "ar" ? current.titleAr : current.titleEn}
                    </h3>
                    {(current.textAr || current.textEn) && (
                      <p className="text-xs sm:text-sm font-bold text-gray-800 leading-relaxed">
                        {lang === "ar" ? current.textAr : current.textEn}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Breaking Ticker */}
            <div className="relative z-10 bg-pixel-crimson text-pixel-white px-3 py-1 text-[10px] font-black flex items-center justify-between border-t-2 border-pixel-black">
              <span>
                ★ {lang === "ar" ? "تحديثات Bunny To Learn المباشرة" : "Bunny To Learn Live Broadcast"}
              </span>
              {active.length > 1 && (
                <span>
                  {safeIndex + 1} / {active.length}
                </span>
              )}
            </div>
          </div>

          {/* TV Side Control Panel (Dials + Speaker Grille) */}
          <div className="md:col-span-2 bg-zinc-900 border-2 border-pixel-yellow/60 p-2.5 flex md:flex-col items-center justify-between gap-2">
            {/* Rotary Pixel Knobs */}
            <div className="flex md:flex-col items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-pixel-yellow border-2 border-pixel-white flex items-center justify-center">
                <div className="w-1 h-3 bg-pixel-black rotate-45" />
              </div>
              <div className="w-7 h-7 rounded-full bg-pixel-crimson border-2 border-pixel-white flex items-center justify-center">
                <div className="w-1 h-3 bg-pixel-white -rotate-45" />
              </div>
            </div>

            {/* Channel Switch Buttons */}
            {active.length > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setIndex((prev) => (prev - 1 + active.length) % active.length)
                  }
                  className="bg-pixel-yellow text-pixel-black p-1 border border-pixel-white hover:bg-pixel-crimson hover:text-pixel-white"
                  aria-label="Previous Channel"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIndex((prev) => (prev + 1) % active.length)}
                  className="bg-pixel-yellow text-pixel-black p-1 border border-pixel-white hover:bg-pixel-crimson hover:text-pixel-white"
                  aria-label="Next Channel"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Pixel Speaker Vents */}
            <div className="hidden md:flex flex-col gap-1 w-full px-1">
              <div className="h-1 bg-pixel-yellow/70 w-full" />
              <div className="h-1 bg-pixel-yellow/70 w-full" />
              <div className="h-1 bg-pixel-yellow/70 w-full" />
              <div className="h-1 bg-pixel-yellow/70 w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
