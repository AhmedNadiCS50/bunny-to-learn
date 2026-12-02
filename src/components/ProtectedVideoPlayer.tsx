"use client";

import React, { useEffect, useRef, useState } from "react";
import { Lock, Play, Pause, Volume2, VolumeX, Maximize } from "lucide-react";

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

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: Record<string, unknown>
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

function extractYoutubeId(url: string): string | null {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

function formatTime(sec: number): string {
  if (!sec || !Number.isFinite(sec)) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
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
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);

  const maxWatchedRef = useRef<number>(initialWatchedSeconds);
  const lastSavedRef = useRef<number>(0);

  const [watermarkPos, setWatermarkPos] = useState({ top: 15, left: 12 });
  const [seekWarning, setSeekWarning] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Move watermark every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setWatermarkPos({
        top: Math.floor(12 + Math.random() * 62),
        left: Math.floor(8 + Math.random() * 52),
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (
      (e.ctrlKey && ["s", "u", "p"].includes(e.key.toLowerCase())) ||
      e.key === "F12"
    ) {
      e.preventDefault();
    }
  };

  const ytId = videoType === "youtube" ? extractYoutubeId(videoUrl) : null;

  // Initialize YouTube IFrame API with controls=0 (hides YouTube logo, title, Watch on YouTube, copy link)
  useEffect(() => {
    if (videoType !== "youtube" || !ytId || !ytContainerRef.current) return;

    let destroyed = false;

    const initPlayer = () => {
      if (destroyed || !ytContainerRef.current || !window.YT?.Player) return;
      ytPlayerRef.current = new window.YT.Player(ytContainerRef.current, {
        videoId: ytId,
        playerVars: {
          controls: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          fs: 0,
          disablekb: 1,
          playsinline: 1,
        },
        events: {
          onStateChange: (event: { data: number }) => {
            // 1 = playing, 2 = paused, 0 = ended
            setIsPlaying(event.data === 1);
            if (event.data === 0) {
              const dur = ytPlayerRef.current?.getDuration() || duration || 100;
              onProgressUpdate(
                Math.round(dur),
                Math.round(dur),
                100,
                true
              );
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        initPlayer();
      };
    }

    const poll = setInterval(() => {
      const p = ytPlayerRef.current;
      if (!p || typeof p.getCurrentTime !== "function") return;
      const cur = p.getCurrentTime() || 0;
      const dur = p.getDuration() || 0;
      setCurrentTime(cur);
      if (dur > 0) setDuration(dur);

      if (!alreadyCompleted && cur > maxWatchedRef.current + 3) {
        p.seekTo(maxWatchedRef.current, true);
        setSeekWarning(true);
        setTimeout(() => setSeekWarning(false), 2500);
        return;
      }

      if (cur > maxWatchedRef.current) {
        maxWatchedRef.current = cur;
      }

      if (dur > 0) {
        const pct = Math.min(100, Math.round((maxWatchedRef.current / dur) * 100));
        const completed = alreadyCompleted || pct >= 95;
        const now = Date.now();
        if (now - lastSavedRef.current > 4000 || completed) {
          lastSavedRef.current = now;
          onProgressUpdate(
            Math.round(maxWatchedRef.current),
            Math.round(dur),
            completed ? 100 : pct,
            completed
          );
        }
      }
    }, 1000);

    return () => {
      destroyed = true;
      clearInterval(poll);
      ytPlayerRef.current?.destroy?.();
      ytPlayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoType, ytId]);

  const togglePlay = () => {
    if (videoType === "youtube" && ytPlayerRef.current) {
      if (isPlaying) {
        ytPlayerRef.current.pauseVideo();
        setIsPlaying(false);
      } else {
        ytPlayerRef.current.playVideo();
        setIsPlaying(true);
      }
    } else if (videoRef.current) {
      if (videoRef.current.paused) {
        void videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const toggleMute = () => {
    if (videoType === "youtube" && ytPlayerRef.current) {
      if (isMuted) {
        ytPlayerRef.current.unMute();
        setIsMuted(false);
      } else {
        ytPlayerRef.current.mute();
        setIsMuted(true);
      }
    } else if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = Number(e.target.value);
    if (!alreadyCompleted && target > maxWatchedRef.current + 1) {
      setSeekWarning(true);
      setTimeout(() => setSeekWarning(false), 2500);
      return;
    }
    setCurrentTime(target);
    if (videoType === "youtube" && ytPlayerRef.current) {
      ytPlayerRef.current.seekTo(target, true);
    } else if (videoRef.current) {
      videoRef.current.currentTime = target;
    }
  };

  const handleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void containerRef.current.requestFullscreen();
    }
  };

  const handleMp4TimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;

    setCurrentTime(vid.currentTime);
    setDuration(vid.duration);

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

  return (
    <div
      ref={containerRef}
      className="relative bg-pixel-black border-4 border-pixel-black select-none overflow-hidden flex flex-col"
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div className="relative aspect-video w-full bg-black overflow-hidden">
        {/* Moving watermark */}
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
          <>
            <div ref={ytContainerRef} className="w-full h-full" />
            {/* Click shield blocks YouTube right-click, title click, and "Watch on YouTube" */}
            <div
              onClick={togglePlay}
              className="absolute inset-0 z-10 cursor-pointer"
            />
            {!isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play"
                className="absolute inset-0 z-10 m-auto w-16 h-16 bg-pixel-yellow border-4 border-pixel-black shadow-[4px_4px_0px_#111] flex items-center justify-center hover:bg-pixel-crimson hover:text-pixel-white transition-colors"
              >
                <Play className="w-8 h-8 fill-current" />
              </button>
            )}
          </>
        ) : (
          <video
            ref={videoRef}
            src={videoUrl}
            onClick={togglePlay}
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            onTimeUpdate={handleMp4TimeUpdate}
            onEnded={() => {
              const vid = videoRef.current;
              const dur = vid?.duration ? Math.round(vid.duration) : 100;
              setIsPlaying(false);
              onProgressUpdate(dur, dur, 100, true);
            }}
            className="w-full h-full bg-black cursor-pointer"
          />
        )}
      </div>

      {/* Custom Bunny To Learn Pixel Controls */}
      <div className="bg-pixel-black text-pixel-white px-3 py-2.5 flex items-center gap-3 border-t-2 border-pixel-yellow">
        <button
          type="button"
          onClick={togglePlay}
          className="bg-pixel-yellow text-pixel-black p-1.5 border border-pixel-white hover:bg-pixel-crimson hover:text-pixel-white"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4" />
          )}
        </button>

        <input
          type="range"
          min={0}
          max={duration || 100}
          value={currentTime}
          onChange={handleSeek}
          className="flex-1 accent-pixel-yellow cursor-pointer"
        />

        <span className="text-xs font-pixel text-pixel-yellow" dir="ltr">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <button
          type="button"
          onClick={toggleMute}
          className="text-pixel-white hover:text-pixel-yellow"
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-pixel-crimson" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={handleFullscreen}
          className="text-pixel-white hover:text-pixel-yellow"
          aria-label="Fullscreen"
        >
          <Maximize className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
