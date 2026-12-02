"use client";

import React, { useEffect, useRef, useState } from "react";
import { ShieldAlert, Lock } from "lucide-react";

interface ProtectedVideoPlayerProps {
  videoUrl: string;
  videoType: "mp4" | "youtube";
  studentName: string;
  studentPhone: string;
  studentEmail: string;
  initialWatchedSeconds?: number;
  alreadyCompleted?: boolean;
  onProgressUpdate: (
    watchedSeconds: number,
    durationSeconds: number,
    watchPercent: number,
    completed: boolean
  ) => void;
}

function extractYoutubeId(url: string): string | null {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export function ProtectedVideoPlayer({
  videoUrl,
  videoType,
  studentName,
  studentPhone,
  studentEmail,
  initialWatchedSeconds = 0,
  alreadyCompleted = false,
  onProgressUpdate,
}: ProtectedVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const maxWatchedRef = useRef<number>(initialWatchedSeconds);
  const lastSavedRef = useRef<number>(0);

  const [watermarkPos, setWatermarkPos] = useState({ top: 15, left: 12 });
  const [seekWarning, setSeekWarning] = useState(false);
  const [ytSeconds, setYtSeconds] = useState(initialWatchedSeconds);

  // Move watermark randomly every 4 seconds to deter screen recording
  useEffect(() => {
    const interval = setInterval(() => {
      setWatermarkPos({
        top: Math.floor(10 + Math.random() * 68),
        left: Math.floor(8 + Math.random() * 55),
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Block common DevTools / Save shortcuts on player container
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (
      (e.ctrlKey && ["s", "u", "p"].includes(e.key.toLowerCase())) ||
      e.key === "F12"
    ) {
      e.preventDefault();
    }
  };

  // MP4 timeupdate & anti-skip logic
  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;

    // Prevent skipping ahead beyond maxWatched + 3 seconds (unless already completed)
    if (!alreadyCompleted && vid.currentTime > maxWatchedRef.current + 3) {
      vid.currentTime = maxWatchedRef.current;
      setSeekWarning(true);
      setTimeout(() => setSeekWarning(false), 2500);
      return;
    }

    if (vid.currentTime > maxWatchedRef.current) {
      maxWatchedRef.current = vid.currentTime;
    }

    const percent = Math.min(
      100,
      Math.round((maxWatchedRef.current / vid.duration) * 100)
    );
    const completed = alreadyCompleted || percent >= 95;

    const now = Date.now();
    if (now - lastSavedRef.current > 4000 || completed) {
      lastSavedRef.current = now;
      onProgressUpdate(
        Math.round(maxWatchedRef.current),
        Math.round(vid.duration),
        completed ? 100 : percent,
        completed
      );
    }
  };

  // Fallback timer for YouTube embeds
  useEffect(() => {
    if (videoType !== "youtube" || alreadyCompleted) return;
    const timer = setInterval(() => {
      setYtSeconds((prev) => {
        const next = prev + 5;
        const assumedDuration = 600;
        const pct = Math.min(100, Math.round((next / assumedDuration) * 100));
        onProgressUpdate(next, assumedDuration, pct, pct >= 95);
        return next;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [videoType, alreadyCompleted, onProgressUpdate]);

  const ytId = videoType === "youtube" ? extractYoutubeId(videoUrl) : null;

  return (
    <div
      className="relative bg-pixel-black border-4 border-pixel-black select-none overflow-hidden"
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Anti-piracy floating watermark */}
      <div
        className="pointer-events-none absolute z-20 px-3 py-1 bg-pixel-black/55 border border-pixel-yellow/60 text-pixel-yellow text-[11px] font-bold transition-all duration-700"
        style={{ top: `${watermarkPos.top}%`, left: `${watermarkPos.left}%` }}
      >
        <div>{studentName}</div>
        <div dir="ltr">
          {studentPhone} • {studentEmail}
        </div>
      </div>

      {seekWarning && (
        <div className="absolute top-3 right-3 z-30 bg-pixel-crimson text-pixel-white px-3 py-1.5 border-2 border-pixel-white text-xs font-bold flex items-center gap-1.5">
          <Lock className="w-4 h-4" />
          <span>لا يمكن تقديم الفيديو قبل مشاهدته / No skipping ahead</span>
        </div>
      )}

      {videoType === "youtube" && ytId ? (
        <div className="aspect-video w-full relative">
          <iframe
            className="w-full h-full"
            src={`https://www.youtube-nocookie.com/embed/${ytId}?rel=0&modestbranding=1`}
            title="Protected Lecture Video"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => {
            const vid = videoRef.current;
            const dur = vid?.duration ? Math.round(vid.duration) : 100;
            onProgressUpdate(dur, dur, 100, true);
          }}
          className="w-full aspect-video bg-black"
        />
      )}

      <div className="bg-pixel-black text-pixel-yellow px-3 py-1.5 text-[11px] font-bold flex items-center justify-between border-t-2 border-pixel-yellow/40">
        <span className="flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-pixel-crimson" />
          <span>Protected Stream • Bunny To Learn DRM</span>
        </span>
        {videoType === "youtube" && (
          <span dir="ltr">Watched: {ytSeconds}s</span>
        )}
      </div>
    </div>
  );
}
