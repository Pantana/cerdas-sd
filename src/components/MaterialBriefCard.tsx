"use client";

import React from "react";
import {
  AlertCircle,
  BookOpenCheck,
  Lightbulb,
  RefreshCw,
} from "lucide-react";
import BidiText from "@/components/BidiText";
import UniversalHeroIllustration from "@/components/UniversalHeroIllustration";
import type { MaterialOutput, SyllabusOutput } from "@/types/agents";

interface MaterialBriefCardProps {
  syllabus: SyllabusOutput;
  material: MaterialOutput;
  adaptiveStrategyUsed?: string;
  sessionNumber: number;
  questionCount: number;
  questionsReady: boolean;
  prefetchPhase?: "questions" | "audit" | "ready";
  questionsError: string | null;
  isLoadingVisuals: boolean;
  onRetryQuestions: () => void;
  onStartQuiz: () => void;
  onCancelWrongClass?: () => void;
}

const MODE_LABEL: Record<MaterialOutput["pedagogicalMode"], string> = {
  normal: "Materi Inti",
  remedial: "Mode Penguatan Dasar (Remedial)",
  reinforce: "Mode Pemantapan Konsep",
  enrichment: "Mode Tantangan Pengayaan",
};

export default function MaterialBriefCard({
  syllabus,
  material,
  adaptiveStrategyUsed,
  sessionNumber,
  questionCount,
  questionsReady,
  prefetchPhase = "questions",
  questionsError,
  isLoadingVisuals,
  onRetryQuestions,
  onStartQuiz,
  onCancelWrongClass,
}: MaterialBriefCardProps) {
  return (
    <div className="space-y-5">
      {/* Header Materi + Ilustrasi Universal (berganti otomatis tiap halaman/sesi) */}
      <section className="card-soft p-5 sm:p-6 theme-hero border-2 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-800 text-white">
              <BookOpenCheck className="w-3.5 h-3.5" aria-hidden="true" />
              {MODE_LABEL[material.pedagogicalMode]}
            </span>
            <span className="text-slate-900 bg-white px-3 py-1.5 rounded-lg border-2 border-sky-300">
              {syllabus.schoolTrack === "MI" ? "MI" : "SD"} · Kelas {syllabus.grade} · Sesi #{sessionNumber} ({syllabus.phase})
            </span>
          </div>
          {onCancelWrongClass && (
            <button
              type="button"
              onClick={onCancelWrongClass}
              className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 border-2 border-amber-500 text-amber-950 font-extrabold"
            >
              Salah Kelas? Ganti
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2.5 flex-1 min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              <BidiText text={material.title} />
            </h1>
            <p className="text-sm sm:text-base text-slate-800">
              <BidiText text={material.introMessage} />
            </p>
          </div>

          <UniversalHeroIllustration
            pageKey={`material-${syllabus.schoolTrack}-${syllabus.grade}-${syllabus.subject}-${sessionNumber}`}
            compact
          />
        </div>

        {material.remedialSpotlight && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-sunny border-2 border-amber-300 text-slate-900 text-sm">
            <RefreshCw className="w-4 h-4 mt-0.5 shrink-0 text-amber-800" aria-hidden="true" />
            <div>
              <div className="font-extrabold text-xs uppercase tracking-wide text-amber-900">
                Penyesuaian dari Evaluasi Sebelumnya
              </div>
              <p className="mt-0.5 font-medium">{material.remedialSpotlight}</p>
            </div>
          </div>
        )}
      </section>

      {/* Poin Inti Materi dengan variasi ritme: poin pertama menonjol */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {material.keyPoints.map((point, index) => (
          <article
            key={point.title}
            className={`card-soft p-5 flex flex-col justify-between gap-3 ${
              index === 0 && material.keyPoints.length === 3
                ? "md:col-span-12 lg:col-span-5 bg-white border-sky-300"
                : material.keyPoints.length === 3
                  ? "md:col-span-6 lg:col-span-7"
                  : "md:col-span-6"
            }`}
          >
            <div className="space-y-2">
              <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-sky-700 text-white font-display font-bold text-sm">
                {index + 1}
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                <BidiText text={point.title} />
              </h2>
              <p className="text-sm text-slate-800 leading-relaxed">
                <BidiText text={point.explanation} />
              </p>
            </div>
            <div className="p-3 rounded-xl bg-mintsoft border border-emerald-300 text-xs sm:text-sm text-slate-900">
              <span className="font-extrabold text-emerald-900">Contoh: </span>
              <BidiText text={point.example} />
            </div>
          </article>
        ))}
      </section>

      {/* Fakta Seru & Status Kesiapan Soal */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 flex items-start gap-3 p-4 rounded-2xl bg-sunny border-2 border-amber-300 text-slate-900">
          <div className="w-10 h-10 rounded-xl bg-white border border-amber-300 flex items-center justify-center shrink-0 text-amber-800">
            <Lightbulb className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wide text-amber-900">
              Tips Ingat Cepat
            </div>
            <p className="text-sm font-semibold mt-0.5">{material.funFact}</p>
          </div>
        </div>

        <div className="lg:col-span-4 p-4 rounded-2xl bg-white border-2 border-slate-200 text-slate-800 text-xs sm:text-sm space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
            Status Bank Soal
          </div>
          {questionsReady ? (
            <p className="font-bold text-emerald-800">
              {questionCount} soal sudah diaudit dan siap dikerjakan.
              {isLoadingVisuals ? " Gambar sedang dimuat di latar belakang." : ""}
            </p>
          ) : questionsError ? (
            <p className="font-bold text-rose-800">Gagal memuat soal di latar belakang.</p>
          ) : prefetchPhase === "audit" ? (
            <p className="font-bold text-sky-800">
              Memeriksa logika &amp; relevansi soal (Agent 6)...
            </p>
          ) : (
            <p className="font-bold text-sky-800">
              Sedang menyusun soal sambil kamu membaca materi ini...
            </p>
          )}
          {adaptiveStrategyUsed && (
            <p className="text-xs text-slate-700 pt-1">{adaptiveStrategyUsed}</p>
          )}
        </div>
      </section>

      {/* Error State jika prefetch Agent 3 gagal */}
      {questionsError && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-sm font-semibold">
            <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{questionsError}</span>
          </div>
          <button
            type="button"
            onClick={onRetryQuestions}
            className="btn-touch shrink-0 px-5 bg-rose-700 hover:bg-rose-800 text-white text-sm"
          >
            Coba Siapkan Soal Lagi
          </button>
        </div>
      )}

      {/* Tombol Mulai Latihan */}
      <div className="sticky bottom-3 z-20 pt-2">
        <button
          type="button"
          disabled={!questionsReady}
          onClick={onStartQuiz}
          className={`btn-touch w-full sm:w-auto sm:min-w-[300px] sm:mx-auto flex items-center justify-center gap-2 px-7 py-4 text-base sm:text-lg ${
            questionsReady
              ? "bg-emerald-700 hover:bg-emerald-800 text-white shadow-playful-mint"
              : "bg-slate-300 text-slate-800 border-2 border-slate-400"
          }`}
        >
          {questionsReady
            ? `Mulai Latihan (${questionCount} Soal Siap)`
            : prefetchPhase === "audit"
              ? "Memeriksa Logika Soal (Agent 6)..."
              : "Menyiapkan Soal Sambil Kamu Membaca..."}
        </button>
      </div>
    </div>
  );
}
