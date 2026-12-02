"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { PixelBunnyLogo } from "./PixelBunnyLogo";
import { Globe, LogOut, ShieldCheck, LayoutDashboard } from "lucide-react";

export function Navbar() {
  const { t, toggleLang } = useLanguage();
  const { profile, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-pixel-white border-b-4 border-pixel-black">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="bg-pixel-yellow p-1.5 pixel-box-sm group-hover:bg-pixel-crimson transition-colors">
            <PixelBunnyLogo size={36} animate={false} />
          </div>
          <div>
            <span className="font-pixel text-lg sm:text-xl font-bold tracking-tight text-pixel-black block leading-none">
              {t.brand}
            </span>
            <span className="text-xs font-bold text-pixel-crimson">
              PIXEL ACADEMY
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <button
            onClick={toggleLang}
            className="pixel-btn bg-pixel-white hover:bg-pixel-yellow px-3 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5"
            aria-label="Switch Language"
          >
            <Globe className="w-4 h-4" />
            <span>{t.switchLang}</span>
          </button>

          {profile ? (
            <>
              <Link
                href={profile.role === "admin" ? "/admin" : "/dashboard"}
                className="pixel-btn bg-pixel-yellow hover:bg-pixel-crimson hover:text-pixel-white px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>
                  {profile.role === "admin" ? t.adminDashboard : t.tabCourse}
                </span>
              </Link>
              <button
                onClick={signOut}
                className="pixel-btn bg-pixel-black text-pixel-white hover:bg-pixel-crimson px-3 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">{t.logout}</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                className="pixel-btn bg-pixel-yellow px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold"
              >
                {t.studentLogin}
              </Link>
              <Link
                href="/admin/login"
                className="pixel-btn bg-pixel-crimson text-pixel-white px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{t.adminLogin}</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
