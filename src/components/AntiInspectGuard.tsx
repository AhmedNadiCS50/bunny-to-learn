"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { ShieldAlert } from "lucide-react";

export function AntiInspectGuard() {
  const { profile } = useAuth();
  const { lang } = useLanguage();
  const [devToolsOpen, setDevToolsOpen] = useState(false);

  const isAdmin = profile?.role === "admin";

  useEffect(() => {
    if (isAdmin) return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      if (
        e.key === "F12" ||
        (ctrlOrMeta && e.shiftKey && ["i", "j", "c"].includes(key)) ||
        (ctrlOrMeta && ["u", "s"].includes(key))
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const checkDevTools = () => {
      const widthDiff = window.outerWidth - window.innerWidth > 170;
      const heightDiff = window.outerHeight - window.innerHeight > 170;
      setDevToolsOpen(widthDiff || heightDiff);
    };

    document.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("resize", checkDevTools);
    const interval = setInterval(checkDevTools, 1500);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("resize", checkDevTools);
      clearInterval(interval);
    };
  }, [isAdmin]);

  if (isAdmin || !devToolsOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-pixel-black/95 flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-pixel-white border-4 border-pixel-crimson shadow-[8px_8px_0px_#FFD600] p-6 space-y-4">
        <div className="w-14 h-14 bg-pixel-crimson text-pixel-white border-2 border-pixel-black mx-auto flex items-center justify-center">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-pixel-crimson">
          {lang === "ar"
            ? "غير مسموح بفتح أدوات المطورين!"
            : "Developer Tools Blocked!"}
        </h2>
        <p className="text-sm font-bold text-pixel-black">
          {lang === "ar"
            ? "يرجى إغلاق نافذة الفحص (Inspect / DevTools) للمتابعة داخل منصة Bunny To Learn."
            : "Please close Inspect / Developer Tools to continue using Bunny To Learn."}
        </p>
      </div>
    </div>
  );
}
