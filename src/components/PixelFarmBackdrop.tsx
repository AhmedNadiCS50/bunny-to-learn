"use client";

import React, { useEffect, useState } from "react";
import { PixelBunnyLogo } from "./PixelBunnyLogo";

type TimeOfDay = "day" | "sunset" | "night";

function getTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 6 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "sunset";
  return "night";
}

function PixelSunSvg({ sunset = false }: { sunset?: boolean }) {
  const core = sunset ? "#FF7A00" : "#FFD600";
  const ray = sunset ? "#DC143C" : "#F59E0B";
  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 16 16"
      fill="none"
      style={{ imageRendering: "pixelated" }}
      aria-hidden="true"
    >
      {/* Rays */}
      <rect x="7" y="0" width="2" height="2" fill={ray} />
      <rect x="7" y="14" width="2" height="2" fill={ray} />
      <rect x="0" y="7" width="2" height="2" fill={ray} />
      <rect x="14" y="7" width="2" height="2" fill={ray} />
      <rect x="2" y="2" width="2" height="2" fill={ray} />
      <rect x="12" y="2" width="2" height="2" fill={ray} />
      <rect x="2" y="12" width="2" height="2" fill={ray} />
      <rect x="12" y="12" width="2" height="2" fill={ray} />
      {/* Sun Body */}
      <rect x="4" y="4" width="8" height="8" fill="#111111" />
      <rect x="5" y="3" width="6" height="10" fill={core} />
      <rect x="3" y="5" width="10" height="6" fill={core} />
      <rect x="5" y="5" width="2" height="2" fill="#FFFFFF" />
    </svg>
  );
}

function PixelMoonSvg() {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 16 16"
      fill="none"
      style={{ imageRendering: "pixelated" }}
      aria-hidden="true"
    >
      {/* Crescent Moon */}
      <rect x="5" y="2" width="6" height="2" fill="#FFD600" />
      <rect x="3" y="4" width="4" height="2" fill="#FFD600" />
      <rect x="2" y="6" width="4" height="4" fill="#FFD600" />
      <rect x="3" y="10" width="4" height="2" fill="#FFD600" />
      <rect x="5" y="12" width="6" height="2" fill="#FFD600" />
      <rect x="11" y="11" width="2" height="1" fill="#F59E0B" />
      <rect x="11" y="4" width="2" height="1" fill="#F59E0B" />
      {/* Little star beside moon */}
      <rect x="11" y="7" width="2" height="2" fill="#DC143C" />
    </svg>
  );
}

function PixelCloudSvg() {
  return (
    <svg
      width="92"
      height="44"
      viewBox="0 0 20 10"
      fill="none"
      style={{ imageRendering: "pixelated" }}
      aria-hidden="true"
    >
      <rect x="4" y="2" width="6" height="2" fill="#111111" />
      <rect x="11" y="3" width="5" height="2" fill="#111111" />
      <rect x="2" y="4" width="16" height="5" fill="#111111" />
      <rect x="5" y="3" width="4" height="2" fill="#FFFFFF" />
      <rect x="11" y="4" width="4" height="2" fill="#FFFFFF" />
      <rect x="3" y="5" width="14" height="3" fill="#FFFFFF" />
    </svg>
  );
}

function PixelTreeSvg() {
  return (
    <svg
      width="56"
      height="74"
      viewBox="0 0 12 16"
      fill="none"
      style={{ imageRendering: "pixelated" }}
      aria-hidden="true"
    >
      <rect x="3" y="1" width="6" height="2" fill="#16A34A" />
      <rect x="2" y="3" width="8" height="3" fill="#22C55E" />
      <rect x="1" y="6" width="10" height="4" fill="#16A34A" />
      <rect x="3" y="4" width="2" height="2" fill="#FFD600" />
      <rect x="7" y="7" width="2" height="2" fill="#DC143C" />
      <rect x="5" y="10" width="2" height="6" fill="#78350F" />
    </svg>
  );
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
      <rect x="3" y="0" width="2" height="3" fill="#16A34A" />
      <rect x="6" y="0" width="2" height="3" fill="#22C55E" />
      <rect x="4" y="2" width="3" height="2" fill="#15803D" />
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
      ? "bg-gradient-to-b from-sky-200/75 via-sky-50/40 to-transparent"
      : tod === "sunset"
      ? "bg-gradient-to-b from-amber-300/70 via-rose-200/45 to-transparent"
      : "bg-gradient-to-b from-indigo-100/70 via-purple-50/30 to-transparent";

  return (
    <>
      {/* Clean Time-of-Day Sky + Pixel Scenery in Side Margins */}
      <div
        className={`pointer-events-none fixed inset-0 z-0 transition-colors duration-1000 ${skyGradient}`}
        aria-hidden="true"
      >
        {/* Celestial Body (Sun / Sunset / Crescent Moon) - Visible on Mobile & Desktop */}
        <div className="absolute top-16 sm:top-24 left-3 sm:left-6 lg:left-10 scale-75 sm:scale-100 origin-top-left">
          {tod === "day" && <PixelSunSvg />}
          {tod === "sunset" && <PixelSunSvg sunset />}
          {tod === "night" && <PixelMoonSvg />}
        </div>

        {/* Side-Margin Pixel Clouds & Stars */}
        <div className="hidden lg:block absolute top-40 left-4 opacity-90 animate-pulse">
          <PixelCloudSvg />
        </div>
        <div className="hidden lg:block absolute top-28 right-6 opacity-90">
          <PixelCloudSvg />
        </div>

        {tod === "night" && (
          <div>
            <span className="absolute top-20 left-24 sm:left-28 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-pixel-yellow border border-pixel-black animate-ping" />
            <span className="hidden md:block absolute top-52 left-12 w-2 h-2 bg-pixel-crimson animate-pulse" />
            <span className="absolute top-20 right-10 sm:right-32 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-pixel-yellow border border-pixel-black animate-pulse" />
            <span className="hidden md:block absolute top-48 right-12 w-2 h-2 bg-pixel-crimson animate-pulse" />
          </div>
        )}
      </div>

      {/* Bottom Pixel Farm + Trees + Carrot-Stealing Bunny (Visible on Mobile too!) */}
      <div
        className="pointer-events-none fixed bottom-14 md:bottom-0 inset-x-0 z-20 overflow-hidden h-14 sm:h-24"
        aria-hidden="true"
      >
        {/* Side Pixel Trees filling bottom corners */}
        <div className="hidden xl:block absolute bottom-4 left-3">
          <PixelTreeSvg />
        </div>
        <div className="hidden xl:block absolute bottom-4 right-3">
          <PixelTreeSvg />
        </div>

        {/* Running & Carrot-Stealing Bunny */}
        <div className="absolute bottom-3 sm:bottom-5 left-0 flex items-end gap-1 animate-[bunny-steal_11s_linear_infinite]">
          <PixelBunnyLogo size={34} animate className="sm:hidden" />
          <PixelBunnyLogo size={42} animate className="hidden sm:block" />
          <div className="mb-1 sm:mb-2 -rotate-45 animate-[carrot-grab_11s_linear_infinite]">
            <PlantedCarrot />
          </div>
        </div>

        {/* Planted Carrots along the Farm */}
        <div className="absolute bottom-2.5 sm:bottom-4 inset-x-0 flex justify-around px-6 sm:px-16">
          <PlantedCarrot />
          <PlantedCarrot />
          <PlantedCarrot className="animate-[stolen-carrot_11s_linear_infinite]" />
          <PlantedCarrot className="hidden sm:block" />
          <PlantedCarrot className="hidden sm:block" />
          <PlantedCarrot />
        </div>

        {/* Pixel Grass + Soil Strip */}
        <div className="absolute bottom-0 inset-x-0 h-3.5 sm:h-5 bg-[#78350F] border-t-4 border-[#16A34A]" />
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
