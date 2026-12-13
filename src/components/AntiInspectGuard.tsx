"use client";

import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { ShieldAlert } from "lucide-react";

/** Shortcuts that open the browser DevTools / view-source / save dialog. */
const SHIFT_COMBOS = ["i", "j", "c", "k", "m", "e"];

/**
 * How much the window gap must grow (in CSS pixels) before we treat it as a
 * docked DevTools panel. This is a *growth* check measured against the gap at
 * page load, so browser chrome, bookmarks bars, zoom level and embedded
 * webviews never trigger it on their own.
 */
const GAP_GROWTH = 260;

/** Consecutive positive checks required before the overlay is shown. */
const REQUIRED_HITS = 3;

/** How often the guard re-checks the page. */
const CHECK_INTERVAL_MS = 1200;

type Gap = { width: number; height: number; dpr: number };

function readWindowGap(): Gap | null {
  const outerWidth = window.outerWidth;
  const outerHeight = window.outerHeight;
  // Some embedded webviews report 0 for these values; skip the size check there.
  if (!outerWidth || !outerHeight) return null;
  // On touch-first devices the on-screen keyboard can shrink innerHeight by
  // hundreds of pixels, which would look like a docked DevTools panel.
  if (window.matchMedia?.("(pointer: coarse)").matches) return null;
  return {
    width: outerWidth - window.innerWidth,
    height: outerHeight - window.innerHeight,
    dpr: window.devicePixelRatio || 1,
  };
}

export function AntiInspectGuard() {
  const { profile } = useAuth();
  const { lang } = useLanguage();
  const [blocked, setBlocked] = useState(false);

  const isAdmin = profile?.role === "admin";
  const baselineRef = useRef<Gap | null>(null);

  // Keep the page from scrolling behind the blocking overlay.
  useEffect(() => {
    if (!blocked) return;
    const { body } = document;
    const previous = body.style.overflow;
    body.style.overflow = "hidden";
    return () => {
      body.style.overflow = previous;
    };
  }, [blocked]);

  useEffect(() => {
    // Admins are exempt from every check; the overlay is never rendered for them.
    if (isAdmin) return;

    let disposed = false;
    let hits = 0;
    baselineRef.current = null;

    const handleContextMenu = (event: MouseEvent) => {
      event.preventDefault();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = (event.key || "").toLowerCase();
      const ctrlOrMeta = event.ctrlKey || event.metaKey;

      const opensDevTools =
        event.key === "F12" ||
        (ctrlOrMeta && event.shiftKey && SHIFT_COMBOS.includes(key)) ||
        (ctrlOrMeta && ["u", "s"].includes(key)) ||
        (event.metaKey && event.altKey && SHIFT_COMBOS.includes(key)) ||
        event.key === "ContextMenu" ||
        (event.shiftKey && event.key === "F10");

      if (!opensDevTools) return;

      event.preventDefault();
      event.stopPropagation();
    };

    const evaluate = () => {
      if (disposed) return;

      const gap = readWindowGap();
      if (!gap) return;

      const baseline = baselineRef.current;
      if (!baseline) {
        baselineRef.current = gap;
        return;
      }

      if (Math.abs(gap.dpr - baseline.dpr) > 0.01) {
        // Browser zoom changed, which alters innerWidth without DevTools.
        baselineRef.current = gap;
        hits = 0;
        return;
      }

      const grew =
        gap.width - baseline.width > GAP_GROWTH ||
        gap.height - baseline.height > GAP_GROWTH;

      // Only block when the larger gap is sustained, so a transient resize
      // (or a docked side panel being opened) cannot lock the page.
      hits = grew ? hits + 1 : 0;
      setBlocked(hits >= REQUIRED_HITS);
    };

    document.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("resize", evaluate);

    // First read becomes the baseline, then poll for changes.
    evaluate();
    const interval = window.setInterval(evaluate, CHECK_INTERVAL_MS);

    return () => {
      disposed = true;
      document.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("resize", evaluate);
      window.clearInterval(interval);
    };
  }, [isAdmin]);

  if (isAdmin || !blocked) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-live="assertive"
      onContextMenu={(event) => event.preventDefault()}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-pixel-black/95 p-6 text-center backdrop-blur-sm"
    >
      <div className="w-full max-w-md space-y-4 border-4 border-pixel-crimson bg-pixel-white p-6 shadow-[8px_8px_0px_#FFD600]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center border-2 border-pixel-black bg-pixel-crimson text-pixel-white">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-black text-pixel-crimson">
          {lang === "ar"
            ? "غير مسموح بفتح أدوات المطورين!"
            : "Developer Tools Blocked!"}
        </h2>
        <p className="text-sm font-bold text-pixel-black">
          {lang === "ar"
            ? "أغلق نافذة الفحص (Inspect / DevTools) نهائيًا لتستطيع متابعة استخدام منصة Bunny To Learn."
            : "Close Inspect / Developer Tools completely to keep using Bunny To Learn."}
        </p>
        <p className="text-xs font-bold text-pixel-black/60">
          {lang === "ar"
            ? "سيتم إخفاء هذه الرسالة تلقائيًا بمجرد إغلاق الأدوات."
            : "This message disappears automatically once the tools are closed."}
        </p>
      </div>
    </div>
  );
}
