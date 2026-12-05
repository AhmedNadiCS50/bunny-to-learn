"use client";

import React, { useEffect, useState } from "react";
import { PixelBunnyLogo } from "./PixelBunnyLogo";
import { useLanguage } from "@/context/LanguageContext";

export function SplashScreen() {
  const { lang } = useLanguage();
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const alreadySeen = sessionStorage.getItem("bunny_splash_seen");
    if (alreadySeen) {
      const id = setTimeout(() => setVisible(false), 0);
      return () => clearTimeout(id);
    }

    sessionStorage.setItem("bunny_splash_seen", "1");
    const fadeTimer = setTimeout(() => setFading(true), 1350);
    const hideTimer = setTimeout(() => setVisible(false), 1750);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-pixel-yellow pixel-grid-bg flex flex-col items-center justify-center p-6 transition-opacity duration-400 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="bg-pixel-white border-4 border-pixel-black shadow-[8px_8px_0px_#111] p-8 flex flex-col items-center gap-5 max-w-xs w-full text-center">
        <div className="bg-pixel-crimson p-4 border-3 border-pixel-black shadow-[4px_4px_0px_#111]">
          <PixelBunnyLogo size={76} animate />
        </div>

        <div className="space-y-1">
          <h1 className="font-pixel text-2xl font-black text-pixel-black tracking-tight">
            Bunny To Learn
          </h1>
          <p className="text-xs font-extrabold text-pixel-crimson">
            {lang === "ar" ? "جاري تجهيز رحلتك..." : "LOADING YOUR JOURNEY..."}
          </p>
        </div>

        {/* Stepped Pixel Loading Bar */}
        <div className="w-full h-4 bg-pixel-paper border-2 border-pixel-black p-0.5 overflow-hidden">
          <div className="h-full bg-pixel-crimson animate-[splash-load_1.3s_steps(8,end)_forwards]" />
        </div>
      </div>

      <style jsx>{`
        @keyframes splash-load {
          0% {
            width: 10%;
          }
          100% {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
