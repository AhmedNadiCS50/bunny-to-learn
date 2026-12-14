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
import { getLevelInfo } from "@/lib/levels";
import {
  AnnouncementItem,
  ExamSubmission,
  Lecture,
  LectureProgress,
  LiveExam,
  PlatformNotification,
  Playlist,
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
  Menu,
  GraduationCap,
  ClipboardCheck,
  FileCheck2,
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
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, LectureProgress>>({});
  const [exams, setExams] = useState<LiveExam[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, ExamSubmission>>({});
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [pinnedNotifs, setPinnedNotifs] = useState<PlatformNotification[]>([]);

  const loadData = useCallback(async () => {
    if (!db || !profile) return;

    const [lecSnap, progSnap, examSnap, subSnap, resSnap, tkSnap, usrSnap, annSnap, notifSnap, plSnap] =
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
        getDocs(collection(db, "notifications")).catch(() => null),
        getDocs(collection(db, "playlists")).catch(() => null),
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
    if (notifSnap) {
      setPinnedNotifs(
        notifSnap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PlatformNotification, "id">),
          }))
          .filter((n) => n.isPinned)
          .sort((a, b) => b.createdAt - a.createdAt)
      );
    }
    if (plSnap) {
      setPlaylists(
        plSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Playlist, "id">),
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
  const { level, progressPercent: levelProgress } = getLevelInfo(xp);

  const lectureHasAssignment = (lec: Lecture) =>
    lec.hasAssignment !== false &&
    Boolean(lec.assignmentPromptAr?.trim() || lec.assignmentPromptEn?.trim());

  const completedLectures = lectures.filter((lec) => {
    const p = progressMap[lec.id];
    if (!p) return false;
    const quizOk = lec.quiz.length === 0 || p.quizPassed;
    const assignOk = !lectureHasAssignment(lec) || p.assignmentStatus === "approved";
    return p.videoCompleted && quizOk && assignOk;
  }).length;
  const totalLectures = lectures.length;
  const quizzesPassed = Object.values(progressMap).filter((p) => p.quizPassed).length;
  const projectsApproved = Object.values(progressMap).filter(
    (p) => p.assignmentStatus === "approved"
  ).length;
  const overallProgress = totalLectures
    ? Math.round((completedLectures / totalLectures) * 100)
    : 0;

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

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-5 sm:py-8 pb-24 md:pb-8 space-y-5 sm:space-y-6">
        {/* Pinned / Upcoming Release Notifications */}
        {pinnedNotifs.map((n) => (
          <div
            key={n.id}
            className="bg-pixel-black text-pixel-white border-3 border-pixel-yellow shadow-[4px_4px_0px_#DC143C] px-4 py-3 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2.5">
              <span className="bg-pixel-crimson text-pixel-white px-2 py-0.5 text-[10px] font-black shrink-0 animate-pixel-pulse">
                {n.type === "upcoming"
                  ? lang === "ar"
                    ? "⏰ قريباً"
                    : "⏰ UPCOMING"
                  : n.type === "new"
                  ? lang === "ar"
                    ? "🔥 جديد"
                    : "🔥 NEW"
                  : lang === "ar"
                  ? "📌 مثبت"
                  : "📌 PINNED"}
              </span>
              <span className="font-black text-sm text-pixel-yellow">
                {lang === "ar" ? n.titleAr : n.titleEn}
              </span>
            </div>
            {(n.messageAr || n.messageEn) && (
              <p className="text-xs font-bold text-gray-200">
                {lang === "ar" ? n.messageAr : n.messageEn}
              </p>
            )}
          </div>
        ))}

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

        {/* Welcome / Hero Banner */}
        <div className="relative bg-pixel-yellow pixel-box p-4 sm:p-6 space-y-4">
          {/* Peeking Bunny popping out from top-right of yellow banner */}
          <div className="pointer-events-none hidden sm:block absolute -top-9 end-8">
            <PixelBunnyLogo size={46} animate />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {profile.photoURL ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.photoURL}
                  alt={profile.fullName}
                  className="w-14 h-14 border-3 border-pixel-black object-cover shrink-0 shadow-[3px_3px_0px_#111]"
                />
              ) : (
                <div className="w-14 h-14 bg-pixel-crimson text-pixel-white border-3 border-pixel-black flex items-center justify-center font-black text-xl shrink-0 shadow-[3px_3px_0px_#111]">
                  {profile.fullName?.[0] || "B"}
                </div>
              )}
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 bg-pixel-black text-pixel-yellow text-[10px] font-black px-2 py-0.5 mb-1">
                  <Sparkles className="w-3 h-3 text-pixel-crimson" />
                  {lang === "ar" ? "أهلاً بعودتك" : "WELCOME BACK"}
                </span>
                <h1 className="text-lg sm:text-2xl font-black truncate">
                  {profile.fullName}
                </h1>
                <p className="text-xs font-bold text-pixel-black/80">
                  {profile.track === "arabic" ? t.trackArabic : t.trackLanguages} •{" "}
                  {lang === "ar" ? "المستوى" : "Level"} {level}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 w-full lg:w-auto">
              <div className="bg-pixel-white border-2 border-pixel-black px-3 py-2 shadow-[3px_3px_0px_#111]">
                <div className="flex items-center justify-between text-[11px] font-black mb-1.5">
                  <span className="font-pixel text-pixel-crimson">
                    LVL {String(level).padStart(2, "0")}
                  </span>
                  <span>{levelProgress}%</span>
                </div>
                <div className="w-full h-2.5 bg-pixel-paper border border-pixel-black p-0.5">
                  <div
                    className="h-full bg-pixel-crimson transition-all duration-500"
                    style={{ width: `${levelProgress}%` }}
                  />
                </div>
              </div>

              <div className="bg-pixel-black text-pixel-yellow border-2 border-pixel-white px-3 py-2 shadow-[3px_3px_0px_#DC143C] flex flex-col justify-between">
                <span className="text-[10px] font-black text-pixel-white/80">
                  {lang === "ar" ? "نقاط الخبرة" : "Total XP"}
                </span>
                <span className="font-pixel text-xl flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-pixel-crimson" />
                  {xp}
                </span>
              </div>
            </div>
          </div>

          {/* Overall curriculum progress */}
          <div className="bg-pixel-white border-2 border-pixel-black shadow-[3px_3px_0px_#111] p-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-black">
              <span className="flex items-center gap-1.5 min-w-0">
                <GraduationCap className="w-4 h-4 text-pixel-crimson shrink-0" />
                <span className="truncate">
                  {lang === "ar"
                    ? "تقدمك الكلي في المنهج"
                    : "Overall Curriculum Progress"}
                </span>
              </span>
              <span className="font-pixel text-pixel-crimson shrink-0">
                {overallProgress}%
              </span>
            </div>
            <div className="w-full h-3 bg-pixel-paper border-2 border-pixel-black p-0.5">
              <div
                className="h-full bg-pixel-crimson transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
            <p className="text-[11px] font-bold text-gray-700">
              {completedLectures}/{totalLectures}{" "}
              {lang === "ar" ? "محاضرة مكتملة" : "lectures completed"} •{" "}
              {quizzesPassed} {lang === "ar" ? "كويز ناجح" : "quizzes passed"} •{" "}
              {projectsApproved}{" "}
              {lang === "ar" ? "مشروع معتمد" : "projects approved"}
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: lang === "ar" ? "محاضرات مكتملة" : "Lectures Done",
              value: `${completedLectures}/${totalLectures}`,
              icon: BookOpen,
              card: "bg-pixel-white",
              iconBox: "bg-pixel-yellow text-pixel-black",
              labelClass: "text-gray-600",
            },
            {
              label: lang === "ar" ? "كويزات ناجحة" : "Quizzes Passed",
              value: `${quizzesPassed}`,
              icon: ClipboardCheck,
              card: "bg-pixel-yellow",
              iconBox: "bg-pixel-black text-pixel-yellow",
              labelClass: "text-pixel-black/80",
            },
            {
              label: lang === "ar" ? "مشاريع معتمدة" : "Projects Approved",
              value: `${projectsApproved}`,
              icon: FileCheck2,
              card: "bg-pixel-white",
              iconBox: "bg-pixel-crimson text-pixel-white",
              labelClass: "text-gray-600",
            },
            {
              label: lang === "ar" ? "امتحانات مجدولة" : "Scheduled Exams",
              value: `${exams.length}`,
              icon: Timer,
              card: "bg-pixel-crimson text-pixel-white",
              iconBox: "bg-pixel-yellow text-pixel-black",
              labelClass: "text-pixel-white/90",
            },
          ].map((tile) => {
            const Icon = tile.icon;
            return (
              <div
                key={tile.label}
                className={`${tile.card} pixel-box-sm p-3 flex items-center gap-3`}
              >
                <div
                  className={`${tile.iconBox} border-2 border-pixel-black p-2 shrink-0`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p
                    className={`text-[10px] sm:text-xs font-bold truncate ${tile.labelClass}`}
                  >
                    {tile.label}
                  </p>
                  <p className="text-lg sm:text-xl font-pixel font-black leading-tight">
                    {tile.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 7 Navigation Tabs - Desktop/Tablet */}
        <div className="hidden md:block sticky top-[60px] sm:top-[72px] z-30 -mx-3 sm:-mx-4 px-3 sm:px-4 py-2 bg-pixel-paper/95 backdrop-blur-sm border-b-2 border-pixel-black/10">
          <div className="flex flex-wrap gap-2">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setTab(item.key)}
                  className={`pixel-btn shrink-0 whitespace-nowrap px-4 py-2.5 font-black text-sm flex items-center gap-2 ${
                    active
                      ? "bg-pixel-crimson text-pixel-white"
                      : "bg-pixel-white text-pixel-black hover:bg-pixel-yellow"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {item.key === "course" && totalLectures > 0 && (
                    <span
                      className={`font-pixel text-[10px] px-1.5 py-0.5 border ${
                        active
                          ? "bg-pixel-black text-pixel-yellow border-pixel-yellow"
                          : "bg-pixel-yellow text-pixel-black border-pixel-black"
                      }`}
                    >
                      {completedLectures}/{totalLectures}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Section */}
        {tab === "course" && (
          <CourseSection
            profile={profile}
            playlists={playlists}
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

      {/* Native Mobile App Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-pixel-white border-t-4 border-pixel-black shadow-[0_-4px_12px_rgba(0,0,0,0.12)] pb-[env(safe-area-inset-bottom)]">
        {mobileMoreOpen && (
          <div className="bg-pixel-paper border-b-3 border-pixel-black p-3 space-y-2">
            <p className="text-[10px] font-black text-pixel-crimson uppercase">
              {lang === "ar" ? "المزيد من الأقسام" : "More Sections"}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "resources" as TabKey, label: t.tabResources, icon: FolderOpen },
                { key: "support" as TabKey, label: t.tabSupport, icon: LifeBuoy },
                { key: "profile" as TabKey, label: t.tabProfile, icon: User },
              ].map((item) => {
                const Icon = item.icon;
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => {
                      setTab(item.key);
                      setMobileMoreOpen(false);
                    }}
                    className={`pixel-btn py-2.5 px-2 font-black text-[11px] flex flex-col items-center gap-1 ${
                      active
                        ? "bg-pixel-crimson text-pixel-white"
                        : "bg-pixel-white text-pixel-black"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="truncate max-w-full">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-5 gap-1 p-1.5">
          {[
            { key: "course" as TabKey, label: t.tabCourse, icon: BookOpen },
            { key: "exams" as TabKey, label: t.tabExams, icon: Timer },
            { key: "community" as TabKey, label: t.tabCommunity, icon: MessageSquare },
            { key: "leaderboard" as TabKey, label: t.tabLeaderboard, icon: Trophy },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setTab(item.key);
                  setMobileMoreOpen(false);
                }}
                className={`py-1.5 px-1 border-2 font-black text-[10px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? "bg-pixel-yellow border-pixel-black text-pixel-black"
                    : "border-transparent text-pixel-black"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-pixel-crimson" : ""}`} />
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            );
          })}

          <button
            onClick={() => setMobileMoreOpen((prev) => !prev)}
            className={`py-1.5 px-1 border-2 font-black text-[10px] flex flex-col items-center justify-center gap-0.5 ${
              mobileMoreOpen ||
              tab === "resources" ||
              tab === "support" ||
              tab === "profile"
                ? "bg-pixel-crimson border-pixel-black text-pixel-white"
                : "border-transparent text-pixel-black"
            }`}
          >
            <Menu className="w-4 h-4" />
            <span>{lang === "ar" ? "المزيد" : "More"}</span>
          </button>
        </div>
      </nav>

      <div className="hidden md:block">
        <Footer />
      </div>
    </div>
  );
}
