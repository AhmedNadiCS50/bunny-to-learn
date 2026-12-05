"use client";

import React, { useEffect, useState } from "react";
import { AnnouncementItem } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { ChevronLeft, ChevronRight, Tv } from "lucide-react";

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
    <div className="relative pt-5 pb-2 flex flex-col items-center">
      {/* Ceiling Mount + Hanging Chains */}
      <div className="w-48 sm:w-64 h-2 bg-pixel-black border-2 border-pixel-black" />
      <div className="w-40 sm:w-52 flex justify-between px-4">
        <div className="w-2 h-6 bg-pixel-black border-x border-pixel-yellow" />
        <div className="w-2 h-6 bg-pixel-black border-x border-pixel-yellow" />
      </div>

      {/* Tilted Retro Pixel TV */}
      <div className="w-full max-w-4xl -rotate-1 hover:rotate-0 transition-transform duration-300 bg-pixel-black border-4 border-pixel-black shadow-[7px_7px_0px_#DC143C] p-3 sm:p-4 relative">
        {/* Bunny Pixel Antennas */}
        <div className="hidden sm:flex absolute -top-7 left-1/2 -translate-x-1/2 gap-6 pointer-events-none">
          <div className="w-1.5 h-7 bg-pixel-black -rotate-25 origin-bottom border border-pixel-yellow" />
          <div className="w-1.5 h-7 bg-pixel-black rotate-25 origin-bottom border border-pixel-yellow" />
        </div>

        {/* TV Top Bezel */}
        <div className="flex items-center justify-between gap-2 pb-2.5 px-1 text-pixel-white">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-pixel-crimson border border-pixel-white animate-pixel-pulse inline-block" />
            <span className="font-pixel text-[11px] sm:text-xs text-pixel-yellow font-bold flex items-center gap-1.5">
              <Tv className="w-4 h-4 text-pixel-crimson" />
              <span>
                {lang === "ar" ? "أخبار وإعلانات المنصة" : "BUNNY NEWS TV"}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="bg-pixel-yellow text-pixel-black font-pixel text-[10px] px-2 py-0.5 font-black">
              CH {String(safeIndex + 1).padStart(2, "0")}
            </span>
            {active.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setIndex((prev) => (prev - 1 + active.length) % active.length)
                  }
                  className="bg-pixel-white text-pixel-black p-0.5 border border-pixel-black hover:bg-pixel-yellow"
                  aria-label="Previous"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIndex((prev) => (prev + 1) % active.length)}
                  className="bg-pixel-white text-pixel-black p-0.5 border border-pixel-black hover:bg-pixel-yellow"
                  aria-label="Next"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* CRT Screen */}
        <div className="bg-pixel-paper border-3 border-pixel-yellow p-3 sm:p-4 relative overflow-hidden">
          {!current ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-2">
              <div className="space-y-1 text-center sm:text-start">
                <span className="inline-block bg-pixel-crimson text-pixel-white text-[10px] font-black px-2 py-0.5">
                  {lang === "ar" ? "البث المباشر" : "ON AIR"}
                </span>
                <h3 className="text-base sm:text-lg font-black text-pixel-black">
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
              <div className="font-pixel text-2xl text-pixel-crimson bg-pixel-yellow border-2 border-pixel-black px-4 py-2">
                ★ TV ★
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {current.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={current.imageUrl}
                  alt={lang === "ar" ? current.titleAr : current.titleEn}
                  className="w-full sm:w-48 h-32 sm:h-28 object-cover border-2 border-pixel-black shrink-0"
                />
              )}
              <div className="flex-1 space-y-1.5 text-center sm:text-start">
                <span className="inline-block bg-pixel-crimson text-pixel-white text-[10px] font-black px-2 py-0.5">
                  {lang === "ar" ? "خبر / إعلان" : "ANNOUNCEMENT"}
                </span>
                <h3 className="text-base sm:text-xl font-black text-pixel-black">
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
      </div>
    </div>
  );
}
