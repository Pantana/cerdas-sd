"use client";

import React from "react";
import { Lightbulb, Sparkles, ArrowRight, BookOpenCheck, RefreshCw } from "lucide-react";
import type { MaterialOutput, SyllabusOutput } from "@/types/agents";

interface MaterialBriefCardProps {
  syllabus: SyllabusOutput;
  material: MaterialOutput;
  adaptiveStrategyUsed: string;
  sessionNumber: number;
  questionCount: number;
  visualCount: number;
  onStartQuiz: () => void;
}

const MODE_BADGE: Record<
  MaterialOutput["pedagogicalMode"],
  { label: string; style: string }
> = {
  normal: {
    label: "Materi Baru • Agent 2",
    style: "bg-sky-100 text-sky-800 border-sky-200",
  },
  remedial: {
    label: "Mode Penguatan Dasar (Remedial)",
    style: "bg-amber-100 text-amber-900 border-amber-300",
  },
  reinforce: {
    label: "Mode Pemantapan Konsep",
    style: "bg-emerald-100 text-emerald-900 border-emerald-300",
  },
  enrichment: {
    label: "Mode Tantangan Pengayaan",
    style: "bg-violet-100 text-violet-900 border-violet-300",
  },
};

export default function MaterialBriefCard({
  syllabus,
  material,
  adaptiveStrategyUsed,
  sessionNumber,
  questionCount,
  visualCount,
  onStartQuiz,
}: MaterialBriefCardProps) {
  const badge = MODE_BADGE[material.pedagogicalMode];

  return (
    <div className="space-y-5 animate-pop-in">
      {/* Header Materi */}
      <section className="card-soft p-5 sm:p-6 bg-gradient-to-br from-white to-skysoft/50 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${badge.style}`}
          >
            <BookOpenCheck className="w-3.5 h-3.5" />
            {badge.label}
          </span>
          <span className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-200">
            Sesi #{sessionNumber} • {syllabus.phase}
          </span>
          <span className="text-xs font-bold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-200">
            {questionCount} Soal ({visualCount} Ilustrasi Ringan)
          </span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {material.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-700">{material.introMessage}</p>

        {material.remedialSpotlight && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-sunny border-2 border-amber-200 text-amber-950 text-sm">
            <RefreshCw className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" />
            <div>
              <div className="font-extrabold text-xs uppercase tracking-wide text-amber-700">
                Penyesuaian Adaptif dari Evaluasi Sebelumnya
              </div>
              <p className="mt-0.5 font-medium">{material.remedialSpotlight}</p>
            </div>
          </div>
        )}
      </section>

      {/* Poin Inti Materi (Grid responsif) */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {material.keyPoints.map((point, index) => (
          <article
            key={point.title}
            className="card-soft p-5 flex flex-col justify-between gap-3 hover:border-sky-200 transition-colors"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-sky-100 text-sky-700 font-display font-bold text-sm">
                {index + 1}
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {point.title}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">{point.explanation}</p>
            </div>
            <div className="p-3 rounded-2xl bg-mintsoft/80 border border-emerald-200 text-xs sm:text-sm text-emerald-950">
              <span className="font-extrabold text-emerald-700">Contoh: </span>
              {point.example}
            </div>
          </article>
        ))}
      </section>

      {/* Fun Fact & Info Silabus Ringkas */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 flex items-start gap-3 p-4 rounded-3xl bg-lavender border-2 border-violet-200 text-violet-950">
          <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shrink-0 text-violet-600">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wide text-violet-700">
              Fakta Seru & Trik Cepat
            </div>
            <p className="text-sm font-semibold mt-0.5">{material.funFact}</p>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-start gap-3 p-4 rounded-3xl bg-white border-2 border-slate-100 text-slate-700">
          <div className="w-10 h-10 rounded-2xl bg-skysoft flex items-center justify-center shrink-0 text-sky-600">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="text-xs sm:text-sm">
            <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Strategi Agent 3
            </div>
            <p className="mt-0.5 font-medium">{adaptiveStrategyUsed}</p>
          </div>
        </div>
      </section>

      {/* Tombol Mulai Kuis — besar & ramah sentuhan */}
      <div className="sticky bottom-3 z-20 pt-2">
        <button
          type="button"
          onClick={onStartQuiz}
          className="btn-touch w-full sm:w-auto sm:min-w-[280px] sm:mx-auto flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-7 py-4 text-base sm:text-lg shadow-playful-mint"
        >
          Aku Paham, Mulai Latihan Soal!
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
