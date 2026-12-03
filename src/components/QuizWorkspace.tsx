"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, CheckCheck, Printer, RotateCcw } from "lucide-react";
import QuestionRenderer from "@/components/QuestionRenderer";
import PrintableWorksheet from "@/components/PrintableWorksheet";
import {
  ExamSideDecorations,
  ExamSubjectSidebarArt,
  SUBJECT_CARD_THEMES,
  SubjectIconSvg,
} from "@/components/SubjectVisualAssets";
import type {
  QuizQuestionWithVisual,
  QuizSessionPayload,
  StudentAnswerValue,
  StudentSubmissionItem,
} from "@/types/agents";

interface QuizWorkspaceProps {
  session: QuizSessionPayload;
  studentName?: string;
  isLoadingVisuals?: boolean;
  onBackToMaterial: () => void;
  onCancelWrongClass?: () => void;
  onSubmitQuiz: (answers: StudentSubmissionItem[]) => void;
}

function isQuestionAnswered(
  q: QuizQuestionWithVisual,
  val: StudentAnswerValue | undefined
): boolean {
  if (!val) return false;
  const format = q.format ?? q.type ?? "multiple_choice";
  if (format === "matching" && q.matchingPairs && q.matchingPairs.length > 0) {
    if (typeof val !== "object" || Array.isArray(val)) return false;
    return Object.keys(val).length >= q.matchingPairs.length;
  }
  return typeof val === "string" && val.trim().length > 0;
}

export default function QuizWorkspace({
  session,
  studentName,
  isLoadingVisuals = false,
  onBackToMaterial,
  onCancelWrongClass,
  onSubmitQuiz,
}: QuizWorkspaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersMap, setAnswersMap] = useState<Record<string, StudentAnswerValue>>({});
  const [showPrintPanel, setShowPrintPanel] = useState(false);
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);
  const [confirmExitWrongClass, setConfirmExitWrongClass] = useState(false);

  useEffect(() => {
    if (!confirmExitWrongClass) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmExitWrongClass(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmExitWrongClass]);

  const questions = session.questions;
  const activeQuestion = questions[currentIndex];
  const answeredCount = questions.filter((q) =>
    isQuestionAnswered(q, answersMap[q.id])
  ).length;
  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);
  const markerPercent =
    questions.length <= 1
      ? 100
      : Math.round((currentIndex / (questions.length - 1)) * 100);
  const isLast = currentIndex === questions.length - 1;
  const subjectTheme =
    SUBJECT_CARD_THEMES[session.subject] ?? SUBJECT_CARD_THEMES.Matematika;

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
    <>
      <ExamSideDecorations subject={session.subject} />

      <div className="no-print relative z-10 space-y-3 pb-20 sm:pb-3">
        {/* Progress Bar Bergerak & Kontrol Atas Ringkas (Minim Scroll, Tenang, Tanpa Maskot/Suara) */}
        <div className={`card-soft px-3 py-2.5 sm:px-3.5 sm:py-2.5 space-y-2 border-2 ${subjectTheme.cardBorder}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
              <span
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-2.5 py-1 rounded-xl border text-xs font-extrabold ${subjectTheme.cardBg} ${subjectTheme.cardBorder} ${subjectTheme.accentText}`}
              >
                <SubjectIconSvg subject={session.subject} className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-[150px] sm:max-w-none">{session.subject}</span>
                <span className="opacity-75">· {session.schoolTrack} Kls {session.grade}</span>
              </span>

              <button
                type="button"
                onClick={onBackToMaterial}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-extrabold text-sky-900 bg-skysoft hover:bg-sky-200 border border-sky-300 px-2.5 sm:px-3 py-1.5 rounded-xl"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Materi</span>
              </button>
              <button
                type="button"
                aria-expanded={showPrintPanel}
                onClick={() => setShowPrintPanel((prev) => !prev)}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-extrabold text-slate-900 bg-white hover:bg-slate-100 border-2 border-slate-400 px-2.5 sm:px-3 py-1.5 rounded-xl"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cetak</span>
              </button>
              {onCancelWrongClass && (
                <button
                  type="button"
                  onClick={() => {
                    if (answeredCount === 0) {
                      onCancelWrongClass();
                    } else {
                      setConfirmExitWrongClass((prev) => !prev);
                    }
                  }}
                  className="inline-flex items-center gap-1 min-h-[44px] text-xs font-extrabold text-amber-950 bg-white hover:bg-amber-50 border-2 border-amber-500 px-2.5 py-1.5 rounded-xl"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Salah Kelas?</span>
                  <span className="sm:hidden">Ganti</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 shrink-0">
              <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white">
                Soal {currentIndex + 1} / {questions.length}
              </span>
              <span className="text-emerald-900">
                ({answeredCount} terjawab)
              </span>
            </div>
          </div>

          {/* Progress Bar Bergerak Ringkas menuju Garis Finis / Piala */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 py-1.5">
              <div
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Progres soal: Soal ${currentIndex + 1} dari ${questions.length}`}
                className="h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300"
              >
                <div
                  className="h-full bg-emerald-700 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${Math.max(progressPercent, 8)}%` }}
                />
              </div>
              {/* Ikon Roket Mini Bergerak Mulus */}
              <div
                aria-hidden="true"
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-300 ease-out pointer-events-none"
                style={{ left: `clamp(12px, ${markerPercent}%, calc(100% - 12px))` }}
              >
                <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow-sm">
                  <circle cx="14" cy="14" r="12" fill="#0369A1" stroke="#FFFFFF" strokeWidth="2" />
                  <path
                    d="M19.5 14L10.5 9.5L12.5 14L10.5 18.5L19.5 14Z"
                    fill="#FDE047"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* Ikon Piala / Garis Finis */}
            <div
              aria-hidden="true"
              title="Garis Finis"
              className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                isLast
                  ? "bg-amber-300 border-amber-600"
                  : "bg-sunny border-amber-400"
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
                <path
                  d="M7 4H17V10C17 12.8 14.8 15 12 15C9.2 15 7 12.8 7 10V4Z"
                  fill="#F59E0B"
                  stroke="#78350F"
                  strokeWidth="1.8"
                />
                <path
                  d="M7 6H4V8C4 9.7 5.3 11 7 11M17 6H20V8C20 9.7 18.7 11 17 11"
                  stroke="#78350F"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M12 15V19M8.5 19H15.5"
                  stroke="#78350F"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {confirmExitWrongClass && onCancelWrongClass && (
            <div
              role="alert"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-amber-300 bg-sunny/80 rounded-xl p-3"
            >
              <p className="text-xs sm:text-sm font-bold text-slate-900">
                Keluar dari latihan <strong>{session.schoolTrack} Kelas {session.grade}</strong> dan
                ganti kelas? Nilai sesi ini tidak akan disimpan ke rapor.
              </p>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmExitWrongClass(false)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white border-2 border-slate-400 text-slate-900 text-xs font-extrabold hover:bg-slate-100"
                >
                  Lanjut Kerjakan
                </button>
                <button
                  type="button"
                  onClick={onCancelWrongClass}
                  className="min-h-[44px] px-3.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-extrabold"
                >
                  Ya, Ganti Kelas
                </button>
              </div>
            </div>
          )}

          {showPrintPanel && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-200 bg-slate-50 rounded-xl p-3">
              <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAnswerKey}
                  onChange={(e) => setIncludeAnswerKey(e.target.checked)}
                  className="w-4 h-4 accent-sky-700 rounded"
                />
                <span>Sertakan Lembar Kunci Jawaban di halaman terpisah</span>
              </label>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-touch inline-flex items-center justify-center gap-2 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm shrink-0"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                Cetak / Simpan PDF
              </button>
            </div>
          )}
        </div>

      {/* Layout Adaptif Minim Scroll: 1 Kolom di HP Android, 2 Kolom di Laptop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        <div className="lg:col-span-8 space-y-3">
          <QuestionRenderer
            question={activeQuestion}
            questionIndex={currentIndex}
            subject={session.subject}
            value={answersMap[activeQuestion.id]}
            isLoadingVisuals={isLoadingVisuals}
            onChange={handleAnswerChange}
          />

          {/* Navigasi Desktop */}
          <div className="hidden sm:flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="btn-touch inline-flex items-center gap-2 px-4 bg-white border-2 border-slate-300 text-slate-900 hover:bg-slate-100 text-sm"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Sebelumnya
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={handleFinish}
                className="btn-touch inline-flex items-center gap-2 px-6 bg-emerald-700 hover:bg-emerald-800 text-white shadow-playful-mint text-sm"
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
                className="btn-touch inline-flex items-center gap-2 px-5 bg-sky-700 hover:bg-sky-800 text-white shadow-playful-sky text-sm"
              >
                Lanjut ke Soal {currentIndex + 2}
              </button>
            )}
          </div>
        </div>

        {/* Peta Nomor Soal + Dekorasi Mapel di Area Kosong Bawah Sidebar (Desktop) */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <aside className={`card-soft p-3.5 space-y-2.5 border-2 ${subjectTheme.cardBorder}`}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm sm:text-base font-bold text-slate-900">
                Peta Soal
              </h2>
              <span className="text-xs font-bold text-slate-700">
                Sesi #{session.sessionNumber}
              </span>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-1.5">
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

            <div className="pt-2 border-t border-slate-200 text-xs text-slate-700 space-y-0.5">
              <p className="font-semibold text-slate-900 leading-snug">
                Topik: {session.syllabus.mainTopic}
              </p>
              <p className="leading-snug">
                Kompetensi: <strong>{activeQuestion.competencyName}</strong>
              </p>
            </div>
          </aside>

          <ExamSubjectSidebarArt subject={session.subject} />
        </div>
      </div>

      {/* Sticky Bottom Action Bar khusus Mobile Android (ringkas & solid) */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t-2 border-slate-200 px-3 py-2 flex items-center gap-2">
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

      {/* Lembar Cetak Latihan Soal (Hanya tampil saat @media print) */}
      <PrintableWorksheet
        session={session}
        studentName={studentName}
        includeAnswerKey={includeAnswerKey}
      />
    </>
  );
}
