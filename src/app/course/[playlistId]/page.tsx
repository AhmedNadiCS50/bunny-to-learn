"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CourseSection } from "@/components/student/CourseSection";
import { Lecture, LectureProgress, Playlist } from "@/types/platform";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";

function DedicatedCourseContent() {
  const params = useParams<{ playlistId: string }>();
  const playlistId = params?.playlistId || "general";
  const { t, lang } = useLanguage();
  const { profile, loading, refreshProfile } = useAuth();
  const router = useRouter();

  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, LectureProgress>>({});

  const loadCourseData = useCallback(async () => {
    if (!db || !profile) return;
    const [plSnap, lecSnap, progSnap] = await Promise.all([
      getDocs(collection(db, "playlists")).catch(() => null),
      getDocs(collection(db, "lectures")),
      getDocs(query(collection(db, "progress"), where("uid", "==", profile.uid))),
    ]);

    if (plSnap) {
      setPlaylists(
        plSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Playlist, "id">),
        }))
      );
    }
    setLectures(
      lecSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Lecture, "id">),
      }))
    );
    const pMap: Record<string, LectureProgress> = {};
    progSnap.docs.forEach((d) => {
      const p = d.data() as LectureProgress;
      pMap[p.lectureId] = p;
    });
    setProgressMap(pMap);
  }, [profile]);

  useEffect(() => {
    if (!loading) {
      if (!profile || !profile.onboardingComplete) {
        router.replace("/auth");
      } else {
        const id = setTimeout(() => {
          void loadCourseData();
        }, 0);
        return () => clearTimeout(id);
      }
    }
  }, [loading, profile, router, loadCourseData]);

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center font-black text-xl">
        {t.loading}
      </div>
    );
  }

  const currentPlaylist = playlists.find((p) => p.id === playlistId);
  const courseTitle =
    playlistId === "general"
      ? lang === "ar"
        ? "الكورس الأساسي / عام"
        : "General Course"
      : currentPlaylist
      ? lang === "ar"
        ? currentPlaylist.titleAr
        : currentPlaylist.titleEn
      : lang === "ar"
      ? "صفحة الكورس"
      : "Course Page";

  const BackArrow = lang === "ar" ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-screen flex flex-col pixel-grid-bg">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-6 pb-20 space-y-6">
        {/* Course Header & Back Button */}
        <div className="bg-pixel-yellow pixel-box overflow-hidden">
          <div className="flex flex-col sm:flex-row">
            {currentPlaylist?.thumbnailUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentPlaylist.thumbnailUrl}
                alt={courseTitle}
                className="w-full sm:w-52 h-36 sm:h-auto object-cover border-b-3 sm:border-b-0 sm:border-e-3 border-pixel-black shrink-0"
              />
            )}
            <div className="flex-1 p-4 sm:p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-pixel-crimson text-pixel-white p-2.5 border-2 border-pixel-black">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-black text-pixel-crimson uppercase block">
                    {lang === "ar" ? "صفحة الكورس المخصصة" : "Dedicated Course"}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-black">{courseTitle}</h1>
                  {(lang === "ar"
                    ? currentPlaylist?.descriptionAr
                    : currentPlaylist?.descriptionEn) && (
                    <p className="text-xs sm:text-sm font-bold text-pixel-black/80 mt-1 max-w-xl">
                      {lang === "ar"
                        ? currentPlaylist?.descriptionAr
                        : currentPlaylist?.descriptionEn}
                    </p>
                  )}
                </div>
              </div>

              <Link
                href="/dashboard"
                className="pixel-btn bg-pixel-black text-pixel-yellow hover:bg-pixel-crimson hover:text-pixel-white px-4 py-2.5 text-xs sm:text-sm font-black flex items-center gap-2"
              >
                <BackArrow className="w-4 h-4" />
                <span>
                  {lang === "ar" ? "العودة للوحة الطالب" : "Back to Dashboard"}
                </span>
              </Link>
            </div>
          </div>
        </div>

        <CourseSection
          profile={profile}
          playlists={playlists}
          lectures={lectures}
          progressMap={progressMap}
          lockedPlaylistId={playlistId}
          onRefresh={async () => {
            await refreshProfile();
            await loadCourseData();
          }}
        />
      </main>

      <Footer />
    </div>
  );
}

export default function DedicatedCoursePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center font-black text-xl">
          Loading...
        </div>
      }
    >
      <DedicatedCourseContent />
    </Suspense>
  );
}
