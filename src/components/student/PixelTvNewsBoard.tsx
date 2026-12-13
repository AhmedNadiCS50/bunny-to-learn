"use client";

import React, { useEffect, useState } from "react";
import { AnnouncementItem } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { ChevronLeft, ChevronRight, Sparkles, Tv } from "lucide-react";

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
    <div dir="ltr" className="w-full flex justify-center pb-2">
      {/* 3D Perspective Container */}
      <div
        className="w-full max-w-3xl"
        style={{ perspective: "1100px" }}
      >
        <div
          className="relative transition-transform duration-500 ease-out hover:[transform:rotateY(0deg)_rotateX(0deg)] [transform:rotateY(6deg)_rotateX(3deg)]"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* 3D Top Extruded Roof */}
          <div className="h-3 mx-2 bg-zinc-800 border-x-3 border-t-3 border-pixel-black [transform:skewX(-35deg)] origin-bottom" />

          {/* Main 3D TV Body + Right Extruded Side */}
          <div className="flex items-stretch">
            {/* Front Face */}
            <div className="flex-1 bg-pixel-black border-4 border-pixel-black p-3 sm:p-4 shadow-[0_10px_24px_rgba(17,17,17,0.28)] relative">
              {/* Top Sleek Antennas */}
              <div className="hidden sm:flex items-center gap-4 absolute -top-6 left-10 pointer-events-none">
                <div className="w-1 h-6 bg-pixel-black -rotate-25 origin-bottom border-t-4 border-pixel-yellow" />
                <div className="w-1 h-6 bg-pixel-black rotate-25 origin-bottom border-t-4 border-pixel-crimson" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
                {/* 3D Recessed CRT Screen */}
                <div className="sm:col-span-10 bg-pixel-paper border-4 border-zinc-800 shadow-[inset_0_3px_10px_rgba(0,0,0,0.22)] relative overflow-hidden flex flex-col justify-between">
                  {/* Thin SMPTE Color Bars Top Accent */}
                  <div className="grid grid-cols-7 h-1.5 w-full border-b border-pixel-black">
                    {SMPTE_BARS.map((color) => (
                      <div key={color} style={{ backgroundColor: color }} />
                    ))}
                  </div>

                  {/* Screen Header */}
                  <div className="bg-pixel-black text-pixel-white px-3 py-1.5 flex items-center justify-between text-[11px] font-bold">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-pixel-crimson rounded-full animate-pulse inline-block" />
                      <Tv className="w-3.5 h-3.5 text-pixel-yellow" />
                      <span className="font-pixel text-pixel-yellow tracking-wide">
                        {lang === "ar" ? "BUNNY NEWS TV" : "BUNNY NEWS TV"}
                      </span>
                    </div>
                    <span className="bg-pixel-crimson text-pixel-white font-pixel px-2 py-0.5 text-[10px]">
                      CH {String(safeIndex + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Screen Content */}
                  {!current ? (
                    <div className="relative min-h-[125px] flex items-center justify-center p-4 text-center">
                      <div className="absolute inset-0 grid grid-cols-7 opacity-80">
                        {SMPTE_BARS.map((color) => (
                          <div key={color} style={{ backgroundColor: color }} />
                        ))}
                      </div>
                      <div className="relative z-10 bg-pixel-black text-pixel-yellow border-3 border-pixel-white px-5 py-2.5 shadow-[4px_4px_0px_#DC143C]">
                        <p className="font-pixel text-sm sm:text-base font-black">
                          NO SIGNAL • لا توجد أخبار
                        </p>
                        <p className="text-[11px] text-pixel-white font-bold mt-0.5">
                          {lang === "ar"
                            ? "بانتظار أحدث الأخبار والإعلانات من الإدارة"
                            : "Waiting for latest news from Admin"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div
                      dir={lang === "ar" ? "rtl" : "ltr"}
                      className="p-3 sm:p-4 flex flex-col sm:flex-row items-center gap-4"
                    >
                      {current.imageUrl && (
                        <div className="shrink-0 bg-pixel-black border-2 border-pixel-black shadow-[4px_4px_0px_#FFD600] p-1">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={current.imageUrl}
                            alt={lang === "ar" ? current.titleAr : current.titleEn}
                            className="w-full sm:w-40 h-28 object-cover object-top"
                          />
                        </div>
                      )}
                      <div className="flex-1 space-y-1.5 text-center sm:text-start">
                        <span className="inline-flex items-center gap-1 bg-pixel-crimson text-pixel-white text-[10px] font-black px-2 py-0.5">
                          <Sparkles className="w-3 h-3 text-pixel-yellow" />
                          <span>
                            {lang === "ar" ? "خبر / إعلان" : "ANNOUNCEMENT"}
                          </span>
                        </span>
                        <h3 className="text-base sm:text-lg font-black text-pixel-black leading-snug">
                          {lang === "ar" ? current.titleAr : current.titleEn}
                        </h3>
                        {(current.textAr || current.textEn) && (
                          <p className="text-xs sm:text-sm font-bold text-gray-700 leading-relaxed">
                            {lang === "ar" ? current.textAr : current.textEn}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* 3D Side Control Panel */}
                <div className="sm:col-span-2 bg-zinc-900 border-2 border-zinc-700 p-2.5 flex sm:flex-col items-center justify-between gap-2 shadow-[inset_0_2px_6px_rgba(0,0,0,0.5)]">
                  <div className="flex sm:flex-col items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-pixel-yellow border-2 border-pixel-white shadow-[0_3px_0_#111] flex items-center justify-center">
                      <div className="w-1 h-3 bg-pixel-black rotate-45" />
                    </div>
                    <div className="w-7 h-7 rounded-full bg-pixel-crimson border-2 border-pixel-white shadow-[0_3px_0_#111] flex items-center justify-center">
                      <div className="w-1 h-3 bg-pixel-white -rotate-12" />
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
                        className="bg-pixel-yellow text-pixel-black p-1 border border-pixel-black shadow-[0_2px_0_#111] active:translate-y-0.5 hover:bg-pixel-crimson hover:text-pixel-white"
                        aria-label="Previous"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setIndex((prev) => (prev + 1) % active.length)
                        }
                        className="bg-pixel-yellow text-pixel-black p-1 border border-pixel-black shadow-[0_2px_0_#111] active:translate-y-0.5 hover:bg-pixel-crimson hover:text-pixel-white"
                        aria-label="Next"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="hidden sm:flex flex-col gap-1 w-full px-1">
                    <div className="h-1 bg-pixel-yellow/80 w-full" />
                    <div className="h-1 bg-pixel-crimson/80 w-full" />
                    <div className="h-1 bg-pixel-yellow/80 w-full" />
                  </div>
                </div>
              </div>
            </div>

            {/* 3D Right Depth Wall */}
            <div className="hidden sm:flex w-4 bg-zinc-800 border-y-4 border-r-4 border-pixel-black flex-col justify-center gap-2 px-1">
              <div className="h-8 w-full bg-zinc-700" />
              <div className="h-8 w-full bg-zinc-700" />
            </div>
          </div>

          {/* 3D Bottom Crimson Stand / Base Shadow */}
          <div className="h-2.5 mx-1 bg-pixel-crimson border-x-3 border-b-3 border-pixel-black" />
        </div>
      </div>
    </div>
  );
}
