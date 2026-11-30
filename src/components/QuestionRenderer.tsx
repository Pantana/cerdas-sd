"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Link2,
  XCircle,
} from "lucide-react";
import SafeSvgIllustration from "@/components/SafeSvgIllustration";
import type {
  QuestionFormat,
  QuizQuestionWithVisual,
  StudentAnswerValue,
} from "@/types/agents";

interface QuestionRendererProps {
  question: QuizQuestionWithVisual;
  questionIndex: number;
  value: StudentAnswerValue | undefined;
  onChange: (value: StudentAnswerValue) => void;
}

const FORMAT_LABELS: Record<QuestionFormat, { label: string; color: string }> = {
  multiple_choice: { label: "Pilihan Ganda", color: "bg-sky-100 text-sky-800" },
  short_answer: { label: "Isian Singkat", color: "bg-emerald-100 text-emerald-800" },
  matching: { label: "Menjodohkan", color: "bg-violet-100 text-violet-800" },
  true_false: { label: "Benar / Salah", color: "bg-amber-100 text-amber-800" },
  story_problem: { label: "Soal Cerita", color: "bg-rose-100 text-rose-800" },
};

const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

/**
 * Pengacakan deterministik kolom kanan untuk soal menjodohkan agar tidak berubah saat re-render.
 */
function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 9973;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 1103515245 + 12345) % 2147483647;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function QuestionRenderer({
  question,
  questionIndex,
  value,
  onChange,
}: QuestionRendererProps) {
  const [showHint, setShowHint] = useState(false);
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);

  // Reset hint & pilihan menjodohkan saat berpindah soal
  React.useEffect(() => {
    setShowHint(false);
    setActiveLeftId(null);
  }, [question.id]);

  const formatInfo = FORMAT_LABELS[question.format];
  const shuffledRightOptions = useMemo(() => {
    if (!question.matchingPairs) return [];
    return deterministicShuffle(
      question.matchingPairs.map((p) => p.right),
      question.id + question.prompt
    );
  }, [question.id, question.prompt, question.matchingPairs]);

  const matchingValue: Record<string, string> =
    value && typeof value === "object" && !Array.isArray(value) ? value : {};

  const handleSelectRight = (rightText: string) => {
    if (!activeLeftId) return;
    const nextMap = { ...matchingValue, [activeLeftId]: rightText };
    onChange(nextMap);
    // Otomatis pindah fokus ke pasangan kiri berikutnya yang belum terisi
    const nextUnfilled = question.matchingPairs?.find(
      (p) => p.id !== activeLeftId && !nextMap[p.id]
    );
    setActiveLeftId(nextUnfilled?.id ?? null);
  };

  return (
    <div className="card-soft p-5 sm:p-6 space-y-5 animate-pop-in">
      {/* Metadata Soal */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center justify-center h-7 px-3 rounded-full bg-slate-900 text-white text-xs font-extrabold">
            Soal {questionIndex + 1}
          </span>
          <span
            className={`inline-flex items-center h-7 px-3 rounded-full text-xs font-extrabold ${formatInfo.color}`}
          >
            {formatInfo.label}
          </span>
          <span className="inline-flex items-center h-7 px-2.5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold capitalize">
            {question.difficulty}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowHint((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sunny hover:bg-amber-200/80 text-amber-900 text-xs font-extrabold border border-amber-300 transition-colors"
        >
          <HelpCircle className="w-4 h-4 text-amber-600" />
          {showHint ? "Tutup Petunjuk" : "Petunjuk"}
        </button>
      </div>

      {/* Kotak Petunjuk Opsional */}
      {showHint && (
        <div className="p-3.5 rounded-2xl bg-sunny border-2 border-amber-200 text-amber-950 text-sm font-semibold animate-pop-in">
          💡 <span className="font-extrabold">Petunjuk:</span> {question.hint}
        </div>
      )}

      {/* Ilustrasi Inline SVG dari Agent 5 (Hanya tampil jika needsVisual=true & tersedia) */}
      {question.illustration && (
        <SafeSvgIllustration illustration={question.illustration} />
      )}

      {/* Kotak Narasi Khusus Soal Cerita */}
      {question.format === "story_problem" && question.storyContext && (
        <div className="p-4 rounded-2xl bg-peachsoft/80 border-2 border-orange-200 text-slate-800 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-orange-700">
            <BookOpen className="w-4 h-4" />
            Cerita Singkat
          </div>
          <p className="text-sm sm:text-base leading-relaxed font-semibold">
            {question.storyContext}
          </p>
        </div>
      )}

      {/* Teks Pertanyaan Utama */}
      <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
        {question.prompt}
      </h2>

      {/* ================================================================= */}
      {/* FORMAT 1 & 5: MULTIPLE CHOICE & STORY PROBLEM (Opsi Besar Sentuh) */}
      {/* ================================================================= */}
      {(question.format === "multiple_choice" ||
        question.format === "story_problem") &&
        Array.isArray(question.options) &&
        question.options.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options.map((opt, idx) => {
              const selected = value === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChange(opt)}
                  className={`min-h-[56px] flex items-center gap-3 p-3.5 rounded-2xl border-2 text-left transition-all active:scale-[0.98] ${
                    selected
                      ? "bg-sky-500 border-sky-600 text-white shadow-playful-sky"
                      : "bg-slate-50/80 border-slate-200 text-slate-800 hover:border-sky-300 hover:bg-skysoft/50"
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-bold text-sm shrink-0 ${
                      selected
                        ? "bg-white text-sky-600"
                        : "bg-white border border-slate-200 text-slate-700"
                    }`}
                  >
                    {OPTION_LETTERS[idx] ?? idx + 1}
                  </span>
                  <span className="font-bold text-sm sm:text-base leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>
        )}

      {/* ================================================================= */}
      {/* FORMAT 2: TRUE / FALSE (Dua Kartu Besar Kontras Ramah Jari)        */}
      {/* ================================================================= */}
      {question.format === "true_false" && (
        <div className="grid grid-cols-2 gap-3.5">
          {[
            {
              label: "Benar",
              icon: CheckCircle2,
              active: "bg-emerald-500 border-emerald-600 text-white shadow-playful-mint",
              idle: "bg-mintsoft border-emerald-200 text-emerald-900 hover:border-emerald-400",
            },
            {
              label: "Salah",
              icon: XCircle,
              active: "bg-rose-500 border-rose-600 text-white shadow-playful",
              idle: "bg-rose-50 border-rose-200 text-rose-900 hover:border-rose-400",
            },
          ].map((choice) => {
            const Icon = choice.icon;
            const selected = value === choice.label;
            return (
              <button
                key={choice.label}
                type="button"
                onClick={() => onChange(choice.label)}
                className={`min-h-[76px] flex flex-col sm:flex-row items-center justify-center gap-2 p-4 rounded-2xl border-2 font-display text-lg font-bold transition-all active:scale-[0.98] ${
                  selected ? choice.active : choice.idle
                }`}
              >
                <Icon className="w-6 h-6" />
                {choice.label}
              </button>
            );
          })}
        </div>
      )}

      {/* ================================================================= */}
      {/* FORMAT 3: SHORT ANSWER (+ Fallback Aman jika opsi tidak tersedia) */}
      {/* ================================================================= */}
      {(question.format === "short_answer" ||
        ((question.format === "multiple_choice" ||
          question.format === "story_problem") &&
          (!Array.isArray(question.options) || question.options.length === 0)) ||
        (question.format === "matching" &&
          (!Array.isArray(question.matchingPairs) ||
            question.matchingPairs.length === 0))) && (
        <div className="space-y-2">
          <label
            htmlFor={`short-${question.id}`}
            className="block text-xs font-extrabold uppercase tracking-wide text-slate-500"
          >
            Ketik Jawabanmu di Sini
          </label>
          <input
            id={`short-${question.id}`}
            type="text"
            autoComplete="off"
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Tulis jawabanmu..."
            className="w-full min-h-[56px] px-4 rounded-2xl border-2 border-emerald-200 bg-mintsoft/40 text-lg font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* FORMAT 4: MATCHING (Tap-to-Pair Ramah Layar Sentuh Android & PC)  */}
      {/* ================================================================= */}
      {question.format === "matching" && question.matchingPairs && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-violet-800 bg-lavender px-3.5 py-2.5 rounded-2xl">
            <Link2 className="w-4 h-4 shrink-0 text-violet-600" />
            <span>
              Ketuk 1 kotak di <strong>Kiri</strong>, lalu ketuk pasangannya di{" "}
              <strong>Kanan</strong>.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Kolom Kiri */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500 px-1">
                Pilihan Kiri
              </div>
              {question.matchingPairs.map((pair, idx) => {
                const isActive = activeLeftId === pair.id;
                const pairedRight = matchingValue[pair.id];
                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => setActiveLeftId(pair.id)}
                    className={`w-full min-h-[54px] p-3 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2 ${
                      isActive
                        ? "bg-violet-600 border-violet-700 text-white shadow-playful"
                        : pairedRight
                          ? "bg-emerald-50 border-emerald-300 text-slate-900"
                          : "bg-white border-slate-200 text-slate-800 hover:border-violet-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          isActive
                            ? "bg-white text-violet-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="font-bold text-sm">{pair.left}</span>
                    </div>
                    {pairedRight && (
                      <span
                        className={`text-xs font-extrabold px-2 py-1 rounded-lg truncate max-w-[115px] ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-emerald-200/80 text-emerald-900"
                        }`}
                      >
                        → {pairedRight}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Kolom Kanan */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500 px-1">
                Pasangan Kanan
              </div>
              {shuffledRightOptions.map((rightText) => {
                const isUsedBy = Object.entries(matchingValue).find(
                  ([, val]) => val === rightText
                )?.[0];
                const isUsedByActive = isUsedBy && isUsedBy === activeLeftId;
                return (
                  <button
                    key={rightText}
                    type="button"
                    disabled={!activeLeftId}
                    onClick={() => handleSelectRight(rightText)}
                    className={`w-full min-h-[54px] p-3 rounded-2xl border-2 text-left font-bold text-sm transition-all flex items-center justify-between gap-2 ${
                      isUsedByActive
                        ? "bg-violet-100 border-violet-500 text-violet-900"
                        : activeLeftId
                          ? "bg-skysoft/60 border-sky-300 text-slate-900 hover:bg-sky-100 cursor-pointer"
                          : isUsedBy
                            ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                            : "bg-slate-50 border-slate-200 text-slate-600"
                    }`}
                  >
                    <span>{rightText}</span>
                    {isUsedBy && (
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-white text-emerald-700 border border-emerald-200">
                        Dipilih
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
