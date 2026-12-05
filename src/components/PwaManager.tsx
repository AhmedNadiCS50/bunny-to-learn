"use client";

import React, { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaManager() {
  const { lang } = useLanguage();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  const handleInstall = async () => {
    await deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    if (res.outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="fixed bottom-20 md:bottom-4 left-4 right-4 md:left-auto md:right-4 z-50 md:max-w-sm bg-pixel-black text-pixel-white border-3 border-pixel-yellow shadow-[4px_4px_0px_#DC143C] p-3 flex items-center justify-between gap-3">
      <div className="text-xs font-bold">
        <p className="text-pixel-yellow font-black">
          {lang === "ar" ? "تثبيت تطبيق Bunny To Learn" : "Install Bunny To Learn App"}
        </p>
        <p className="text-gray-300">
          {lang === "ar"
            ? "نزّل المنصة كتطبيق على موبايلك الآن"
            : "Add to your home screen for app mode"}
        </p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={handleInstall}
          className="pixel-btn bg-pixel-yellow text-pixel-black px-3 py-1.5 text-xs font-black flex items-center gap-1"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{lang === "ar" ? "تثبيت" : "Install"}</span>
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="p-1 text-gray-300 hover:text-pixel-white"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
