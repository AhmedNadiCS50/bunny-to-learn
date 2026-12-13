"use client";

import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { ShieldAlert, MonitorX } from "lucide-react";

/** Shortcuts that open the browser DevTools / view-source / save dialog. */
const SHIFT_COMBOS = ["i", "j", "c", "k", "m", "e"];

/** How much the window gap must grow before we treat it as a docked DevTools panel. */
const GAP_GROWTH_WIDTH = 200;
const GAP_GROWTH_HEIGHT = 200;

/** How often the guard re-checks the page. */
const CHECK_INTERVAL_MS = 900;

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
  const [reason, setReason] = useState<"size" | "console">("size");

  const isAdmin = profile?.role === "admin";
  const baselineRef = useRef<Gap | null>(null);
  const consoleHitsRef = useRef(0);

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
    baselineRef.current = null;
    consoleHitsRef.current = 0;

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

    /**
     * Ask the DevTools console to serialise a probe object. The getters only run
     * when a console panel is actually rendering output, so a successful hit
     * means DevTools is open (even when docked as a separate window).
     */
    const consoleProbeSupported =
      process.env.NODE_ENV === "production" &&
      // Embedded Electron shells expose the console outside DevTools, which
      // would produce false positives without any way for the user to close it.
      !/electron/i.test(navigator.userAgent);

    const probeConsole = () => {
      if (!consoleProbeSupported) return false;
      let opened = false;
      try {
        const pattern = /bunny-to-learn/ as RegExp & { toString: () => string };
        pattern.toString = () => {
          opened = true;
          return "";
        };
        console.log(pattern);

        const probeElement = document.createElement("div");
        Object.defineProperty(probeElement, "id", {
          configurable: true,
          get() {
            opened = true;
            return "";
          },
        });
        console.dir(probeElement);
      } catch {
        // Ignore; a blocked console just means we keep the other checks running.
      }
      return opened;
    };

    const evaluate = () => {
      if (disposed) return;

      const gap = readWindowGap();
      if (gap) {
        const baseline = baselineRef.current;
        if (!baseline) {
          baselineRef.current = gap;
        } else if (Math.abs(gap.dpr - baseline.dpr) > 0.01) {
          // Browser zoom changed, which alters innerWidth without opening DevTools.
          baselineRef.current = gap;
        } else if (
          gap.width - baseline.width > GAP_GROWTH_WIDTH ||
          gap.height - baseline.height > GAP_GROWTH_HEIGHT
        ) {
          setReason("size");
          setBlocked(true);
          return;
        }
      }

      // Require two consecutive console hits so a one-off probe from an
      // extension cannot block a legitimate visit.
      if (probeConsole()) {
        consoleHitsRef.current += 1;
        if (consoleHitsRef.current >= 2) {
          setReason("console");
          setBlocked(true);
        }
        return;
      }

      consoleHitsRef.current = 0;
      setBlocked(false);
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
          {reason === "console" ? (
            <MonitorX className="h-8 w-8" />
          ) : (
            <ShieldAlert className="h-8 w-8" />
          )}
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
