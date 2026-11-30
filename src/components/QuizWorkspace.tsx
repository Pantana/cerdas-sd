"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CheckCheck } from "lucide-react";
import QuestionRenderer from "@/components/QuestionRenderer";
import type {
  QuizQuestionWithVisual,
  QuizSessionPayload,
  StudentAnswerValue,
  StudentSubmissionItem,
} from "@/types/agents";

interface QuizWorkspaceProps {
  session: QuizSessionPayload;
  onBackToMaterial: () => void;
  onSubmitQuiz: (answers: StudentSubmissionItem[]) => void;
}

function isQuestionAnswered(
  q: QuizQuestionWithVisual,
  val: StudentAnswerValue | undefined
): boolean {
  if (!val) return false;
  if (q.format === "matching") {
    if (typeof val !== "object" || Array.isArray(val)) return false;
    const expected = q.matchingPairs?.length ?? 0;
    return expected > 0 && Object.keys(val).length >= expected;
  }
  return typeof val === "string" && val.trim().length > 0;
}

export default function QuizWorkspace({
  session,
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
    <div className="space-y-5 pb-20 sm:pb-6">
      {/* Progress Bar Atas */}
      <div className="card-soft p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center justify-between sm:justify-start gap-3">
          <button
            type="button"
            onClick={onBackToMaterial}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sky-700 bg-skysoft hover:bg-sky-100 px-3 py-2 rounded-xl transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            Lihat Materi
          </button>
          <span className="text-xs sm:text-sm font-extrabold text-slate-700">
            Terjawab {answeredCount} / {questions.length} Soal
          </span>
        </div>

        <div className="flex-1 sm:max-w-xs flex items-center gap-2.5">
          <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 rounded-full transition-all duration-300"
              style={{ width: `${Math.max(progressPercent, 8)}%` }}
            />
          </div>
          <span className="text-xs font-extrabold text-emerald-700 w-9 text-right">
            {progressPercent}%
          </span>
        </div>
      </div>

      {/* Layout Adaptif: 1 Kolom di HP Android, 2 Kolom (Soal + Peta Nomor) di Laptop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-4">
          <QuestionRenderer
            question={activeQuestion}
            questionIndex={currentIndex}
            value={answersMap[activeQuestion.id]}
            onChange={handleAnswerChange}
          />

          {/* Navigasi Desktop */}
          <div className="hidden sm:flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="btn-touch inline-flex items-center gap-2 px-5 bg-white border-2 border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
              Sebelumnya
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={handleFinish}
                className="btn-touch inline-flex items-center gap-2 px-7 bg-emerald-500 hover:bg-emerald-600 text-white shadow-playful-mint"
              >
                <CheckCheck className="w-5 h-5" />
                Kumpulkan & Lihat Rapor
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                }
                className="btn-touch inline-flex items-center gap-2 px-6 bg-sky-500 hover:bg-sky-600 text-white shadow-playful-sky"
              >
                Soal Berikutnya
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Peta Nomor Soal (Tampil di samping pada Laptop, di bawah pada HP) */}
        <aside className="lg:col-span-4 card-soft p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-800">
              Peta Soal
            </h3>
            <span className="text-xs font-bold text-slate-500">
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
                  onClick={() => setCurrentIndex(idx)}
                  className={`min-h-[44px] rounded-xl font-display font-bold text-sm border-2 transition-all ${
                    isCurrent
                      ? "bg-sky-500 border-sky-600 text-white shadow-playful-sky"
                      : answered
                        ? "bg-emerald-100 border-emerald-300 text-emerald-900"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:border-sky-300"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 space-y-1">
            <p className="font-semibold text-slate-600">
              Topik: {session.syllabus.mainTopic}
            </p>
            <p>
              Kompetensi aktif: <strong>{activeQuestion.competencyName}</strong>
            </p>
          </div>
        </aside>
      </div>

      {/* Sticky Bottom Action Bar khusus Mobile Android (Ramah Ibu Jari) */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t-2 border-slate-100 p-3 flex items-center gap-2.5">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          className="btn-touch px-4 bg-slate-100 text-slate-700 border border-slate-200"
          aria-label="Soal sebelumnya"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={handleFinish}
            className="btn-touch flex-1 flex items-center justify-center gap-2 bg-emerald-500 text-white shadow-playful-mint text-base"
          >
            <CheckCheck className="w-5 h-5" />
            Kumpulkan & Rapor
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
            }
            className="btn-touch flex-1 flex items-center justify-center gap-2 bg-sky-500 text-white shadow-playful-sky text-base"
          >
            Lanjut Soal {currentIndex + 2}
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
