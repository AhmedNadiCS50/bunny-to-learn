"use client";

import React, { useState } from "react";
import { QuizQuestion } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";

interface PixelQuestionNavigatorProps {
  questions: QuizQuestion[];
  answers: Record<string, number>;
  onAnswer: (questionId: string, optionIndex: number) => void;
  onSubmit: () => void;
  submitting?: boolean;
  submitLabel: string;
}

export function PixelQuestionNavigator({
  questions,
  answers,
  onAnswer,
  onSubmit,
  submitting = false,
  submitLabel,
}: PixelQuestionNavigatorProps) {
  const { lang } = useLanguage();
  const [currentIdx, setCurrentIdx] = useState(0);

  if (questions.length === 0) return null;

  const safeIdx = Math.min(currentIdx, questions.length - 1);
  const q = questions[safeIdx];
  const opts = lang === "ar" ? q.optionsAr : q.optionsEn;
  const answeredCount = questions.filter((item) => answers[item.id] !== undefined).length;
  const progressPct = Math.round(((safeIdx + 1) / questions.length) * 100);

  const PrevIcon = lang === "ar" ? ChevronRight : ChevronLeft;
  const NextIcon = lang === "ar" ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-4">
      {/* Progress & Question Counter */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black">
          <span>
            {lang === "ar"
              ? `سؤال ${safeIdx + 1} من ${questions.length}`
              : `Question ${safeIdx + 1} of ${questions.length}`}
          </span>
          <span className="text-pixel-crimson">
            {lang === "ar"
              ? `تم حل ${answeredCount} / ${questions.length}`
              : `Answered ${answeredCount} / ${questions.length}`}
          </span>
        </div>
        <div className="w-full h-3 bg-pixel-paper border-2 border-pixel-black p-0.5">
          <div
            className="h-full bg-pixel-yellow transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Number Pills */}
      <div className="flex flex-wrap gap-2">
        {questions.map((item, idx) => {
          const isCurrent = idx === safeIdx;
          const isAnswered = answers[item.id] !== undefined;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`w-9 h-9 border-2 border-pixel-black font-pixel text-xs font-black transition-transform active:scale-95 ${
                isCurrent
                  ? "bg-pixel-crimson text-pixel-white shadow-[2px_2px_0px_#111]"
                  : isAnswered
                  ? "bg-pixel-yellow text-pixel-black"
                  : "bg-pixel-paper text-pixel-black hover:bg-pixel-white"
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Active Question Card */}
      <div
        key={q.id}
        className="border-3 border-pixel-black bg-pixel-paper p-4 sm:p-5 space-y-4 shadow-[4px_4px_0px_#111]"
      >
        <p className="font-black text-base sm:text-lg leading-relaxed">
          <span className="inline-block bg-pixel-black text-pixel-yellow font-pixel text-xs px-2 py-0.5 me-2">
            Q{safeIdx + 1}
          </span>
          {lang === "ar" ? q.questionAr : q.questionEn}
        </p>

        <div className="grid sm:grid-cols-2 gap-3">
          {opts.map((opt, optIdx) => {
            const selected = answers[q.id] === optIdx;
            return (
              <label
                key={optIdx}
                className={`border-2 border-pixel-black p-3 text-sm font-bold cursor-pointer flex items-center gap-2.5 transition-colors ${
                  selected
                    ? "bg-pixel-yellow shadow-[3px_3px_0px_#111]"
                    : "bg-pixel-white hover:bg-pixel-yellow/30"
                }`}
              >
                <input
                  type="radio"
                  name={q.id}
                  checked={selected}
                  onChange={() => onAnswer(q.id, optIdx)}
                  className="accent-pixel-crimson w-4 h-4"
                />
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Navigation & Submit Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
            className="pixel-btn bg-pixel-white hover:bg-pixel-yellow px-4 py-2.5 text-xs sm:text-sm font-black flex items-center gap-1"
          >
            <PrevIcon className="w-4 h-4" />
            <span>{lang === "ar" ? "السابق" : "Previous"}</span>
          </button>

          <button
            type="button"
            disabled={safeIdx === questions.length - 1}
            onClick={() =>
              setCurrentIdx((prev) => Math.min(questions.length - 1, prev + 1))
            }
            className="pixel-btn bg-pixel-yellow hover:bg-pixel-crimson hover:text-pixel-white px-4 py-2.5 text-xs sm:text-sm font-black flex items-center gap-1"
          >
            <span>{lang === "ar" ? "التالي" : "Next"}</span>
            <NextIcon className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={onSubmit}
          className="pixel-btn bg-pixel-crimson text-pixel-white hover:bg-pixel-black px-6 py-2.5 text-xs sm:text-sm font-black flex items-center gap-1.5"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{submitLabel}</span>
        </button>
      </div>
    </div>
  );
}
