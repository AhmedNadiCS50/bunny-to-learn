"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { PixelBunnyLogo } from "./PixelBunnyLogo";
import { PlatformNotification } from "@/types/platform";
import { BunnyMood, getAbsenceDays, getBunnyMoodFromDays } from "@/lib/bunnyMood";
import { Globe, LogOut, ShieldCheck, LayoutDashboard, Moon, Sun, Bell } from "lucide-react";

export function Navbar() {
  const { t, lang, toggleLang } = useLanguage();
  const { profile, signOut } = useAuth();
  const [dark, setDark] = useState(false);
  const [notifs, setNotifs] = useState<PlatformNotification[]>([]);
  const [bellOpen, setBellOpen] = useState(false);
  const [mood, setMood] = useState<BunnyMood>("happy");

  useEffect(() => {
    const prevVisit = Number(localStorage.getItem("bunny_last_visit") || 0);
    const days = getAbsenceDays(prevVisit || profile?.lastSeen);
    const computed = getBunnyMoodFromDays(days);
    localStorage.setItem("bunny_last_visit", String(Date.now()));
    const id = setTimeout(() => setMood(computed), 0);
    return () => clearTimeout(id);
  }, [profile?.lastSeen]);

  useEffect(() => {
    if (!db || !profile) return;
    const unsub = onSnapshot(
      collection(db, "notifications"),
      (snap) => {
        const list = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PlatformNotification, "id">),
          }))
          .sort((a, b) => b.createdAt - a.createdAt);
        setNotifs(list);
      },
      () => {}
    );
    return () => unsub();
  }, [profile]);

  useEffect(() => {
    const saved = localStorage.getItem("bunny_theme");
    if (saved === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      const id = setTimeout(() => setDark(true), 0);
      return () => clearTimeout(id);
    }
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("bunny_theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("bunny_theme", "light");
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-pixel-white border-b-4 border-pixel-black">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-3 flex items-center justify-between gap-2 sm:gap-3 flex-wrap">
        <Link href="/" className="flex items-center gap-2 sm:gap-3 group min-w-0">
          <div
            className={`p-1 pixel-box-sm transition-colors ${
              mood === "angry"
                ? "bg-pixel-crimson"
                : "bg-pixel-yellow group-hover:bg-pixel-crimson"
            }`}
          >
            <PixelBunnyLogo size={30} animate={false} mood={mood} />
          </div>
          <div className="min-w-0">
            <span className="font-pixel text-base sm:text-xl font-bold tracking-tight text-pixel-black block leading-none truncate">
              {t.brand}
            </span>
            <span className="text-[10px] sm:text-xs font-bold text-pixel-crimson">
              PIXEL ACADEMY
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-3 flex-wrap justify-end">
          {profile && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setBellOpen((prev) => !prev)}
                className="pixel-btn bg-pixel-white hover:bg-pixel-yellow px-2 py-2 sm:px-2.5 relative flex items-center"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4 text-pixel-crimson" />
                {notifs.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-pixel-crimson text-pixel-white border border-pixel-black text-[10px] font-pixel px-1 leading-tight">
                    {notifs.length}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute top-12 end-0 w-72 sm:w-80 bg-pixel-white pixel-box z-50 p-3 space-y-2 max-h-80 overflow-y-auto">
                  <div className="flex items-center justify-between border-b-2 border-pixel-black pb-2">
                    <span className="font-black text-xs">
                      {lang === "ar" ? "الإشعارات والتنبيهات" : "Notifications"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setBellOpen(false)}
                      className="text-xs font-black text-pixel-crimson"
                    >
                      ✕
                    </button>
                  </div>
                  {notifs.length === 0 ? (
                    <p className="text-xs font-bold text-gray-500 py-3 text-center">
                      {lang === "ar" ? "لا توجد إشعارات حالياً" : "No notifications yet"}
                    </p>
                  ) : (
                    notifs.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 border-2 border-pixel-black text-xs space-y-1 ${
                          n.isPinned ? "bg-pixel-yellow" : "bg-pixel-paper"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-black">
                            {n.type === "pinned"
                              ? "📌 "
                              : n.type === "upcoming"
                              ? "⏰ "
                              : "🔥 "}
                            {lang === "ar" ? n.titleAr : n.titleEn}
                          </span>
                        </div>
                        {(n.messageAr || n.messageEn) && (
                          <p className="text-[11px] font-semibold">
                            {lang === "ar" ? n.messageAr : n.messageEn}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          <button
            onClick={toggleTheme}
            className="pixel-btn bg-pixel-white hover:bg-pixel-yellow px-2 py-2 sm:px-2.5 text-xs sm:text-sm font-bold flex items-center gap-1.5"
            aria-label="Toggle Dark Mode"
            title={dark ? "Light Mode" : "Dark Mode"}
          >
            {dark ? (
              <Sun className="w-4 h-4 text-pixel-yellow" />
            ) : (
              <Moon className="w-4 h-4 text-pixel-crimson" />
            )}
          </button>

          <button
            onClick={toggleLang}
            className="pixel-btn bg-pixel-white hover:bg-pixel-yellow px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-bold flex items-center gap-1"
            aria-label="Switch Language"
          >
            <Globe className="w-4 h-4" />
            <span className="hidden xs:inline sm:inline">{t.switchLang}</span>
          </button>

          {profile ? (
            <>
              <Link
                href={profile.role === "admin" ? "/admin" : "/dashboard"}
                className="pixel-btn bg-pixel-yellow hover:bg-pixel-crimson hover:text-pixel-white px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {profile.role === "admin" ? t.adminDashboard : t.tabCourse}
                </span>
              </Link>
              <button
                onClick={signOut}
                className="pixel-btn bg-pixel-black text-pixel-white hover:bg-pixel-crimson px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">{t.logout}</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                className="pixel-btn bg-pixel-yellow px-2.5 sm:px-4 py-2 text-[11px] sm:text-sm font-bold"
              >
                {t.studentLogin}
              </Link>
              <Link
                href="/admin/login"
                className="pixel-btn bg-pixel-crimson text-pixel-white px-2.5 sm:px-4 py-2 text-[11px] sm:text-sm font-bold flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span className="hidden sm:inline">{t.adminLogin}</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
