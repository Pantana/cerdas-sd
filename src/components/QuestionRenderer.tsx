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
  isLoadingVisuals?: boolean;
  onChange: (value: StudentAnswerValue) => void;
}

const FORMAT_LABELS: Record<QuestionFormat, string> = {
  multiple_choice: "Pilihan Ganda",
  short_answer: "Isian Singkat",
  matching: "Menjodohkan",
  true_false: "Benar / Salah",
  story_problem: "Soal Cerita",
};

const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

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
  isLoadingVisuals = false,
  onChange,
}: QuestionRendererProps) {
  const [showHint, setShowHint] = useState(false);
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);

  React.useEffect(() => {
    setShowHint(false);
    setActiveLeftId(null);
  }, [question.id]);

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
    const nextUnfilled = question.matchingPairs?.find(
      (p) => p.id !== activeLeftId && !nextMap[p.id]
    );
    setActiveLeftId(nextUnfilled?.id ?? null);
  };

  const hasOptions = Array.isArray(question.options) && question.options.length > 0;
  const hasMatchingPairs =
    Array.isArray(question.matchingPairs) && question.matchingPairs.length > 0;

  return (
    <div className="card-soft p-5 sm:p-6 space-y-5">
      {/* Metadata Soal */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <span className="inline-flex items-center justify-center h-7 px-3 rounded-lg bg-slate-900 text-white">
            Soal {questionIndex + 1}
          </span>
          <span className="inline-flex items-center h-7 px-3 rounded-lg bg-skysoft text-sky-900 border border-sky-200">
            {FORMAT_LABELS[question.format]}
          </span>
          <span className="inline-flex items-center h-7 px-2.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 capitalize">
            {question.difficulty}
          </span>
        </div>

        <button
          type="button"
          aria-expanded={showHint}
          onClick={() => setShowHint((prev) => !prev)}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-sunny hover:bg-amber-200 text-slate-900 text-xs font-extrabold border-2 border-amber-700 transition-colors active:translate-y-0.5"
        >
          <HelpCircle className="w-4 h-4 text-amber-900" aria-hidden="true" />
          {showHint ? "Tutup Petunjuk" : "Lihat Petunjuk"}
        </button>
      </div>

      {/* Kotak Petunjuk */}
      {showHint && (
        <div className="p-3.5 rounded-xl bg-sunny border-2 border-amber-300 text-slate-900 text-sm font-semibold">
          <span className="font-extrabold text-amber-900">Petunjuk: </span>
          {question.hint}
        </div>
      )}

      {/* Ilustrasi Inline SVG dari Agent 5 (Lazy-loaded tanpa layout shift) */}
      {(question.illustration || (question.needsVisual && isLoadingVisuals)) && (
        <SafeSvgIllustration
          illustration={question.illustration}
          needsVisual={question.needsVisual}
          isLoadingVisual={isLoadingVisuals}
        />
      )}

      {/* Kotak Narasi Khusus Soal Cerita */}
      {question.format === "story_problem" && question.storyContext && (
        <div className="p-4 rounded-xl bg-sunny/70 border-2 border-amber-300 text-slate-900 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-900">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            Cerita Singkat
          </div>
          <p className="text-sm sm:text-base leading-relaxed font-semibold">
            {question.storyContext}
          </p>
        </div>
      )}

      {/* Teks Pertanyaan Utama */}
      <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
        {question.prompt}
      </h1>

      {/* FORMAT 1 & 5: MULTIPLE CHOICE & STORY PROBLEM */}
      {(question.format === "multiple_choice" ||
        question.format === "story_problem") &&
        hasOptions && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options!.map((opt, idx) => {
              const selected = value === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChange(opt)}
                  className={`min-h-[56px] flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-colors active:translate-y-0.5 ${
                    selected
                      ? "bg-sky-700 border-sky-800 text-white shadow-playful-sky"
                      : "bg-white border-slate-500 text-slate-900 hover:border-sky-700 hover:bg-skysoft/60"
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center font-display font-bold text-sm shrink-0 ${
                      selected
                        ? "bg-white text-sky-900"
                        : "bg-slate-100 border border-slate-300 text-slate-900"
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

      {/* FORMAT 2: TRUE / FALSE */}
      {question.format === "true_false" && (
        <div className="grid grid-cols-2 gap-3.5">
          {[
            {
              label: "Benar",
              icon: CheckCircle2,
              active: "bg-emerald-700 border-emerald-800 text-white shadow-playful-mint",
              idle: "bg-mintsoft border-emerald-300 text-slate-900 hover:border-emerald-700",
            },
            {
              label: "Salah",
              icon: XCircle,
              active: "bg-rose-700 border-rose-800 text-white shadow-playful",
              idle: "bg-rose-50 border-rose-300 text-slate-900 hover:border-rose-700",
            },
          ].map((choice) => {
            const Icon = choice.icon;
            const selected = value === choice.label;
            return (
              <button
                key={choice.label}
                type="button"
                aria-pressed={selected}
                onClick={() => onChange(choice.label)}
                className={`min-h-[72px] flex flex-col sm:flex-row items-center justify-center gap-2 p-4 rounded-xl border-2 font-display text-lg font-bold transition-colors ${
                  selected ? choice.active : choice.idle
                }`}
              >
                <Icon className="w-6 h-6" aria-hidden="true" />
                {choice.label}
              </button>
            );
          })}
        </div>
      )}

      {/* FORMAT 3: SHORT ANSWER (+ Fallback aman jika opsi/pasangan tidak tersedia) */}
      {(question.format === "short_answer" ||
        ((question.format === "multiple_choice" ||
          question.format === "story_problem") &&
          !hasOptions) ||
        (question.format === "matching" && !hasMatchingPairs)) && (
        <div className="space-y-2">
          <label
            htmlFor={`short-${question.id}`}
            className="block text-xs font-extrabold uppercase tracking-wide text-slate-800"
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
            className="w-full min-h-[56px] px-4 rounded-xl border-2 border-emerald-400 bg-white text-lg font-bold text-slate-900 placeholder:text-slate-600 focus:border-emerald-700"
          />
        </div>
      )}

      {/* FORMAT 4: MATCHING (Tap-to-Pair Ramah Layar Sentuh & Keyboard) */}
      {question.format === "matching" && hasMatchingPairs && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-sky-900 bg-skysoft border border-sky-200 px-3.5 py-2.5 rounded-xl">
            <Link2 className="w-4 h-4 shrink-0 text-sky-800" aria-hidden="true" />
            <span>
              Pilih 1 kotak di <strong>Kiri</strong>, lalu pilih pasangannya di{" "}
              <strong>Kanan</strong>.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-800 px-1">
                Pilihan Kiri
              </div>
              {question.matchingPairs!.map((pair, idx) => {
                const isActive = activeLeftId === pair.id;
                const pairedRight = matchingValue[pair.id];
                return (
                  <button
                    key={pair.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveLeftId(pair.id)}
                    className={`w-full min-h-[54px] p-3 rounded-xl border-2 text-left transition-colors flex items-center justify-between gap-2 ${
                      isActive
                        ? "bg-sky-700 border-sky-800 text-white"
                        : pairedRight
                          ? "bg-mintsoft border-emerald-400 text-slate-900"
                          : "bg-white border-slate-300 text-slate-900 hover:border-sky-600"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          isActive
                            ? "bg-white text-sky-900"
                            : "bg-slate-200 text-slate-900"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="font-bold text-sm">{pair.left}</span>
                    </div>
                    {pairedRight && (
                      <span
                        className={`text-xs font-extrabold px-2 py-1 rounded-md truncate max-w-[120px] ${
                          isActive
                            ? "bg-sky-900 text-white"
                            : "bg-emerald-700 text-white"
                        }`}
                      >
                        {pairedRight}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-800 px-1">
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
                    className={`w-full min-h-[54px] p-3 rounded-xl border-2 text-left font-bold text-sm transition-colors flex items-center justify-between gap-2 ${
                      isUsedByActive
                        ? "bg-sky-100 border-sky-700 text-slate-900"
                        : activeLeftId
                          ? "bg-white border-sky-500 text-slate-900 hover:bg-skysoft"
                          : isUsedBy
                            ? "bg-mintsoft border-emerald-400 text-slate-900"
                            : "bg-slate-100 border-slate-300 text-slate-700"
                    }`}
                  >
                    <span>{rightText}</span>
                    {isUsedBy && (
                      <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-emerald-700 text-white">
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
