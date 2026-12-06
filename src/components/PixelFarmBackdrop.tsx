"use client";

import React, { useEffect, useState } from "react";
import { PixelBunnyLogo } from "./PixelBunnyLogo";

type TimeOfDay = "day" | "sunset" | "night";

function getTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 6 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "sunset";
  return "night";
}

function PlantedCarrot({ className = "" }: { className?: string }) {
  return (
    <svg
      width="22"
      height="26"
      viewBox="0 0 10 12"
      fill="none"
      style={{ imageRendering: "pixelated" }}
      className={className}
      aria-hidden="true"
    >
      {/* Green Leaves */}
      <rect x="3" y="0" width="2" height="3" fill="#16A34A" />
      <rect x="6" y="0" width="2" height="3" fill="#22C55E" />
      <rect x="4" y="2" width="3" height="2" fill="#15803D" />
      {/* Carrot Body */}
      <rect x="3" y="4" width="5" height="3" fill="#FF7A00" />
      <rect x="4" y="7" width="3" height="3" fill="#EA580C" />
      <rect x="5" y="10" width="1" height="2" fill="#DC143C" />
    </svg>
  );
}

export function PixelFarmBackdrop() {
  const [tod, setTod] = useState<TimeOfDay>("day");

  useEffect(() => {
    const update = () => setTod(getTimeOfDay(new Date().getHours()));
    const id = setTimeout(update, 0);
    const interval = setInterval(update, 60000);
    return () => {
      clearTimeout(id);
      clearInterval(interval);
    };
  }, []);

  const skyGradient =
    tod === "day"
      ? "bg-gradient-to-b from-amber-100/60 via-transparent to-transparent"
      : tod === "sunset"
      ? "bg-gradient-to-b from-orange-200/70 via-rose-200/40 to-transparent"
      : "bg-gradient-to-b from-slate-900/25 via-indigo-950/15 to-transparent";

  return (
    <>
      {/* Dynamic Time-of-Day Sky Accent */}
      <div
        className={`pointer-events-none fixed inset-0 z-0 transition-colors duration-1000 ${skyGradient}`}
        aria-hidden="true"
      >
        {tod === "day" && (
          <div className="hidden sm:block absolute top-20 left-8 w-12 h-12 bg-pixel-yellow border-3 border-pixel-black shadow-[4px_4px_0px_#111] animate-pulse" />
        )}

        {tod === "sunset" && (
          <div className="hidden sm:block absolute top-24 left-10 w-14 h-14 bg-gradient-to-b from-pixel-yellow to-pixel-crimson border-3 border-pixel-black shadow-[4px_4px_0px_#111]" />
        )}

        {tod === "night" && (
          <div className="hidden sm:block">
            {/* Pixel Moon */}
            <div className="absolute top-20 left-8 w-11 h-11 bg-pixel-yellow border-3 border-pixel-black shadow-[4px_4px_0px_#111]" />
            {/* Twinkling Pixel Stars */}
            <span className="absolute top-24 left-32 w-2 h-2 bg-pixel-yellow animate-ping" />
            <span className="absolute top-32 left-56 w-2 h-2 bg-pixel-crimson animate-pulse" />
            <span className="absolute top-20 right-24 w-2 h-2 bg-pixel-yellow animate-pulse" />
          </div>
        )}
      </div>

      {/* Bottom Pixel Farm + Carrot-Stealing Bunny Animation */}
      <div
        className="pointer-events-none fixed bottom-0 inset-x-0 z-20 hidden sm:block overflow-hidden h-20"
        aria-hidden="true"
      >
        {/* Running & Carrot-Stealing Bunny */}
        <div className="absolute bottom-5 left-0 flex items-end gap-1 animate-[bunny-steal_11s_linear_infinite]">
          <PixelBunnyLogo size={42} animate />
          <div className="mb-2 -rotate-45 animate-[carrot-grab_11s_linear_infinite]">
            <PlantedCarrot />
          </div>
        </div>

        {/* Planted Carrots along the Farm */}
        <div className="absolute bottom-4 inset-x-0 flex justify-around px-10">
          <PlantedCarrot />
          <PlantedCarrot />
          <PlantedCarrot className="animate-[stolen-carrot_11s_linear_infinite]" />
          <PlantedCarrot />
          <PlantedCarrot />
          <PlantedCarrot />
        </div>

        {/* Pixel Grass + Soil Strip */}
        <div className="absolute bottom-0 inset-x-0 h-5 bg-[#78350F] border-t-4 border-[#16A34A]" />
      </div>

      <style jsx>{`
        @keyframes bunny-steal {
          0% {
            transform: translateX(-10vw);
          }
          38% {
            transform: translateX(42vw);
          }
          48% {
            transform: translateX(42vw) translateY(-6px);
          }
          100% {
            transform: translateX(110vw);
          }
        }
        @keyframes carrot-grab {
          0%,
          40% {
            opacity: 0;
            transform: scale(0.5);
          }
          45%,
          100% {
            opacity: 1;
            transform: scale(1) rotate(-35deg);
          }
        }
        @keyframes stolen-carrot {
          0%,
          42% {
            opacity: 1;
            transform: translateY(0);
          }
          46%,
          92% {
            opacity: 0;
            transform: translateY(-10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  );
}
