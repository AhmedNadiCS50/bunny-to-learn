"use client";

import React, { useEffect, useState } from "react";
import { doc, setDoc, updateDoc, increment } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ExamSubmission, LiveExam, UserProfile } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { Timer, CheckCircle2, Play, Clock } from "lucide-react";

interface LiveExamsSectionProps {
  profile: UserProfile;
  exams: LiveExam[];
  submissions: Record<string, ExamSubmission>;
  onRefresh: () => Promise<void>;
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return "00:00:00";
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

export function LiveExamsSection({
  profile,
  exams,
  submissions,
  onRefresh,
}: LiveExamsSectionProps) {
  const { t, lang } = useLanguage();
  const [now, setNow] = useState(0);
  const [activeExam, setActiveExam] = useState<LiveExam | null>(null);
  const [examEndAt, setExamEndAt] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);

  const submitExam = async (exam: LiveExam) => {
    if (!db || submitting) return;
    setSubmitting(true);
    try {
      let correct = 0;
      exam.questions.forEach((q) => {
        if (answers[q.id] === q.correctIndex) correct += 1;
      });
      const total = exam.questions.length || 1;
      const percent = Math.round((correct / total) * 100);
      const subId = `${exam.id}_${profile.uid}`;

      await setDoc(doc(db, "examSubmissions", subId), {
        id: subId,
        examId: exam.id,
        uid: profile.uid,
        studentName: profile.fullName,
        score: correct,
        total,
        percent,
        submittedAt: Date.now(),
      });

      await updateDoc(doc(db, "users", profile.uid), {
        xp: increment(percent >= 50 ? 150 : 40),
      }).catch(() => {});

      setActiveExam(null);
      setAnswers({});
      await onRefresh();
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const initId = setTimeout(() => setNow(Date.now()), 0);
    const timer = setInterval(() => {
      const currentNow = Date.now();
      setNow(currentNow);
      if (activeExam && examEndAt > 0 && currentNow >= examEndAt) {
        void submitExam(activeExam);
      }
    }, 1000);
    return () => {
      clearTimeout(initId);
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeExam, examEndAt]);

  if (activeExam) {
    const remaining = Math.max(0, examEndAt - now);
    return (
      <div className="bg-pixel-white pixel-box p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-pixel-black pb-4">
          <h2 className="text-xl sm:text-2xl font-black">
            {lang === "ar" ? activeExam.titleAr : activeExam.titleEn}
          </h2>
          <div className="bg-pixel-crimson text-pixel-white px-4 py-2 border-2 border-pixel-black font-pixel text-base flex items-center gap-2">
            <Timer className="w-5 h-5" />
            <span dir="ltr">{formatCountdown(remaining)}</span>
          </div>
        </div>

        <div className="space-y-4">
          {activeExam.questions.map((q, idx) => {
            const opts = lang === "ar" ? q.optionsAr : q.optionsEn;
            return (
              <div
                key={q.id}
                className="border-2 border-pixel-black bg-pixel-paper p-4 space-y-2"
              >
                <p className="font-extrabold text-sm">
                  {idx + 1}. {lang === "ar" ? q.questionAr : q.questionEn}
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {opts.map((opt, optIdx) => (
                    <label
                      key={optIdx}
                      className={`border-2 border-pixel-black p-2.5 text-sm font-bold cursor-pointer flex items-center gap-2 ${
                        answers[q.id] === optIdx
                          ? "bg-pixel-yellow"
                          : "bg-pixel-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === optIdx}
                        onChange={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => submitExam(activeExam)}
          disabled={submitting}
          className="pixel-btn bg-pixel-crimson text-pixel-white hover:bg-pixel-black px-6 py-3 font-black"
        >
          {submitting ? t.loading : t.submitQuiz}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black flex items-center gap-2">
        <Timer className="w-6 h-6 text-pixel-crimson" />
        <span>{t.liveExamsTitle}</span>
      </h2>

      {exams.length === 0 ? (
        <div className="bg-pixel-white pixel-box p-8 text-center font-bold">
          {lang === "ar"
            ? "لا توجد امتحانات مباشرة مجدولة حالياً."
            : "No live exams scheduled right now."}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {exams.map((exam) => {
            const sub = submissions[exam.id];
            const isUpcoming = now < exam.startsAt;
            const isOpen = now >= exam.startsAt && now <= exam.endsAt && exam.isActive;
            const countdownMs = isUpcoming
              ? exam.startsAt - now
              : isOpen
              ? exam.endsAt - now
              : 0;

            return (
              <div
                key={exam.id}
                className="bg-pixel-white pixel-box p-6 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-3 py-1 text-xs font-black border-2 border-pixel-black ${
                        sub
                          ? "bg-pixel-yellow"
                          : isOpen
                          ? "bg-pixel-crimson text-pixel-white"
                          : "bg-gray-200"
                      }`}
                    >
                      {sub
                        ? t.examSubmittedBadge
                        : isOpen
                        ? t.examOpenNow
                        : isUpcoming
                        ? t.examUpcoming
                        : t.examEnded}
                    </span>

                    <span className="text-xs font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{exam.durationMinutes} min</span>
                    </span>
                  </div>

                  <h3 className="text-xl font-black">
                    {lang === "ar" ? exam.titleAr : exam.titleEn}
                  </h3>
                  <p className="text-sm text-gray-700 font-semibold">
                    {lang === "ar" ? exam.descriptionAr : exam.descriptionEn}
                  </p>
                </div>

                {sub ? (
                  <div className="bg-pixel-paper border-2 border-pixel-black p-3 font-black text-sm flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <span>{t.quizResult}:</span>
                    </span>
                    <span className="text-pixel-crimson">
                      {sub.score}/{sub.total} ({sub.percent}%)
                    </span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(isUpcoming || isOpen) && (
                      <div className="bg-pixel-black text-pixel-yellow px-3 py-2 font-pixel text-sm flex items-center justify-between">
                        <span>{t.timeLeft}</span>
                        <span dir="ltr">{formatCountdown(countdownMs)}</span>
                      </div>
                    )}
                    <button
                      disabled={!isOpen}
                      onClick={() => {
                        setActiveExam(exam);
                        setExamEndAt(
                          Math.min(
                            exam.endsAt,
                            Date.now() + exam.durationMinutes * 60 * 1000
                          )
                        );
                      }}
                      className="w-full pixel-btn bg-pixel-yellow hover:bg-pixel-crimson hover:text-pixel-white py-3 font-black flex items-center justify-center gap-2"
                    >
                      <Play className="w-4 h-4" />
                      <span>{t.startExam}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
