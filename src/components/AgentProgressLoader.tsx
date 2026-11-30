"use client";

import React from "react";
import { BookOpen, ClipboardCheck } from "lucide-react";

interface AgentProgressLoaderProps {
  mode: "generating" | "evaluating";
  sessionNumber: number;
  hasAdaptiveFeedback?: boolean;
}

export default function AgentProgressLoader({
  mode,
  sessionNumber,
  hasAdaptiveFeedback,
}: AgentProgressLoaderProps) {
  if (mode === "evaluating") {
    return (
      <section
        aria-live="polite"
        className="card-soft p-6 sm:p-8 text-center space-y-4 max-w-lg mx-auto"
      >
        <div className="w-14 h-14 mx-auto rounded-2xl bg-skysoft border-2 border-sky-200 text-sky-800 flex items-center justify-center">
          <ClipboardCheck className="w-7 h-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Menyiapkan Rapor Latihanmu
        </h1>
        <p className="text-sm text-slate-700">
          Jawaban sedang dikoreksi untuk memetakan bagian yang sudah kamu kuasai dan
          rencana latihan sesi berikutnya.
        </p>
        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full w-2/3 bg-sky-700 rounded-full" />
        </div>
      </section>
    );
  }

  return (
    <section
      aria-live="polite"
      className="card-soft p-6 sm:p-8 max-w-lg mx-auto text-center space-y-4"
    >
      <div className="w-14 h-14 mx-auto rounded-2xl bg-skysoft border-2 border-sky-200 text-sky-800 flex items-center justify-center">
        <BookOpen className="w-7 h-7" aria-hidden="true" />
      </div>
      <div className="space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-wide text-sky-800">
          {hasAdaptiveFeedback
            ? `Sesi Adaptif #${sessionNumber} dari Hasil Evaluasi`
            : `Sesi Latihan #${sessionNumber}`}
        </p>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Menyiapkan Ringkasan Materi...
        </h1>
        <p className="text-sm text-slate-700">
          Materi tampil lebih dulu agar kamu bisa langsung membaca sementara soal disiapkan
          di latar belakang.
        </p>
      </div>
      <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
        <div className="h-full w-1/2 bg-sky-700 rounded-full" />
      </div>
    </section>
  );
}
