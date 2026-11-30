"use client";

import React from "react";
import { BookMarked, BrainCircuit, Check, FileQuestion, Palette, Sparkles } from "lucide-react";

interface AgentProgressLoaderProps {
  mode: "generating" | "evaluating";
  sessionNumber: number;
  hasAdaptiveFeedback?: boolean;
  activeStep?: number;
}

const GENERATING_STEPS = [
  {
    icon: BookMarked,
    agent: "Agent 1 • Syllabus Collector",
    text: "Memetakan Capaian Pembelajaran Kurikulum Merdeka...",
    color: "text-sky-600 bg-sky-100",
  },
  {
    icon: Sparkles,
    agent: "Agent 2 • Material Researcher",
    text: "Merangkum materi ramah anak sesuai tingkat kelas...",
    color: "text-emerald-600 bg-emerald-100",
  },
  {
    icon: FileQuestion,
    agent: "Agent 3 • Question Generator",
    text: "Meracik variasi soal interaktif & tidak membosankan...",
    color: "text-amber-600 bg-amber-100",
  },
  {
    icon: Palette,
    agent: "Agent 5 • Visual Illustrator",
    text: "Menggambar ilustrasi SVG ringan bila soal membutuhkan...",
    color: "text-violet-600 bg-violet-100",
  },
];

export default function AgentProgressLoader({
  mode,
  sessionNumber,
  hasAdaptiveFeedback,
  activeStep = 0,
}: AgentProgressLoaderProps) {
  if (mode === "evaluating") {
    return (
      <div className="card-soft p-6 sm:p-8 text-center space-y-4 max-w-lg mx-auto animate-pop-in">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-lavender text-violet-600 flex items-center justify-center animate-gentle-bounce">
          <BrainCircuit className="w-9 h-9" />
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          Agent 4 Sedang Menyiapkan Rapormu...
        </h2>
        <p className="text-sm text-slate-600">
          Mengoreksi jawaban, memetakan kekuatanmu, dan menyiapkan rencana latihan adaptif
          untuk sesi berikutnya.
        </p>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full w-2/3 bg-violet-500 rounded-full animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="card-soft p-6 sm:p-8 max-w-xl mx-auto space-y-5 animate-pop-in">
      <div className="text-center space-y-1.5">
        <span className="inline-block rounded-full bg-skysoft text-sky-700 text-xs font-extrabold px-3 py-1">
          {hasAdaptiveFeedback
            ? `Sesi Adaptif #${sessionNumber} • Menggunakan Feedback Agent 4`
            : `Menyiapkan Sesi Latihan #${sessionNumber}`}
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Tim AI Guru Sedang Bekerja! 🤖✨
        </h2>
        <p className="text-sm text-slate-600">
          Setiap agent bekerja bergantian secara real-time untuk merakit latihan khususmu.
        </p>
      </div>

      <div className="space-y-2.5">
        {GENERATING_STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isCurrent = idx === activeStep;
          const isDone = idx < activeStep;
          return (
            <div
              key={step.agent}
              className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-all ${
                isCurrent
                  ? "bg-white border-sky-300 shadow-sm scale-[1.01]"
                  : isDone
                    ? "bg-mintsoft/50 border-emerald-200 opacity-95"
                    : "bg-slate-50 border-slate-100 opacity-55"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${step.color}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold text-slate-500 uppercase tracking-wide">
                  {step.agent}
                </div>
                <div className="text-sm font-bold text-slate-800">{step.text}</div>
              </div>
              {isDone && (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full shrink-0">
                  <Check className="w-3.5 h-3.5" />
                  Siap
                </span>
              )}
              {isCurrent && (
                <span className="text-xs font-extrabold text-sky-700 bg-sky-100 px-2.5 py-0.5 rounded-full animate-pulse shrink-0">
                  Proses...
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
