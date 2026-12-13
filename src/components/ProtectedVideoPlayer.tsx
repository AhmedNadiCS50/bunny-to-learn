"use client";

import React, { useEffect, useRef, useState } from "react";
import { Lock, Play, Pause, Volume2, VolumeX, Maximize, Tv } from "lucide-react";

interface ProtectedVideoPlayerProps {
  videoUrl: string;
  videoType: "mp4" | "youtube";
  studentName?: string;
  studentPhone?: string;
  studentEmail?: string;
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
  loadVideoById?: (opts: {
    videoId: string;
    startSeconds?: number;
    suggestedQuality?: string;
  }) => void;
  setPlaybackQuality?: (quality: string) => void;
  setPlaybackRate?: (rate: number) => void;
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
  const completedFiredRef = useRef<boolean>(alreadyCompleted);
  const onProgressUpdateRef = useRef(onProgressUpdate);

  useEffect(() => {
    onProgressUpdateRef.current = onProgressUpdate;
  }, [onProgressUpdate]);

  useEffect(() => {
    completedFiredRef.current = alreadyCompleted;
  }, [alreadyCompleted]);

  const [seekWarning, setSeekWarning] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [quality, setQuality] = useState("default");
  const [speed, setSpeed] = useState(1);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (
      (e.ctrlKey && ["s", "u", "p"].includes(e.key.toLowerCase())) ||
      e.key === "F12"
    ) {
      e.preventDefault();
    }
  };

  const ytId = videoType === "youtube" ? extractYoutubeId(videoUrl) : null;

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
            setIsPlaying(event.data === 1);
            if (event.data === 0 && !completedFiredRef.current) {
              completedFiredRef.current = true;
              const dur = ytPlayerRef.current?.getDuration() || duration || 100;
              onProgressUpdateRef.current(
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
        const justCompleted = !completedFiredRef.current && pct >= 95;
        const now = Date.now();
        if (justCompleted || (!completedFiredRef.current && now - lastSavedRef.current > 4000)) {
          lastSavedRef.current = now;
          if (justCompleted) completedFiredRef.current = true;
          onProgressUpdateRef.current(
            Math.round(maxWatchedRef.current),
            Math.round(dur),
            justCompleted ? 100 : pct,
            alreadyCompleted || justCompleted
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

  const handleQualityChange = (newQuality: string) => {
    setQuality(newQuality);
    if (videoType === "youtube" && ytPlayerRef.current && ytId) {
      const cur = ytPlayerRef.current.getCurrentTime?.() || currentTime;
      if (ytPlayerRef.current.loadVideoById) {
        ytPlayerRef.current.loadVideoById({
          videoId: ytId,
          startSeconds: cur,
          suggestedQuality: newQuality,
        });
      } else if (ytPlayerRef.current.setPlaybackQuality) {
        ytPlayerRef.current.setPlaybackQuality(newQuality);
        ytPlayerRef.current.seekTo(cur, true);
      }
    }
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    if (videoType === "youtube" && ytPlayerRef.current?.setPlaybackRate) {
      ytPlayerRef.current.setPlaybackRate(newSpeed);
    } else if (videoRef.current) {
      videoRef.current.playbackRate = newSpeed;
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
    } else if (containerRef.current.requestFullscreen) {
      void containerRef.current.requestFullscreen();
    } else if (
      videoRef.current &&
      "webkitEnterFullscreen" in videoRef.current
    ) {
      (
        videoRef.current as HTMLVideoElement & {
          webkitEnterFullscreen: () => void;
        }
      ).webkitEnterFullscreen();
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
    const justCompleted = !completedFiredRef.current && percent >= 95;

    const now = Date.now();
    if (justCompleted || (!completedFiredRef.current && now - lastSavedRef.current > 4000)) {
      lastSavedRef.current = now;
      if (justCompleted) completedFiredRef.current = true;
      onProgressUpdateRef.current(
        Math.round(maxWatchedRef.current),
        Math.round(vid.duration),
        justCompleted ? 100 : percent,
        alreadyCompleted || justCompleted
      );
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative bg-pixel-black border-4 border-pixel-black shadow-[6px_6px_0px_#FFD600] select-none overflow-hidden flex flex-col"
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Creative Pixel Cinema Top Bezel */}
      <div className="bg-pixel-black text-pixel-white px-3 py-1.5 flex items-center justify-between border-b-2 border-pixel-yellow">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-pixel-crimson border border-pixel-white inline-block animate-pulse" />
          <Tv className="w-3.5 h-3.5 text-pixel-yellow" />
          <span className="font-pixel text-[11px] text-pixel-yellow font-bold">
            BUNNY CINEMA
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-pixel-yellow inline-block" />
          <span className="w-2 h-2 bg-pixel-crimson inline-block" />
          <span className="w-2 h-2 bg-pixel-white inline-block" />
        </div>
      </div>

      {/* Video Viewport */}
      <div className="relative aspect-video w-full bg-black overflow-hidden">
        {seekWarning && (
          <div className="absolute top-3 right-3 z-30 bg-pixel-crimson text-pixel-white px-3 py-1.5 border-2 border-pixel-white text-xs font-bold flex items-center gap-1.5">
            <Lock className="w-4 h-4" />
            <span>لا يمكن تقديم الفيديو قبل مشاهدته / No skipping ahead</span>
          </div>
        )}

        {videoType === "youtube" && ytId ? (
          <>
            <div ref={ytContainerRef} className="w-full h-full" />
            <div
              onClick={togglePlay}
              className="absolute inset-0 z-10 cursor-pointer"
            />
            {!isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play"
                className="absolute inset-0 z-10 m-auto w-16 h-16 bg-pixel-yellow border-4 border-pixel-black shadow-[4px_4px_0px_#DC143C] flex items-center justify-center hover:bg-pixel-crimson hover:text-pixel-white transition-colors"
              >
                <Play className="w-8 h-8 fill-current text-pixel-black" />
              </button>
            )}
          </>
        ) : (
          <video
            ref={videoRef}
            src={videoUrl}
            onClick={togglePlay}
            controlsList="nodownload"
            disablePictureInPicture
            onTimeUpdate={handleMp4TimeUpdate}
            onEnded={() => {
              const vid = videoRef.current;
              const dur = vid?.duration ? Math.round(vid.duration) : 100;
              setIsPlaying(false);
              if (!completedFiredRef.current) {
                completedFiredRef.current = true;
                onProgressUpdateRef.current(dur, dur, 100, true);
              }
            }}
            className="w-full h-full bg-black cursor-pointer"
          />
        )}
      </div>

      {/* Custom Bunny Cinema Controls with Quality & Speed */}
      <div
        dir="ltr"
        className="bg-pixel-black text-pixel-white px-2.5 sm:px-3 py-2.5 flex flex-wrap items-center gap-2 sm:gap-3 border-t-2 border-pixel-yellow"
      >
        <button
          type="button"
          onClick={togglePlay}
          className="bg-pixel-yellow text-pixel-black p-2 sm:p-1.5 border border-pixel-white hover:bg-pixel-crimson hover:text-pixel-white active:scale-95"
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
          className="flex-1 min-w-[100px] accent-pixel-yellow cursor-pointer"
        />

        <span className="text-[11px] font-pixel text-pixel-yellow">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        {/* Speed Selector */}
        <select
          value={speed}
          onChange={(e) => handleSpeedChange(Number(e.target.value))}
          aria-label="Playback Speed"
          className="bg-zinc-900 text-pixel-yellow border border-pixel-yellow/70 px-1.5 py-1 text-[11px] font-pixel cursor-pointer"
        >
          <option value={1}>1x</option>
          <option value={1.25}>1.25x</option>
          <option value={1.5}>1.5x</option>
          <option value={2}>2x</option>
        </select>

        {/* Quality Selector */}
        {videoType === "youtube" && (
          <select
            value={quality}
            onChange={(e) => handleQualityChange(e.target.value)}
            aria-label="Video Quality"
            className="bg-zinc-900 text-pixel-white border border-pixel-crimson px-1.5 py-1 text-[11px] font-pixel cursor-pointer"
          >
            <option value="default">Auto</option>
            <option value="hd1080">1080p</option>
            <option value="hd720">720p</option>
            <option value="large">480p</option>
            <option value="medium">360p</option>
          </select>
        )}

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
