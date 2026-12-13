"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { doc, setDoc, updateDoc, increment } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  Lecture,
  LectureProgress,
  Playlist,
  UserProfile,
} from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { ProtectedVideoPlayer } from "@/components/ProtectedVideoPlayer";
import { PixelQuestionNavigator } from "@/components/student/PixelQuestionNavigator";
import { PixelBunnyLogo } from "@/components/PixelBunnyLogo";
import {
  Lock,
  Unlock,
  CheckCircle2,
  PlayCircle,
  HelpCircle,
  FileUp,
  Award,
  AlertCircle,
  ListVideo,
  ChevronDown,
} from "lucide-react";

interface CourseSectionProps {
  profile: UserProfile;
  playlists: Playlist[];
  lectures: Lecture[];
  progressMap: Record<string, LectureProgress>;
  onRefresh: () => Promise<void>;
  lockedPlaylistId?: string;
}

const getNow = () => Date.now();

export function CourseSection({
  profile,
  playlists,
  lectures,
  progressMap,
  onRefresh,
  lockedPlaylistId,
}: CourseSectionProps) {
  const { t, lang } = useLanguage();
  const sortedPlaylists = [...playlists].sort((a, b) => a.order - b.order);
  const hasGeneralLectures = lectures.some((l) => !l.playlistId);
  const firstPlaylistWithLectures = sortedPlaylists.find((pl) =>
    lectures.some((l) => l.playlistId === pl.id)
  );

  const [selectedPlaylistId] = useState<string>(
    firstPlaylistWithLectures?.id ||
      (hasGeneralLectures ? "__general__" : sortedPlaylists[0]?.id || "__general__")
  );

  const effectivePlaylistId = lockedPlaylistId
    ? lockedPlaylistId
    : selectedPlaylistId === "__general__" ||
      sortedPlaylists.some((p) => p.id === selectedPlaylistId)
    ? selectedPlaylistId
    : sortedPlaylists[0]?.id || "__general__";

  const filteredLectures = lockedPlaylistId
    ? lockedPlaylistId === "general" || lockedPlaylistId === "__general__"
      ? lectures.filter((l) => !l.playlistId)
      : lectures.filter((l) => l.playlistId === lockedPlaylistId)
    : sortedPlaylists.length === 0
    ? lectures
    : effectivePlaylistId === "__general__"
    ? lectures.filter((l) => !l.playlistId)
    : lectures.filter((l) => l.playlistId === effectivePlaylistId);

  const sortedLectures = [...filteredLectures].sort((a, b) => a.order - b.order);

  const [selectedId, setSelectedId] = useState<string>(
    sortedLectures[0]?.id || ""
  );
  const [isCourseOpen, setIsCourseOpen] = useState(true);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizFeedback, setQuizFeedback] = useState<string>("");
  const [assignmentUrl, setAssignmentUrl] = useState("");
  const [assignmentNotes, setAssignmentNotes] = useState("");
  const [assignmentFileData, setAssignmentFileData] = useState("");
  const [assignmentFileName, setAssignmentFileName] = useState("");
  const [savingAssignment, setSavingAssignment] = useState(false);
  const awardedVideoXpRef = useRef<Set<string>>(new Set());
  const awardedQuizXpRef = useRef<Set<string>>(new Set());

  const lectureHasAssignment = (lec: Lecture) =>
    lec.hasAssignment !== false &&
    Boolean(lec.assignmentPromptAr?.trim() || lec.assignmentPromptEn?.trim());

  const isLectureUnlocked = (index: number): boolean => {
    if (index === 0) return true;
    const prev = sortedLectures[index - 1];
    if (!prev) return false;
    const prevProg = progressMap[prev.id];
    if (!prevProg) return false;
    const quizOk = prev.quiz.length === 0 || prevProg.quizPassed;
    const assignOk =
      !lectureHasAssignment(prev) || prevProg.assignmentStatus === "approved";
    return prevProg.videoCompleted && quizOk && assignOk;
  };

  const selectedIndex = sortedLectures.findIndex((l) => l.id === selectedId);
  const activeLecture =
    sortedLectures[selectedIndex >= 0 ? selectedIndex : 0] || null;
  const activeProg = activeLecture ? progressMap[activeLecture.id] : undefined;
  const activeUnlocked =
    selectedIndex >= 0 ? isLectureUnlocked(selectedIndex) : true;

  const handleVideoProgress = async (
    watchedSeconds: number,
    durationSeconds: number,
    watchPercent: number,
    completed: boolean
  ) => {
    if (!db || !activeLecture) return;
    const progId = `${profile.uid}_${activeLecture.id}`;
    const existing = progressMap[activeLecture.id];

    const shouldAwardXp =
      completed &&
      !existing?.videoCompleted &&
      !awardedVideoXpRef.current.has(activeLecture.id);

    if (shouldAwardXp) {
      awardedVideoXpRef.current.add(activeLecture.id);
    }

    await setDoc(
      doc(db, "progress", progId),
      {
        id: progId,
        uid: profile.uid,
        lectureId: activeLecture.id,
        lectureOrder: activeLecture.order,
        watchedSeconds: Math.max(
          watchedSeconds,
          existing?.watchedSeconds || 0
        ),
        durationSeconds,
        watchPercent: Math.max(watchPercent, existing?.watchPercent || 0),
        videoCompleted: existing?.videoCompleted || completed,
        quizScore: existing?.quizScore || 0,
        quizPassed: existing?.quizPassed || false,
        quizAttempts: existing?.quizAttempts || 0,
        assignmentStatus: existing?.assignmentStatus || "pending_submission",
        updatedAt: getNow(),
      },
      { merge: true }
    );

    if (shouldAwardXp) {
      await updateDoc(doc(db, "users", profile.uid), {
        xp: increment(50),
      }).catch(() => {});
      await onRefresh();
    }
  };

  const submitQuizAnswers = async () => {
    if (!db || !activeLecture) return;
    const total = activeLecture.quiz.length;
    if (total === 0) return;

    let correct = 0;
    activeLecture.quiz.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });

    const score = Math.round((correct / total) * 100);
    const passed = score >= 80;
    const progId = `${profile.uid}_${activeLecture.id}`;
    const existing = progressMap[activeLecture.id];

    const shouldAwardQuizXp =
      passed &&
      !existing?.quizPassed &&
      !awardedQuizXpRef.current.has(activeLecture.id);

    if (shouldAwardQuizXp) {
      awardedQuizXpRef.current.add(activeLecture.id);
    }

    await setDoc(
      doc(db, "progress", progId),
      {
        id: progId,
        uid: profile.uid,
        lectureId: activeLecture.id,
        lectureOrder: activeLecture.order,
        watchedSeconds: existing?.watchedSeconds || 0,
        durationSeconds: existing?.durationSeconds || 0,
        watchPercent: existing?.watchPercent || 0,
        videoCompleted: existing?.videoCompleted || false,
        quizScore: Math.max(score, existing?.quizScore || 0),
        quizPassed: existing?.quizPassed || passed,
        quizAttempts: (existing?.quizAttempts || 0) + 1,
        assignmentStatus: existing?.assignmentStatus || "pending_submission",
        updatedAt: getNow(),
      },
      { merge: true }
    );

    if (shouldAwardQuizXp) {
      await updateDoc(doc(db, "users", profile.uid), {
        xp: increment(100),
      }).catch(() => {});
    }

    setQuizFeedback(
      `${t.quizResult}: ${score}% — ${passed ? t.quizPassedMsg : t.quizFailedMsg}`
    );
    await onRefresh();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 450 * 1024) {
      alert(
        lang === "ar"
          ? "الحد الأقصى للملف المباشر 450 كيلوبايت. للملفات الكبيرة ارفعها على Google Drive وضع الرابط."
          : "Max direct file size is 450KB. For larger files, upload to Google Drive and paste the link."
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAssignmentFileName(file.name);
      setAssignmentFileData(String(reader.result || ""));
    };
    reader.readAsDataURL(file);
  };

  const handleAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !activeLecture) return;
    if (!assignmentUrl.trim() && !assignmentFileData) return;

    setSavingAssignment(true);
    try {
      const progId = `${profile.uid}_${activeLecture.id}`;
      const existing = progressMap[activeLecture.id];

      await setDoc(
        doc(db, "progress", progId),
        {
          id: progId,
          uid: profile.uid,
          lectureId: activeLecture.id,
          lectureOrder: activeLecture.order,
          watchedSeconds: existing?.watchedSeconds || 0,
          durationSeconds: existing?.durationSeconds || 0,
          watchPercent: existing?.watchPercent || 0,
          videoCompleted: existing?.videoCompleted || false,
          quizScore: existing?.quizScore || 0,
          quizPassed: existing?.quizPassed || false,
          quizAttempts: existing?.quizAttempts || 0,
          assignmentUrl: assignmentUrl.trim(),
          assignmentFileName,
          assignmentFileData,
          assignmentNotes: assignmentNotes.trim(),
          assignmentStatus: "submitted",
          submittedAt: Date.now(),
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      await onRefresh();
    } finally {
      setSavingAssignment(false);
    }
  };

  if (lectures.length === 0) {
    return (
      <div className="bg-pixel-white pixel-box p-10 text-center space-y-3">
        <PlayCircle className="w-12 h-12 mx-auto text-pixel-crimson" />
        <p className="text-lg font-extrabold">
          {lang === "ar"
            ? "لم يقم الأدمن بإضافة محاضرات بعد. ترقب البداية قريباً!"
            : "No lectures have been added yet. Stay tuned!"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Playlists / Courses Switcher - Dedicated Course Pages */}
      {!lockedPlaylistId && sortedPlaylists.length > 0 && (
        <div className="bg-pixel-white pixel-box p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-black text-base">
              <ListVideo className="w-5 h-5 text-pixel-crimson" />
              <span>
                {lang === "ar"
                  ? "اختر الكورس الذي تريد دراسته:"
                  : "Choose Your Course / Playlist:"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsCourseOpen((prev) => !prev)}
              className="pixel-btn bg-pixel-paper hover:bg-pixel-yellow px-3 py-1.5 text-xs font-black flex items-center gap-1.5"
            >
              <span>
                {isCourseOpen
                  ? lang === "ar"
                    ? "طي الكورسات"
                    : "Collapse"
                  : lang === "ar"
                  ? "فتح الكورسات"
                  : "Expand"}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-300 ${
                  isCourseOpen ? "rotate-180" : "rotate-0"
                }`}
              />
            </button>
          </div>
          <div
            className={`grid transition-all duration-300 ease-in-out ${
              isCourseOpen
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            {sortedPlaylists.map((pl) => {
              const plLectures = lectures.filter((l) => l.playlistId === pl.id);
              const count = plLectures.length;
              const doneCount = plLectures.filter((l) => {
                const p = progressMap[l.id];
                if (!p) return false;
                const qOk = l.quiz.length === 0 || p.quizPassed;
                const aOk = !lectureHasAssignment(l) || p.assignmentStatus === "approved";
                return p.videoCompleted && qOk && aOk;
              }).length;

              return (
                <Link
                  key={pl.id}
                  href={`/course/${pl.id}`}
                  className="pixel-btn bg-pixel-white hover:bg-pixel-yellow text-pixel-black overflow-hidden flex flex-col justify-between group"
                >
                  <div className="relative">
                    {pl.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={pl.thumbnailUrl}
                        alt={lang === "ar" ? pl.titleAr : pl.titleEn}
                        className="w-full h-36 object-cover border-b-3 border-pixel-black group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-36 bg-pixel-yellow border-b-3 border-pixel-black flex flex-col items-center justify-center gap-1 font-pixel text-xs text-pixel-crimson">
                        <PixelBunnyLogo size={42} animate={false} />
                        <span>BUNNY COURSE</span>
                      </div>
                    )}
                    <span className="absolute top-2 start-2 bg-pixel-black text-pixel-yellow border-2 border-pixel-black px-2 py-0.5 text-[10px] font-pixel shadow-[2px_2px_0px_#DC143C]">
                      #{pl.order}
                    </span>
                    <span className="absolute bottom-2 end-2 bg-pixel-crimson text-pixel-white border-2 border-pixel-black px-2 py-0.5 text-[10px] font-black shadow-[2px_2px_0px_#111]">
                      {doneCount}/{count} ✓
                    </span>
                  </div>
                  <div className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="block text-base sm:text-lg font-black leading-tight">
                          {lang === "ar" ? pl.titleAr : pl.titleEn}
                        </span>
                        {(lang === "ar" ? pl.descriptionAr : pl.descriptionEn) && (
                          <span className="block text-xs font-bold text-gray-600 line-clamp-2 mt-0.5">
                            {lang === "ar" ? pl.descriptionAr : pl.descriptionEn}
                          </span>
                        )}
                        <span className="block text-xs font-bold text-gray-600 mt-0.5">
                          {count} {lang === "ar" ? "محاضرات" : "Lectures"} •{" "}
                          <span className="text-pixel-crimson">
                            {doneCount}/{count}{" "}
                            {lang === "ar" ? "مكتملة" : "Done"}
                          </span>
                        </span>
                      </div>
                      <span className="px-3 py-1.5 text-xs font-black border-2 border-pixel-black bg-pixel-crimson text-pixel-white shrink-0">
                        {lang === "ar" ? "دخول" : "Open"}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-pixel-paper border-2 border-pixel-black p-0.5">
                      <div
                        className="h-full bg-pixel-crimson transition-all duration-500"
                        style={{
                          width: `${count ? Math.round((doneCount / count) * 100) : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
            {hasGeneralLectures && (() => {
              const genLectures = lectures.filter((l) => !l.playlistId);
              const genCount = genLectures.length;
              return (
                <Link
                  href="/course/general"
                  className="pixel-btn bg-pixel-white hover:bg-pixel-yellow text-pixel-black overflow-hidden flex flex-col justify-between"
                >
                  <div className="w-full h-28 bg-pixel-paper border-b-3 border-pixel-black flex items-center justify-center font-pixel text-lg text-pixel-black">
                    GENERAL
                  </div>
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-base sm:text-lg font-black">
                        {lang === "ar" ? "الكورس الأساسي / عام" : "General Course"}
                      </span>
                      <span className="text-xs font-bold text-gray-600">
                        {genCount} {lang === "ar" ? "محاضرات" : "Lectures"}
                      </span>
                    </div>
                    <span className="px-3 py-1.5 text-xs font-black border-2 border-pixel-black bg-pixel-crimson text-pixel-white shrink-0">
                      {lang === "ar" ? "دخول الكورس" : "Open"}
                    </span>
                  </div>
                </Link>
              );
            })()}
          </div>
            </div>
          </div>
        </div>
      )}

      {(lockedPlaylistId || sortedPlaylists.length === 0) && (
      <div
        key={effectivePlaylistId}
        className="grid lg:grid-cols-12 gap-6 animate-[fadeSlideIn_0.3s_ease-out]"
      >
      {/* Lectures Sidebar */}
      <div className="lg:col-span-4 space-y-3">
        <h2 className="text-lg font-black bg-pixel-yellow px-4 py-2.5 pixel-box-sm">
          {t.lecturesList} ({sortedLectures.length})
        </h2>

        <div className="space-y-3">
          {sortedLectures.map((lec, idx) => {
            const unlocked = isLectureUnlocked(idx);
            const prog = progressMap[lec.id];
            const completed =
              prog?.videoCompleted &&
              (lec.quiz.length === 0 || prog?.quizPassed) &&
              (!lectureHasAssignment(lec) ||
                prog?.assignmentStatus === "approved");
            const isSelected = activeLecture?.id === lec.id;

            return (
              <button
                key={lec.id}
                onClick={() => {
                  setSelectedId(lec.id);
                  setQuizFeedback("");
                  setAnswers({});
                }}
                className={`w-full text-start p-4 pixel-btn flex items-start justify-between gap-3 ${
                  isSelected
                    ? "bg-pixel-yellow"
                    : unlocked
                    ? "bg-pixel-white"
                    : "bg-gray-200 opacity-80"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-pixel text-xs bg-pixel-black text-pixel-white px-2 py-0.5">
                      #{lec.order}
                    </span>
                    <span className="font-extrabold text-sm">
                      {lang === "ar" ? lec.titleAr : lec.titleEn}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-gray-700">
                    {t.watchProgress}: {prog?.watchPercent || 0}% •{" "}
                    {prog?.quizPassed
                      ? `Quiz ${prog.quizScore}%`
                      : "Quiz Pending"}
                  </div>
                </div>

                {completed ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                ) : unlocked ? (
                  <Unlock className="w-5 h-5 text-pixel-crimson shrink-0" />
                ) : (
                  <Lock className="w-5 h-5 text-pixel-black shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Lecture Area */}
      <div className="lg:col-span-8 space-y-6">
        {activeLecture && !activeUnlocked ? (
          <div className="bg-pixel-white pixel-box p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-pixel-crimson text-pixel-white border-3 border-pixel-black mx-auto flex items-center justify-center">
              <Lock className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black">{t.lockedLecture}</h3>
            <p className="font-bold text-gray-700 max-w-md mx-auto">
              {lang === "ar"
                ? "يجب إكمال المحاضرة السابقة بالكامل (مشاهدة الفيديو 100% + اجتياز الكويز 80% + تصحيح وموافقة الأدمن على الواجب) لفتح هذه المحاضرة."
                : "Complete the previous lecture (100% video watch + 80% quiz + Admin assignment approval) to unlock this lecture."}
            </p>
          </div>
        ) : activeLecture ? (
          <>
            {/* Video Player Card */}
            <div className="bg-pixel-white pixel-box p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl sm:text-2xl font-black">
                  {lang === "ar" ? activeLecture.titleAr : activeLecture.titleEn}
                </h2>
                <span className="bg-pixel-yellow border-2 border-pixel-black px-3 py-1 text-xs font-black">
                  {t.watchProgress}: {activeProg?.watchPercent || 0}%
                </span>
              </div>

              <p className="text-sm text-gray-700 font-semibold">
                {lang === "ar"
                  ? activeLecture.descriptionAr
                  : activeLecture.descriptionEn}
              </p>

              <ProtectedVideoPlayer
                videoUrl={activeLecture.videoUrl}
                videoType={activeLecture.videoType}
                studentName={profile.fullName}
                studentPhone={profile.phone}
                studentEmail={profile.email}
                initialWatchedSeconds={activeProg?.watchedSeconds || 0}
                alreadyCompleted={activeProg?.videoCompleted || false}
                onProgressUpdate={handleVideoProgress}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={activeProg?.videoCompleted}
                  onClick={() =>
                    handleVideoProgress(
                      activeProg?.watchedSeconds || 100,
                      activeProg?.durationSeconds || 100,
                      100,
                      true
                    )
                  }
                  className={`pixel-btn px-5 py-2.5 font-black text-sm flex items-center gap-2 ${
                    activeProg?.videoCompleted
                      ? "bg-pixel-yellow text-pixel-black"
                      : "bg-pixel-crimson text-pixel-white hover:bg-pixel-black"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {activeProg?.videoCompleted
                      ? lang === "ar"
                        ? "تمت المشاهدة بنجاح ✓"
                        : "Watched ✓"
                      : lang === "ar"
                      ? "تم المشاهدة"
                      : "Mark as Watched"}
                  </span>
                </button>
              </div>

              {/* 3-Step Unlock Checklist */}
              <div className="bg-pixel-paper border-2 border-pixel-black p-4 space-y-2">
                <p className="font-black text-sm">{t.unlockRequirements}</p>
                <div className="grid sm:grid-cols-3 gap-2 text-xs font-bold">
                  <div
                    className={`p-2 border-2 border-pixel-black flex items-center gap-2 ${
                      activeProg?.videoCompleted
                        ? "bg-pixel-yellow"
                        : "bg-pixel-white"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{t.reqVideo}</span>
                  </div>
                  <div
                    className={`p-2 border-2 border-pixel-black flex items-center gap-2 ${
                      activeProg?.quizPassed
                        ? "bg-pixel-yellow"
                        : "bg-pixel-white"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{t.reqQuiz}</span>
                  </div>
                  <div
                    className={`p-2 border-2 border-pixel-black flex items-center gap-2 ${
                      !lectureHasAssignment(activeLecture) ||
                      activeProg?.assignmentStatus === "approved"
                        ? "bg-pixel-yellow"
                        : "bg-pixel-white"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      {lectureHasAssignment(activeLecture)
                        ? t.reqAssignment
                        : lang === "ar"
                        ? "لا يوجد واجب لهذه المحاضرة ✓"
                        : "No assignment required ✓"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quiz Card */}
            <div className="bg-pixel-white pixel-box p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-pixel-crimson" />
                  <span>{t.takeQuiz}</span>
                </h3>
                {activeProg?.quizPassed && (
                  <span className="bg-pixel-yellow border-2 border-pixel-black px-3 py-1 text-xs font-black flex items-center gap-1">
                    <Award className="w-4 h-4" />
                    <span>{activeProg.quizScore}%</span>
                  </span>
                )}
              </div>

              {!activeProg?.videoCompleted ? (
                <div className="bg-pixel-paper border-2 border-pixel-black p-4 text-sm font-bold flex items-center gap-2">
                  <Lock className="w-4 h-4 text-pixel-crimson" />
                  <span>
                    {lang === "ar"
                      ? "شاهد الفيديو بالكامل أولاً لفتح الكويز."
                      : "Watch the full video first to unlock the quiz."}
                  </span>
                </div>
              ) : activeLecture.quiz.length === 0 ? (
                <p className="text-sm font-bold text-gray-600">
                  {lang === "ar"
                    ? "لا يوجد كويز لهذه المحاضرة."
                    : "No quiz for this lecture."}
                </p>
              ) : (
                <div className="space-y-4">
                  <PixelQuestionNavigator
                    questions={activeLecture.quiz}
                    answers={answers}
                    onAnswer={(qId, optIdx) =>
                      setAnswers((prev) => ({ ...prev, [qId]: optIdx }))
                    }
                    onSubmit={submitQuizAnswers}
                    submitLabel={t.submitQuiz}
                  />

                  {quizFeedback && (
                    <div
                      className={`p-3 border-2 border-pixel-black font-bold text-sm ${
                        activeProg?.quizPassed
                          ? "bg-pixel-yellow text-pixel-black"
                          : "bg-pixel-crimson text-pixel-white"
                      }`}
                    >
                      {quizFeedback}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Assignment Submission Card */}
            {lectureHasAssignment(activeLecture) && (
            <div className="bg-pixel-white pixel-box p-4 sm:p-6 space-y-4">
              <h3 className="text-lg font-black flex items-center gap-2">
                <FileUp className="w-5 h-5 text-pixel-crimson" />
                <span>{t.assignmentSection}</span>
              </h3>

              <p className="text-sm font-bold bg-pixel-paper border-2 border-pixel-black p-3">
                {lang === "ar"
                  ? activeLecture.assignmentPromptAr
                  : activeLecture.assignmentPromptEn}
              </p>

              {activeProg?.assignmentStatus && (
                <div
                  className={`p-3 border-2 border-pixel-black text-sm font-bold flex items-center gap-2 ${
                    activeProg.assignmentStatus === "approved"
                      ? "bg-pixel-yellow"
                      : activeProg.assignmentStatus === "needs_revision"
                      ? "bg-pixel-crimson text-pixel-white"
                      : "bg-pixel-paper"
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    {activeProg.assignmentStatus === "approved"
                      ? t.assignmentApproved
                      : activeProg.assignmentStatus === "submitted"
                      ? t.assignmentSubmitted
                      : activeProg.assignmentStatus === "needs_revision"
                      ? t.assignmentRevision
                      : t.assignmentPending}
                  </span>
                </div>
              )}

              {activeProg?.adminFeedback && (
                <div className="bg-pixel-black text-pixel-yellow p-3 text-sm font-bold">
                  {t.adminFeedback}: {activeProg.adminFeedback}
                  {activeProg.adminGrade !== undefined &&
                    ` (${activeProg.adminGrade}/100)`}
                </div>
              )}

              {!activeProg?.quizPassed ? (
                <div className="bg-pixel-paper border-2 border-pixel-black p-4 text-sm font-bold flex items-center gap-2">
                  <Lock className="w-4 h-4 text-pixel-crimson" />
                  <span>
                    {lang === "ar"
                      ? "اجتز الكويز بنسبة 80% أولاً لتتمكن من تسليم الواجب."
                      : "Pass the quiz (80%+) first to unlock assignment submission."}
                  </span>
                </div>
              ) : (
                <form onSubmit={handleAssignmentSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-extrabold mb-1">
                      {t.assignmentLinkOrFile}
                    </label>
                    <input
                      type="url"
                      dir="ltr"
                      placeholder="https://drive.google.com/... or https://github.com/..."
                      value={assignmentUrl}
                      onChange={(e) => setAssignmentUrl(e.target.value)}
                      className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-semibold"
                    />
                  </div>

                  <div>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="text-xs font-bold"
                    />
                    {assignmentFileName && (
                      <p className="text-xs font-bold text-pixel-crimson mt-1">
                        Attached: {assignmentFileName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold mb-1">
                      {t.assignmentNotes}
                    </label>
                    <textarea
                      rows={2}
                      value={assignmentNotes}
                      onChange={(e) => setAssignmentNotes(e.target.value)}
                      className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-semibold"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingAssignment}
                    className="pixel-btn bg-pixel-yellow hover:bg-pixel-crimson hover:text-pixel-white px-6 py-3 font-black text-sm"
                  >
                    {savingAssignment ? t.loading : t.submitAssignmentBtn}
                  </button>
                </form>
              )}
            </div>
            )}
          </>
        ) : null}
      </div>
    </div>
      )}
    <style jsx>{`
      @keyframes fadeSlideIn {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `}</style>
    </div>
  );
}
