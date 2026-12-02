"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Flame,
  Home,
  RefreshCw,
  Rocket,
  ShoppingBag,
  Star,
  Target,
  Users,
  XCircle,
} from "lucide-react";
import BidiText from "@/components/BidiText";
import CelebrationConfetti from "@/components/CelebrationConfetti";
import StudentAvatar from "@/components/StudentAvatar";
import { playCelebrationFanfare } from "@/lib/celebration-audio";
import { getStarBalance } from "@/lib/gamification-catalog";
import type {
  EvaluationReportOutput,
  GradeLevel,
  SchoolTrack,
  SubjectName,
} from "@/types/agents";
import type { StudentBadgeRecord, StudentProfile } from "@/types/student";

interface EvaluationReportProps {
  report: EvaluationReportOutput;
  schoolTrack?: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  sessionNumber: number;
  studentProfile?: StudentProfile | null;
  newlyEarnedBadges?: StudentBadgeRecord[];
  onOpenDigitalReport?: () => void;
  onOpenStarShop?: () => void;
  onStartAdaptiveNext: () => void;
  onBackHome: () => void;
}

const MASTERY_STYLE = {
  mahir: {
    label: "Mahir",
    badge: "bg-emerald-800 text-white",
    bar: "bg-emerald-700",
  },
  mulai_berkembang: {
    label: "Mulai Berkembang",
    badge: "bg-amber-800 text-white",
    bar: "bg-amber-600",
  },
  belum_menguasai: {
    label: "Perlu Dilatih",
    badge: "bg-rose-800 text-white",
    bar: "bg-rose-700",
  },
};

export default function EvaluationReport({
  report,
  schoolTrack = "SD",
  grade,
  subject,
  sessionNumber,
  studentProfile,
  newlyEarnedBadges = [],
  onOpenDigitalReport,
  onOpenStarShop,
  onStartAdaptiveNext,
  onBackHome,
}: EvaluationReportProps) {
  const [openReviewId, setOpenReviewId] = useState<string | null>(
    report.questionReviews[0]?.questionId ?? null
  );
  const playedFanfareRef = useRef(false);

  // Putar fanfare lembut HANYA di halaman hasil akhir (mematuhi tombol Mute di header)
  useEffect(() => {
    if (playedFanfareRef.current) return;
    playedFanfareRef.current = true;
    playCelebrationFanfare(report.score);
  }, [report.score]);

  const starBalance = getStarBalance(studentProfile);

  return (
    <div className="space-y-6 pb-10">
      <CelebrationConfetti score={report.score} />
      {/* 1. Kartu Skor & Apresiasi Ramah Anak */}
      <section className="rounded-2xl bg-sunny border-2 border-amber-300 p-6 sm:p-8 text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1 text-xs font-extrabold text-slate-900 border border-amber-400">
          <Award className="w-4 h-4 text-amber-800" aria-hidden="true" />
          Rapor Sesi #{sessionNumber}
        </div>

        <div
          className="flex items-center justify-center gap-2.5"
          aria-label={`Perolehan ${report.starRating} dari 3 bintang`}
        >
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              aria-hidden="true"
              className={`w-10 h-10 sm:w-12 sm:h-12 ${
                n <= report.starRating
                  ? "text-amber-600 fill-amber-400"
                  : "text-slate-400 fill-white"
              }`}
            />
          ))}
        </div>

        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {report.badgeTitle}
          </h1>
          <div className="mt-2 inline-flex flex-wrap items-baseline justify-center gap-2 bg-white px-5 py-2.5 rounded-xl border-2 border-amber-300">
            <span className="font-display text-4xl font-bold text-sky-800">
              {report.score}
            </span>
            <span className="text-sm font-bold text-slate-700">
              / 100 ({report.correctCount} benar penuh
              {report.partialCount > 0 ? `, ${report.partialCount} benar sebagian` : ""} dari{" "}
              {report.totalQuestions} soal)
            </span>
          </div>
          {report.partialBonusPoints > 0 && (
            <div className="mt-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 text-white text-xs font-extrabold px-3 py-1">
                +{report.partialBonusPoints} poin tambahan dari jawaban benar sebagian
              </span>
            </div>
          )}
        </div>

        <p className="text-sm sm:text-base font-semibold text-slate-900 max-w-2xl mx-auto">
          {report.kidFriendlySummary}
        </p>

        {studentProfile && (
          <div className="pt-2 flex flex-col items-center gap-2.5">
            <div className="inline-flex flex-wrap items-center justify-center gap-3 bg-white px-4 py-2 rounded-xl border border-amber-400 text-xs sm:text-sm font-extrabold text-slate-900">
              <StudentAvatar avatarId={studentProfile.avatar_id} size="sm" />
              <span>{studentProfile.display_name}</span>
              <span className="inline-flex items-center gap-1 text-amber-900">
                <Star className="w-4 h-4 fill-amber-400 text-amber-600" aria-hidden="true" />
                +{report.starRating} (Saldo {starBalance} · Total {studentProfile.total_stars})
              </span>
              <span className="inline-flex items-center gap-1 text-orange-900">
                <Flame className="w-4 h-4 text-orange-600" aria-hidden="true" />
                Streak {studentProfile.current_streak} Hari
              </span>
            </div>

            {newlyEarnedBadges.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {newlyEarnedBadges.map((b) => (
                  <span
                    key={b.badge_code}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 text-white text-xs font-extrabold px-3 py-1"
                  >
                    <Award className="w-3.5 h-3.5" aria-hidden="true" />
                    Lencana Baru: {b.badge_title}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {onOpenStarShop && (
                <button
                  type="button"
                  onClick={onOpenStarShop}
                  className="btn-touch inline-flex items-center gap-2 px-5 bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs sm:text-sm"
                >
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  Tukar Bintang di Toko ({starBalance} ★)
                </button>
              )}
              {onOpenDigitalReport && (
                <button
                  type="button"
                  onClick={onOpenDigitalReport}
                  className="btn-touch inline-flex items-center gap-2 px-5 bg-white hover:bg-slate-100 text-sky-900 border-2 border-sky-700 text-xs sm:text-sm"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  Buka Rapor Digital Lengkap &amp; Cetak PDF
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 2. CTA Utama: Feedback Loop Adaptif ke Sesi Berikutnya */}
      <section className="rounded-2xl bg-sky-900 text-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-200">
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Rencana Adaptif Sesi Berikutnya
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              Sesi #{sessionNumber + 1}: {report.feedbackForAgent3.recommendedActionLabel}
            </h2>
            <p className="text-xs sm:text-sm text-sky-100 max-w-2xl">
              Mode materi:{" "}
              <strong className="uppercase">{report.feedbackForAgent2.mode}</strong> |
              Tingkat soal:{" "}
              <strong className="uppercase">
                {report.feedbackForAgent3.nextDifficulty}
              </strong>{" "}
              | Fokus:{" "}
              <strong>{report.feedbackForAgent3.targetCompetencies.join(", ")}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onStartAdaptiveNext}
            className="btn-touch shrink-0 flex items-center justify-center gap-2 bg-amber-300 hover:bg-amber-200 text-slate-950 px-6 py-3.5 text-base shadow-playful-amber"
          >
            <Rocket className="w-5 h-5" aria-hidden="true" />
            Mulai Sesi Adaptif #{sessionNumber + 1}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="rounded-xl bg-sky-950/70 border border-sky-700 p-3.5 text-xs sm:text-sm">
            <div className="font-extrabold text-amber-200 mb-1">
              Penyesuaian Materi (Agent 2)
            </div>
            <p className="text-sky-50">{report.feedbackForAgent2.preferredApproach}</p>
          </div>
          <div className="rounded-xl bg-sky-950/70 border border-sky-700 p-3.5 text-xs sm:text-sm">
            <div className="font-extrabold text-amber-200 mb-1">
              Penyesuaian Bank Soal (Agent 3)
            </div>
            <p className="text-sky-50">{report.feedbackForAgent3.avoidRepetitionNote}</p>
          </div>
        </div>
      </section>

      {/* 3. Analisis Kompetensi & Catatan Orang Tua / Guru */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 card-soft p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-sky-800" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Peta Kemampuanmu ({subject} · {schoolTrack} Kelas {grade})
            </h2>
          </div>

          <div className="space-y-3.5">
            {report.competencyAnalysis.map((comp) => {
              const st = MASTERY_STYLE[comp.masteryLevel];
              return (
                <div
                  key={comp.competencyCode}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900">
                      {comp.competencyName}
                    </span>
                    <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-md ${st.badge}`}>
                      {st.label} ({comp.accuracyPercent}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${st.bar}`}
                      style={{ width: `${Math.max(comp.accuracyPercent, 10)}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-700">{comp.insight}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 space-y-4">
          <div className="card-soft p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-emerald-900">
              Yang Sudah Hebat
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-800 list-disc pl-5">
              {report.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>

            <h2 className="font-display text-base font-bold text-amber-900 pt-2 border-t border-slate-200">
              Yang Perlu Dilatih Lagi
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-800 list-disc pl-5">
              {report.areasToImprove.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-skysoft border-2 border-sky-200 p-5 space-y-2">
            <div className="flex items-center gap-2 text-slate-900 font-display font-bold text-base">
              <Users className="w-5 h-5 text-sky-800" aria-hidden="true" />
              Catatan untuk Orang Tua / Guru
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">
              {report.parentTeacherNote}
            </p>
          </div>
        </section>
      </div>

      {/* 4. Pembahasan Soal */}
      <section className="card-soft p-5 space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Pembahasan Setiap Soal
        </h2>
        <div className="space-y-2.5">
          {report.questionReviews.map((rev, idx) => {
            const isOpen = openReviewId === rev.questionId;
            const status =
              rev.status ?? (rev.isCorrect ? "correct" : "incorrect");
            const creditPercent =
              typeof rev.creditPercent === "number"
                ? rev.creditPercent
                : rev.isCorrect
                  ? 100
                  : 0;
            const containerStyle =
              status === "correct"
                ? "border-emerald-300 bg-mintsoft/50"
                : status === "partial"
                  ? "border-amber-400 bg-sunny/60"
                  : "border-rose-300 bg-rose-50";
            const statusLabel =
              status === "correct"
                ? `Benar (${creditPercent}%)`
                : status === "partial"
                  ? `Benar Sebagian (${creditPercent}%)`
                  : "Belum Tepat (0%)";

            return (
              <div
                key={rev.questionId}
                className={`rounded-xl border-2 overflow-hidden ${containerStyle}`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenReviewId(isOpen ? null : rev.questionId)}
                  className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {status === "correct" ? (
                      <CheckCircle2
                        className="w-5 h-5 text-emerald-800 shrink-0"
                        aria-hidden="true"
                      />
                    ) : status === "partial" ? (
                      <AlertCircle
                        className="w-5 h-5 text-amber-800 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="w-5 h-5 text-rose-700 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span className="font-bold text-sm text-slate-900">
                      Soal {idx + 1}: {statusLabel}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-slate-700 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-700 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-200 space-y-2 text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                      <div className="p-2.5 rounded-lg bg-white border border-slate-300">
                        <span className="text-slate-700 font-bold block">Jawabanmu:</span>
                        <span className="font-bold text-slate-900">
                          <BidiText text={rev.studentAnswerDisplay} />
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white border border-emerald-400">
                        <span className="text-emerald-900 font-bold block">
                          Kunci Jawaban:
                        </span>
                        <span className="font-bold text-slate-900">
                          <BidiText text={rev.correctAnswerDisplay} />
                        </span>
                      </div>
                    </div>
                    {status === "partial" && rev.partialCreditReason && (
                      <p className="text-xs font-bold text-amber-950 bg-white border border-amber-400 px-3 py-2 rounded-lg">
                        Penilaian Parsial ({creditPercent}%): {rev.partialCreditReason}
                      </p>
                    )}
                    <p className="text-slate-900 font-semibold">
                      <BidiText text={rev.friendlyFeedback} />
                    </p>
                    <p className="text-xs font-bold text-sky-950 bg-skysoft border border-sky-200 px-3 py-2 rounded-lg">
                      Tips Belajar: <BidiText text={rev.studyTip} />
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={onBackHome}
          className="btn-touch inline-flex items-center gap-2 px-6 bg-white border-2 border-slate-300 text-slate-900 hover:bg-slate-100"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          Ganti Kelas / Mata Pelajaran
        </button>
      </div>
    </div>
  );
}
