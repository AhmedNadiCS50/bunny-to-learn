"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PixelBunnyLogo } from "@/components/PixelBunnyLogo";
import {
  Lock,
  ShieldCheck,
  Timer,
  Trophy,
  Play,
  CheckCircle2,
  FileUp,
  Sparkles,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

export default function LandingPage() {
  const { t, lang } = useLanguage();
  const ArrowIcon = lang === "ar" ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen flex flex-col pixel-grid-bg">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b-4 border-pixel-black bg-pixel-yellow">
        <div className="max-w-7xl mx-auto px-4 py-14 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 bg-pixel-black text-pixel-yellow px-4 py-1.5 font-bold text-xs sm:text-sm pixel-box-sm">
              <Sparkles className="w-4 h-4 text-pixel-crimson" />
              <span>{t.heroBadge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black leading-tight text-pixel-black">
              {t.heroTitle}
            </h1>

            <p className="text-base sm:text-lg font-semibold text-pixel-black/90 leading-relaxed max-w-xl">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/auth"
                className="pixel-btn bg-pixel-crimson text-pixel-white px-6 py-3.5 text-base font-extrabold flex items-center gap-2 hover:bg-pixel-black"
              >
                <span>{t.startJourney}</span>
                <ArrowIcon className="w-5 h-5" />
              </Link>

              <Link
                href="/admin/login"
                className="pixel-btn bg-pixel-white text-pixel-black px-6 py-3.5 text-base font-extrabold flex items-center gap-2 hover:bg-pixel-black hover:text-pixel-white"
              >
                <ShieldCheck className="w-5 h-5 text-pixel-crimson" />
                <span>{t.adminLogin}</span>
              </Link>
            </div>
          </div>

          {/* Interactive Pixel Showcase Card */}
          <div className="flex justify-center">
            <div className="bg-pixel-white pixel-box p-6 sm:p-8 w-full max-w-md space-y-5 relative">
              <div className="absolute -top-4 -right-4 bg-pixel-crimson text-pixel-white font-pixel text-xs px-3 py-1.5 border-2 border-pixel-black shadow-[3px_3px_0px_#111]">
                LVL 01 → LVL 99
              </div>

              <div className="flex items-center justify-between border-b-2 border-pixel-black pb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-pixel-yellow p-2 border-2 border-pixel-black">
                    <PixelBunnyLogo size={54} animate />
                  </div>
                  <div>
                    <h2 className="font-pixel text-lg font-bold">Bunny Hero</h2>
                    <p className="text-xs font-bold text-pixel-crimson">
                      XP: 1,250 ★
                    </p>
                  </div>
                </div>
                <span className="bg-pixel-black text-pixel-yellow font-pixel text-xs px-2.5 py-1">
                  ONLINE
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{t.step1}</span>
                  <span className="text-pixel-crimson">100%</span>
                </div>
                <div className="w-full h-4 bg-pixel-paper border-2 border-pixel-black p-0.5">
                  <div className="h-full bg-pixel-yellow w-full" />
                </div>

                <div className="flex items-center justify-between text-xs font-bold pt-1">
                  <span>{t.step2}</span>
                  <span className="text-pixel-crimson">90%</span>
                </div>
                <div className="w-full h-4 bg-pixel-paper border-2 border-pixel-black p-0.5">
                  <div className="h-full bg-pixel-crimson w-[90%]" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-bold">
                <div className="bg-pixel-paper border-2 border-pixel-black p-2.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-pixel-crimson shrink-0" />
                  <span>{t.unlockedLecture}</span>
                </div>
                <div className="bg-pixel-black text-pixel-white border-2 border-pixel-black p-2.5 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-pixel-yellow shrink-0" />
                  <span>{t.lockedLecture}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="max-w-7xl mx-auto px-4 py-16 w-full">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-4xl font-black inline-block bg-pixel-white px-6 py-3 pixel-box">
            {t.featuresTitle}
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-pixel-white pixel-box p-6 space-y-3 hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-pixel-yellow border-2 border-pixel-black flex items-center justify-center">
              <Lock className="w-6 h-6 text-pixel-black" />
            </div>
            <h3 className="text-lg font-extrabold">{t.feature1Title}</h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              {t.feature1Desc}
            </p>
          </div>

          <div className="bg-pixel-white pixel-box p-6 space-y-3 hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-pixel-crimson border-2 border-pixel-black flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-pixel-white" />
            </div>
            <h3 className="text-lg font-extrabold">{t.feature2Title}</h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              {t.feature2Desc}
            </p>
          </div>

          <div className="bg-pixel-white pixel-box p-6 space-y-3 hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-pixel-black border-2 border-pixel-black flex items-center justify-center">
              <Timer className="w-6 h-6 text-pixel-yellow" />
            </div>
            <h3 className="text-lg font-extrabold">{t.feature3Title}</h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              {t.feature3Desc}
            </p>
          </div>

          <div className="bg-pixel-white pixel-box p-6 space-y-3 hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-pixel-yellow border-2 border-pixel-black flex items-center justify-center">
              <Trophy className="w-6 h-6 text-pixel-crimson" />
            </div>
            <h3 className="text-lg font-extrabold">{t.feature4Title}</h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              {t.feature4Desc}
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-pixel-black text-pixel-white border-y-4 border-pixel-yellow py-14">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl sm:text-3xl font-black text-center text-pixel-yellow mb-10">
            {t.howItWorksTitle}
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Play, text: t.step1, bg: "bg-pixel-yellow text-pixel-black" },
              { icon: CheckCircle2, text: t.step2, bg: "bg-pixel-white text-pixel-black" },
              { icon: FileUp, text: t.step3, bg: "bg-pixel-crimson text-pixel-white" },
              { icon: Trophy, text: t.step4, bg: "bg-pixel-yellow text-pixel-black" },
            ].map((item, idx) => (
              <div
                key={idx}
                className={`${item.bg} border-3 border-pixel-white p-5 flex items-center gap-4 shadow-[4px_4px_0px_#FFD600]`}
              >
                <item.icon className="w-8 h-8 shrink-0" />
                <span className="font-extrabold text-sm sm:text-base">
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
