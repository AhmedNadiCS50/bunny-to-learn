"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CourseSection } from "@/components/student/CourseSection";
import { LiveExamsSection } from "@/components/student/LiveExamsSection";
import { ResourcesSection } from "@/components/student/ResourcesSection";
import { SupportSection } from "@/components/student/SupportSection";
import { LeaderboardSection } from "@/components/student/LeaderboardSection";
import { ProfileSection } from "@/components/student/ProfileSection";
import { CommunitySection } from "@/components/student/CommunitySection";
import { PixelTvNewsBoard } from "@/components/student/PixelTvNewsBoard";
import { PixelBunnyLogo } from "@/components/PixelBunnyLogo";
import {
  AnnouncementItem,
  ExamSubmission,
  Lecture,
  LectureProgress,
  LiveExam,
  ResourceItem,
  SupportTicket,
  UserProfile,
} from "@/types/platform";
import {
  BookOpen,
  Timer,
  FolderOpen,
  LifeBuoy,
  Trophy,
  User,
  Sparkles,
  MessageSquare,
} from "lucide-react";

type TabKey =
  | "course"
  | "exams"
  | "resources"
  | "support"
  | "community"
  | "leaderboard"
  | "profile";

export default function StudentDashboardPage() {
  const { t, lang } = useLanguage();
  const { profile, loading, refreshProfile, signOut } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<TabKey>("course");
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, LectureProgress>>({});
  const [exams, setExams] = useState<LiveExam[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, ExamSubmission>>({});
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);

  const loadData = useCallback(async () => {
    if (!db || !profile) return;

    const [lecSnap, progSnap, examSnap, subSnap, resSnap, tkSnap, usrSnap, annSnap] =
      await Promise.all([
        getDocs(collection(db, "lectures")),
        getDocs(query(collection(db, "progress"), where("uid", "==", profile.uid))),
        getDocs(collection(db, "liveExams")),
        getDocs(
          query(collection(db, "examSubmissions"), where("uid", "==", profile.uid))
        ),
        getDocs(collection(db, "resources")),
        getDocs(
          query(collection(db, "supportTickets"), where("uid", "==", profile.uid))
        ),
        getDocs(collection(db, "users")),
        getDocs(collection(db, "announcements")).catch(() => null),
      ]);

    setLectures(
      lecSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Lecture, "id">) }))
    );

    const pMap: Record<string, LectureProgress> = {};
    progSnap.docs.forEach((d) => {
      const p = d.data() as LectureProgress;
      pMap[p.lectureId] = p;
    });
    setProgressMap(pMap);

    setExams(
      examSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LiveExam, "id">) }))
    );

    const sMap: Record<string, ExamSubmission> = {};
    subSnap.docs.forEach((d) => {
      const s = d.data() as ExamSubmission;
      sMap[s.examId] = s;
    });
    setSubmissions(sMap);

    setResources(
      resSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ResourceItem, "id">),
      }))
    );

    setTickets(
      tkSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SupportTicket, "id">),
      }))
    );

    setStudents(usrSnap.docs.map((d) => d.data() as UserProfile));
    if (annSnap) {
      setAnnouncements(
        annSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AnnouncementItem, "id">),
        }))
      );
    }
  }, [profile]);

  useEffect(() => {
    if (!loading) {
      if (!profile) {
        router.replace("/auth");
      } else if (!profile.onboardingComplete) {
        router.replace("/auth");
      } else {
        const id = setTimeout(() => {
          void loadData();
        }, 0);
        return () => clearTimeout(id);
      }
    }
  }, [loading, profile, router, loadData]);

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center font-black text-xl">
        {t.loading}
      </div>
    );
  }

  if (profile.isBanned) {
    return (
      <div className="min-h-screen flex flex-col pixel-grid-bg">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-pixel-white pixel-box p-8 text-center space-y-4">
            <h1 className="text-2xl font-black text-pixel-crimson">
              {lang === "ar" ? "تم حظر حسابك" : "Account Banned"}
            </h1>
            <p className="text-sm font-bold text-gray-700">
              {lang === "ar"
                ? "تم إيقاف وصولك إلى منصة Bunny To Learn بواسطة الإدارة. للتواصل: 01112441633"
                : "Your access to Bunny To Learn has been suspended by an administrator."}
            </p>
            <button
              onClick={signOut}
              className="pixel-btn bg-pixel-black text-pixel-yellow px-6 py-2.5 font-black text-sm"
            >
              {t.logout}
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const xp = profile.xp || 0;
  const level = Math.floor(xp / 100) + 1;
  const levelProgress = xp % 100;

  const tabs: { key: TabKey; label: string; icon: React.ElementType }[] = [
    { key: "course", label: t.tabCourse, icon: BookOpen },
    { key: "exams", label: t.tabExams, icon: Timer },
    { key: "resources", label: t.tabResources, icon: FolderOpen },
    { key: "support", label: t.tabSupport, icon: LifeBuoy },
    { key: "community", label: t.tabCommunity, icon: MessageSquare },
    { key: "leaderboard", label: t.tabLeaderboard, icon: Trophy },
    { key: "profile", label: t.tabProfile, icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col pixel-grid-bg">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Warning Banner if Admin issued a warning */}
        {(profile.warningsCount || 0) > 0 && (
          <div className="bg-pixel-crimson text-pixel-white pixel-box p-4 text-sm font-black flex flex-wrap items-center justify-between gap-2">
            <span>
              ⚠ {lang === "ar" ? "تنبيه من الإدارة" : "Admin Warning"} (
              {profile.warningsCount}):{" "}
              {profile.lastWarning ||
                (lang === "ar"
                  ? "يرجى الالتزام بقواعد المنصة."
                  : "Please follow platform rules.")}
            </span>
          </div>
        )}

        {/* 3D Pixel TV News Board above student name */}
        <PixelTvNewsBoard announcements={announcements} />

        {/* Welcome Banner */}
        <div className="relative bg-pixel-yellow pixel-box p-4 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          {/* Peeking Bunny popping out from top-right of yellow banner */}
          <div className="pointer-events-none hidden sm:block absolute -top-9 right-8">
            <PixelBunnyLogo size={46} animate />
          </div>
          <div className="flex items-center gap-3">
            {profile.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.photoURL}
                alt={profile.fullName}
                className="w-12 h-12 border-2 border-pixel-black object-cover"
              />
            ) : (
              <div className="w-12 h-12 bg-pixel-crimson text-pixel-white border-2 border-pixel-black flex items-center justify-center font-black text-lg">
                {profile.fullName?.[0] || "B"}
              </div>
            )}
            <div>
              <h1 className="text-lg sm:text-2xl font-black">
                {profile.fullName}
              </h1>
              <p className="text-xs font-bold text-pixel-black/80">
                {profile.track === "arabic" ? t.trackArabic : t.trackLanguages}
              </p>
            </div>
          </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="bg-pixel-white border-2 border-pixel-black px-3 py-1.5 shadow-[3px_3px_0px_#111] min-w-[140px]">
                <div className="flex items-center justify-between text-[11px] font-black mb-1">
                  <span className="font-pixel text-pixel-crimson">
                    LVL {String(level).padStart(2, "0")}
                  </span>
                  <span>{levelProgress}%</span>
                </div>
                <div className="w-full h-2 bg-pixel-paper border border-pixel-black">
                  <div
                    className="h-full bg-pixel-crimson transition-all duration-500"
                    style={{ width: `${levelProgress}%` }}
                  />
                </div>
              </div>

              <div className="bg-pixel-black text-pixel-yellow px-4 py-2 border-2 border-pixel-white font-pixel text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pixel-crimson" />
                <span>{xp} XP</span>
              </div>
            </div>
        </div>

        {/* 7 Navigation Tabs - Swipeable on Mobile, Wrapped on Tablet/Desktop */}
        <div className="flex overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap gap-2">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`pixel-btn shrink-0 whitespace-nowrap px-3.5 sm:px-4 py-2 sm:py-2.5 font-black text-xs sm:text-sm flex items-center gap-2 ${
                  active
                    ? "bg-pixel-crimson text-pixel-white"
                    : "bg-pixel-white text-pixel-black hover:bg-pixel-yellow"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Section */}
        {tab === "course" && (
          <CourseSection
            profile={profile}
            lectures={lectures}
            progressMap={progressMap}
            onRefresh={async () => {
              await refreshProfile();
              await loadData();
            }}
          />
        )}

        {tab === "exams" && (
          <LiveExamsSection
            profile={profile}
            exams={exams}
            submissions={submissions}
            onRefresh={async () => {
              await refreshProfile();
              await loadData();
            }}
          />
        )}

        {tab === "resources" && <ResourcesSection resources={resources} />}

        {tab === "support" && (
          <SupportSection
            profile={profile}
            tickets={tickets}
            onRefresh={loadData}
          />
        )}

        {tab === "community" && <CommunitySection profile={profile} />}

        {tab === "leaderboard" && (
          <LeaderboardSection students={students} currentUid={profile.uid} />
        )}

        {tab === "profile" && (
          <ProfileSection profile={profile} onRefresh={refreshProfile} />
        )}
      </main>

      <Footer />
    </div>
  );
}
