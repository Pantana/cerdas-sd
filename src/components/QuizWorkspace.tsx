"use client";

import React, { useState } from "react";
import { ArrowLeft, BookOpen, CheckCheck } from "lucide-react";
import QuestionRenderer from "@/components/QuestionRenderer";
import type {
  QuizQuestionWithVisual,
  QuizSessionPayload,
  StudentAnswerValue,
  StudentSubmissionItem,
} from "@/types/agents";

interface QuizWorkspaceProps {
  session: QuizSessionPayload;
  isLoadingVisuals?: boolean;
  onBackToMaterial: () => void;
  onSubmitQuiz: (answers: StudentSubmissionItem[]) => void;
}

function isQuestionAnswered(
  q: QuizQuestionWithVisual,
  val: StudentAnswerValue | undefined
): boolean {
  if (!val) return false;
  if (q.format === "matching" && q.matchingPairs && q.matchingPairs.length > 0) {
    if (typeof val !== "object" || Array.isArray(val)) return false;
    return Object.keys(val).length >= q.matchingPairs.length;
  }
  return typeof val === "string" && val.trim().length > 0;
}

export default function QuizWorkspace({
  session,
  isLoadingVisuals = false,
  onBackToMaterial,
  onSubmitQuiz,
}: QuizWorkspaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersMap, setAnswersMap] = useState<Record<string, StudentAnswerValue>>({});

  const questions = session.questions;
  const activeQuestion = questions[currentIndex];
  const answeredCount = questions.filter((q) =>
    isQuestionAnswered(q, answersMap[q.id])
  ).length;
  const progressPercent = Math.round((answeredCount / questions.length) * 100);
  const isLast = currentIndex === questions.length - 1;

  const handleAnswerChange = (val: StudentAnswerValue) => {
    setAnswersMap((prev) => ({
      ...prev,
      [activeQuestion.id]: val,
    }));
  };

  const handleFinish = () => {
    const submissions: StudentSubmissionItem[] = questions.map((q) => ({
      questionId: q.id,
      answer: answersMap[q.id] ?? "",
    }));
    onSubmitQuiz(submissions);
  };

  return (
    <div className="space-y-5 pb-24 sm:pb-6">
      {/* Progress Bar Atas */}
      <div className="card-soft p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center justify-between sm:justify-start gap-3">
          <button
            type="button"
            onClick={onBackToMaterial}
            className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-extrabold text-sky-900 bg-skysoft hover:bg-sky-200 border border-sky-300 px-3.5 py-2 rounded-xl"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            Lihat Materi
          </button>
          <span className="text-xs sm:text-sm font-extrabold text-slate-900">
            Terjawab {answeredCount} / {questions.length} Soal
          </span>
        </div>

        <div className="flex-1 sm:max-w-xs flex items-center gap-2.5">
          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progres pengerjaan soal"
            className="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-emerald-700 rounded-full transition-all duration-200"
              style={{ width: `${Math.max(progressPercent, 8)}%` }}
            />
          </div>
          <span className="text-xs font-extrabold text-emerald-900 w-9 text-right">
            {progressPercent}%
          </span>
        </div>
      </div>

      {/* Layout Adaptif: 1 Kolom di HP Android, 2 Kolom di Laptop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-4">
          <QuestionRenderer
            question={activeQuestion}
            questionIndex={currentIndex}
            value={answersMap[activeQuestion.id]}
            isLoadingVisuals={isLoadingVisuals}
            onChange={handleAnswerChange}
          />

          {/* Navigasi Desktop */}
          <div className="hidden sm:flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="btn-touch inline-flex items-center gap-2 px-5 bg-white border-2 border-slate-300 text-slate-900 hover:bg-slate-100"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Sebelumnya
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={handleFinish}
                className="btn-touch inline-flex items-center gap-2 px-7 bg-emerald-700 hover:bg-emerald-800 text-white shadow-playful-mint"
              >
                <CheckCheck className="w-5 h-5" aria-hidden="true" />
                Kumpulkan &amp; Lihat Rapor
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                }
                className="btn-touch inline-flex items-center gap-2 px-6 bg-sky-700 hover:bg-sky-800 text-white shadow-playful-sky"
              >
                Lanjut ke Soal {currentIndex + 2}
              </button>
            )}
          </div>
        </div>

        {/* Peta Nomor Soal */}
        <aside className="lg:col-span-4 card-soft p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">
              Peta Soal
            </h2>
            <span className="text-xs font-bold text-slate-700">
              Sesi #{session.sessionNumber}
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-4 gap-2">
            {questions.map((q, idx) => {
              const answered = isQuestionAnswered(q, answersMap[q.id]);
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  aria-label={`Buka soal ${idx + 1}${answered ? ", sudah dijawab" : ""}`}
                  aria-current={isCurrent ? "step" : undefined}
                  onClick={() => setCurrentIndex(idx)}
                  className={`min-h-[44px] rounded-xl font-display font-bold text-sm border-2 transition-colors ${
                    isCurrent
                      ? "bg-sky-700 border-sky-800 text-white shadow-playful-sky"
                      : answered
                        ? "bg-mintsoft border-emerald-500 text-emerald-950"
                        : "bg-slate-50 border-slate-300 text-slate-900 hover:border-sky-600"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-200 text-xs text-slate-700 space-y-1">
            <p className="font-semibold text-slate-900">
              Topik: {session.syllabus.mainTopic}
            </p>
            <p>
              Kompetensi aktif: <strong>{activeQuestion.competencyName}</strong>
            </p>
          </div>
        </aside>
      </div>

      {/* Sticky Bottom Action Bar khusus Mobile Android (solid, tanpa blur) */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t-2 border-slate-200 p-3 flex items-center gap-2.5">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          className="btn-touch px-4 bg-slate-100 text-slate-900 border-2 border-slate-300"
          aria-label="Soal sebelumnya"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={handleFinish}
            className="btn-touch flex-1 flex items-center justify-center gap-2 bg-emerald-700 text-white shadow-playful-mint text-base"
          >
            <CheckCheck className="w-5 h-5" aria-hidden="true" />
            Kumpulkan &amp; Rapor
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
            }
            className="btn-touch flex-1 flex items-center justify-center gap-2 bg-sky-700 text-white shadow-playful-sky text-base"
          >
            Lanjut Soal {currentIndex + 2}
          </button>
        )}
      </div>
    </div>
  );
}
