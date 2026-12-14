"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { PixelBunnyLogo } from "./PixelBunnyLogo";
import { MessageCircle } from "lucide-react";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-auto bg-pixel-black text-pixel-white border-t-4 border-pixel-yellow">
      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
        <div className="flex items-center gap-3">
          <div className="bg-pixel-white p-1.5 border-2 border-pixel-yellow">
            <PixelBunnyLogo size={32} animate={false} />
          </div>
          <div className="text-center md:text-start">
            <p className="font-pixel text-base sm:text-lg font-bold text-pixel-yellow">
              {t.brand}
            </p>
            <p className="text-[11px] sm:text-xs text-gray-300">{t.tagline}</p>
          </div>
        </div>

        <a
          href="https://wa.me/2001112441633"
          target="_blank"
          rel="noopener noreferrer"
          className="pixel-btn bg-pixel-yellow text-pixel-black px-3 sm:px-4 py-2 sm:py-2.5 font-bold text-xs sm:text-sm flex items-center gap-2 hover:bg-pixel-crimson hover:text-pixel-white"
        >
          <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-center">
            {t.footerContact} <strong dir="ltr">{t.whatsappNumber}</strong>
          </span>
        </a>

        <p className="text-[11px] sm:text-sm text-gray-300 font-semibold text-center">
          {t.footerRights}
        </p>
      </div>
    </footer>
  );
}
