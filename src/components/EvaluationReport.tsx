"use client";

import React, { useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Home,
  RefreshCw,
  Rocket,
  Sparkles,
  Star,
  Target,
  Users,
  XCircle,
} from "lucide-react";
import type { EvaluationReportOutput, GradeLevel, SubjectName } from "@/types/agents";

interface EvaluationReportProps {
  report: EvaluationReportOutput;
  grade: GradeLevel;
  subject: SubjectName;
  sessionNumber: number;
  onStartAdaptiveNext: () => void;
  onBackHome: () => void;
}

const MASTERY_STYLE = {
  mahir: {
    label: "Mahir",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    bar: "bg-emerald-500",
  },
  mulai_berkembang: {
    label: "Mulai Berkembang",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    bar: "bg-amber-400",
  },
  belum_menguasai: {
    label: "Perlu Dilatih",
    badge: "bg-rose-100 text-rose-800 border-rose-200",
    bar: "bg-rose-400",
  },
};

export default function EvaluationReport({
  report,
  grade,
  subject,
  sessionNumber,
  onStartAdaptiveNext,
  onBackHome,
}: EvaluationReportProps) {
  const [openReviewId, setOpenReviewId] = useState<string | null>(
    report.questionReviews[0]?.questionId ?? null
  );

  return (
    <div className="space-y-6 pb-10 animate-pop-in">
      {/* 1. Kartu Skor & Apresiasi Ramah Anak */}
      <section className="rounded-3xl bg-gradient-to-br from-sunny via-white to-mintsoft border-2 border-amber-200 p-6 sm:p-8 shadow-playful text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-amber-700 border border-amber-200">
          <Award className="w-4 h-4 text-amber-500" />
          Rapor Analisis Agent 4 • Sesi #{sessionNumber}
        </div>

        {/* Bintang 1-3 */}
        <div className="flex items-center justify-center gap-2.5">
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`w-10 h-10 sm:w-12 sm:h-12 transition-transform ${
                n <= report.starRating
                  ? "text-amber-400 fill-amber-400 scale-110"
                  : "text-slate-200 fill-slate-100"
              }`}
            />
          ))}
        </div>

        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {report.badgeTitle}
          </h1>
          <div className="mt-2 inline-flex items-baseline gap-2 bg-white/90 px-5 py-2 rounded-2xl border border-slate-200">
            <span className="font-display text-4xl font-bold text-sky-600">
              {report.score}
            </span>
            <span className="text-sm font-bold text-slate-500">
              / 100 ({report.correctCount} dari {report.totalQuestions} benar)
            </span>
          </div>
        </div>

        <p className="text-sm sm:text-base font-semibold text-slate-700 max-w-2xl mx-auto">
          {report.kidFriendlySummary}
        </p>
      </section>

      {/* 2. CTA Utama: Feedback Loop Adaptif ke Sesi Berikutnya */}
      <section className="rounded-3xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white p-5 sm:p-6 shadow-playful space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-100">
              <RefreshCw className="w-3.5 h-3.5" />
              Feedback Loop Aktif: Agent 4 → Agent 2 & Agent 3
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              Rencana Latihan Sesi #{sessionNumber + 1}:{" "}
              {report.feedbackForAgent3.recommendedActionLabel}
            </h2>
            <p className="text-xs sm:text-sm text-sky-100 max-w-2xl">
              Mode materi berikutnya:{" "}
              <strong className="uppercase">{report.feedbackForAgent2.mode}</strong> •
              Tingkat soal:{" "}
              <strong className="uppercase">{report.feedbackForAgent3.nextDifficulty}</strong>{" "}
              • Fokus:{" "}
              <strong>
                {report.feedbackForAgent3.targetCompetencies.join(", ")}
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onStartAdaptiveNext}
            className="btn-touch shrink-0 flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-900 px-6 py-3.5 text-base shadow-playful-amber"
          >
            <Rocket className="w-5 h-5" />
            Mulai Sesi Adaptif #{sessionNumber + 1}
          </button>
        </div>

        {/* Ringkasan Transparan Feedback Payload */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="rounded-2xl bg-white/10 p-3.5 text-xs sm:text-sm">
            <div className="font-extrabold text-amber-200 mb-1">
              Saran untuk Agent 2 (Materi)
            </div>
            <p className="text-sky-50">{report.feedbackForAgent2.preferredApproach}</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3.5 text-xs sm:text-sm">
            <div className="font-extrabold text-amber-200 mb-1">
              Saran untuk Agent 3 (Bank Soal)
            </div>
            <p className="text-sky-50">
              {report.feedbackForAgent3.avoidRepetitionNote}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Analisis Kompetensi & Catatan Orang Tua / Guru */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Penguasaan per Kompetensi */}
        <section className="lg:col-span-7 card-soft p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-sky-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Peta Kemampuanmu ({subject} Kelas {grade})
            </h2>
          </div>

          <div className="space-y-3.5">
            {report.competencyAnalysis.map((comp) => {
              const st = MASTERY_STYLE[comp.masteryLevel];
              return (
                <div
                  key={comp.competencyCode}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900">
                      {comp.competencyName}
                    </span>
                    <span
                      className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${st.badge}`}
                    >
                      {st.label} ({comp.accuracyPercent}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${st.bar}`}
                      style={{ width: `${Math.max(comp.accuracyPercent, 10)}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-600">{comp.insight}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Kekuatan, Saran & Catatan Orang Tua */}
        <section className="lg:col-span-5 space-y-4">
          <div className="card-soft p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-emerald-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Yang Sudah Hebat
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
              {report.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>

            <h3 className="font-display text-base font-bold text-amber-800 pt-2 border-t border-slate-100">
              Yang Perlu Dilatih Lagi
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
              {report.areasToImprove.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-lavender border-2 border-violet-200 p-5 space-y-2">
            <div className="flex items-center gap-2 text-violet-900 font-display font-bold text-base">
              <Users className="w-5 h-5 text-violet-600" />
              Catatan untuk Orang Tua / Guru
            </div>
            <p className="text-sm text-violet-950 leading-relaxed">
              {report.parentTeacherNote}
            </p>
          </div>
        </section>
      </div>

      {/* 4. Pembahasan Soal (Accordion Ringan) */}
      <section className="card-soft p-5 space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Pembahasan Setiap Soal
        </h2>
        <div className="space-y-2.5">
          {report.questionReviews.map((rev, idx) => {
            const isOpen = openReviewId === rev.questionId;
            return (
              <div
                key={rev.questionId}
                className={`rounded-2xl border-2 overflow-hidden transition-colors ${
                  rev.isCorrect
                    ? "border-emerald-200 bg-mintsoft/30"
                    : "border-rose-200 bg-rose-50/40"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenReviewId(isOpen ? null : rev.questionId)}
                  className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {rev.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    )}
                    <span className="font-bold text-sm text-slate-900">
                      Soal {idx + 1} — {rev.isCorrect ? "Benar" : "Perlu Diperbaiki"}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-1 border-t border-slate-200/60 space-y-2 text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                      <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                        <span className="text-slate-500 font-bold block">Jawabanmu:</span>
                        <span className="font-bold text-slate-800">
                          {rev.studentAnswerDisplay}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white border border-emerald-200">
                        <span className="text-emerald-700 font-bold block">
                          Kunci Jawaban:
                        </span>
                        <span className="font-bold text-emerald-900">
                          {rev.correctAnswerDisplay}
                        </span>
                      </div>
                    </div>
                    <p className="text-slate-800 font-semibold">{rev.friendlyFeedback}</p>
                    <p className="text-xs font-bold text-sky-800 bg-skysoft px-3 py-2 rounded-xl">
                      💡 Tips Belajar: {rev.studyTip}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Tombol Kembali ke Beranda */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onBackHome}
          className="btn-touch inline-flex items-center gap-2 px-6 bg-white border-2 border-slate-200 text-slate-700 hover:bg-slate-50"
        >
          <Home className="w-4 h-4" />
          Ganti Kelas / Mata Pelajaran
        </button>
      </div>
    </div>
  );
}
