"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Link2,
  RotateCcw,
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

// Warna panah dan lencana nomor pasangan (semua terverifikasi >= 5.02:1 pada putih)
const MATCH_PALETTE = [
  { stroke: "#0369A1", badgeBg: "bg-sky-700", cardTint: "bg-sky-50 border-sky-700" },
  { stroke: "#047857", badgeBg: "bg-emerald-700", cardTint: "bg-emerald-50 border-emerald-700" },
  { stroke: "#B45309", badgeBg: "bg-amber-700", cardTint: "bg-amber-50 border-amber-700" },
  { stroke: "#6D28D9", badgeBg: "bg-violet-700", cardTint: "bg-violet-50 border-violet-700" },
  { stroke: "#BE123C", badgeBg: "bg-rose-700", cardTint: "bg-rose-50 border-rose-700" },
];

interface ArrowLine {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  markerId: string;
}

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
  const [arrowLines, setArrowLines] = useState<ArrowLine[]>([]);

  const matchingBoardRef = useRef<HTMLDivElement | null>(null);
  const leftBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const rightBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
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

  const matchingValue: Record<string, string> = useMemo(
    () => (value && typeof value === "object" && !Array.isArray(value) ? value : {}),
    [value]
  );

  const recomputeArrows = useCallback(() => {
    const board = matchingBoardRef.current;
    const pairs = question.matchingPairs;
    if (!board || !pairs || pairs.length === 0) {
      setArrowLines([]);
      return;
    }

    const boardRect = board.getBoundingClientRect();
    const lines: ArrowLine[] = [];

    pairs.forEach((pair, idx) => {
      const rightText = matchingValue[pair.id];
      if (!rightText) return;

      const leftEl = leftBtnRefs.current[pair.id];
      const rightEl = rightBtnRefs.current[rightText];
      if (!leftEl || !rightEl) return;

      const leftRect = leftEl.getBoundingClientRect();
      const rightRect = rightEl.getBoundingClientRect();
      const palette = MATCH_PALETTE[idx % MATCH_PALETTE.length];

      lines.push({
        id: pair.id,
        x1: leftRect.right - boardRect.left,
        y1: leftRect.top + leftRect.height / 2 - boardRect.top,
        x2: rightRect.left - boardRect.left - 3,
        y2: rightRect.top + rightRect.height / 2 - boardRect.top,
        color: palette.stroke,
        markerId: `arrow-${question.id}-${idx}`,
      });
    });

    setArrowLines(lines);
  }, [matchingValue, question.id, question.matchingPairs]);

  useLayoutEffect(() => {
    if (question.format !== "matching") return;
    recomputeArrows();

    const board = matchingBoardRef.current;
    if (!board) return;

    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => recomputeArrows()) : null;
    observer?.observe(board);
    window.addEventListener("resize", recomputeArrows);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", recomputeArrows);
    };
  }, [question.format, recomputeArrows]);

  const handleSelectRight = (rightText: string) => {
    if (!activeLeftId) return;

    // Pastikan setiap pasangan kanan hanya terhubung ke satu kotak kiri (1-to-1 rapi)
    const nextMap: Record<string, string> = {};
    for (const [leftKey, pairedVal] of Object.entries(matchingValue)) {
      if (pairedVal !== rightText && leftKey !== activeLeftId) {
        nextMap[leftKey] = pairedVal;
      }
    }
    nextMap[activeLeftId] = rightText;
    onChange(nextMap);

    const nextUnfilled = question.matchingPairs?.find(
      (p) => p.id !== activeLeftId && !nextMap[p.id]
    );
    setActiveLeftId(nextUnfilled?.id ?? null);
  };

  const handleResetMatching = () => {
    onChange({});
    setActiveLeftId(question.matchingPairs?.[0]?.id ?? null);
  };

  const hasOptions = Array.isArray(question.options) && question.options.length > 0;
  const hasMatchingPairs =
    Array.isArray(question.matchingPairs) && question.matchingPairs.length > 0;
  const matchedCount = Object.keys(matchingValue).length;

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
              idle: "bg-mintsoft border-emerald-700 text-slate-900 hover:bg-emerald-100",
            },
            {
              label: "Salah",
              icon: XCircle,
              active: "bg-rose-700 border-rose-800 text-white shadow-playful",
              idle: "bg-rose-50 border-rose-700 text-slate-900 hover:bg-rose-100",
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
                className={`min-h-[72px] flex flex-col sm:flex-row items-center justify-center gap-2 p-4 rounded-xl border-2 font-display text-lg font-bold transition-colors active:translate-y-0.5 ${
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
            className="w-full min-h-[56px] px-4 rounded-xl border-2 border-emerald-600 bg-white text-lg font-bold text-slate-900 placeholder:text-slate-600 focus:border-emerald-800"
          />
        </div>
      )}

      {/* FORMAT 4: MATCHING DENGAN GARIS PANAH PENGHUBUNG */}
      {question.format === "matching" && hasMatchingPairs && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-skysoft border border-sky-200 px-3.5 py-2.5 rounded-xl">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-sky-900">
              <Link2 className="w-4 h-4 shrink-0 text-sky-800" aria-hidden="true" />
              <span>
                Ketuk kotak di <strong>Kiri</strong>, lalu ketuk pasangannya di{" "}
                <strong>Kanan</strong> untuk menarik panah.
              </span>
            </div>
            {matchedCount > 0 && (
              <button
                type="button"
                onClick={handleResetMatching}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border-2 border-slate-500 text-xs font-extrabold text-slate-900 active:translate-y-0.5"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Pasangan
              </button>
            )}
          </div>

          <div
            ref={matchingBoardRef}
            className="relative grid grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_84px_minmax(0,1fr)] items-start"
          >
            {/* Layer SVG Panah Penghubung antar Pasangan */}
            <svg
              className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-10"
              aria-hidden="true"
            >
              <defs>
                {arrowLines.map((line) => (
                  <marker
                    key={line.markerId}
                    id={line.markerId}
                    viewBox="0 0 10 10"
                    refX="8.5"
                    refY="5"
                    markerWidth="6.5"
                    markerHeight="6.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill={line.color} />
                  </marker>
                ))}
              </defs>
              {arrowLines.map((line) => {
                const midX = (line.x1 + line.x2) / 2;
                const d = `M ${line.x1.toFixed(1)} ${line.y1.toFixed(1)} C ${midX.toFixed(1)} ${line.y1.toFixed(1)}, ${midX.toFixed(1)} ${line.y2.toFixed(1)}, ${line.x2.toFixed(1)} ${line.y2.toFixed(1)}`;
                return (
                  <g key={line.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke={line.color}
                      strokeWidth="3"
                      strokeLinecap="round"
                      markerEnd={`url(#${line.markerId})`}
                    />
                    <circle
                      cx={line.x1}
                      cy={line.y1}
                      r="4.5"
                      fill={line.color}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Kolom Kiri */}
            <div className="space-y-2.5 min-w-0">
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-800 px-1">
                Pilihan Kiri
              </div>
              {question.matchingPairs!.map((pair, idx) => {
                const isActive = activeLeftId === pair.id;
                const pairedRight = matchingValue[pair.id];
                const palette = MATCH_PALETTE[idx % MATCH_PALETTE.length];
                return (
                  <button
                    key={pair.id}
                    ref={(el) => {
                      leftBtnRefs.current[pair.id] = el;
                    }}
                    type="button"
                    aria-pressed={isActive}
                    aria-label={`${pair.left}${pairedRight ? `, dipasangkan dengan ${pairedRight}` : ""}`}
                    onClick={() => setActiveLeftId(pair.id)}
                    className={`w-full min-h-[54px] p-2.5 sm:p-3 rounded-xl border-2 text-left transition-colors active:translate-y-0.5 flex items-center gap-2 min-w-0 ${
                      isActive
                        ? "bg-sky-700 border-sky-900 text-white shadow-playful-sky"
                        : pairedRight
                          ? `${palette.cardTint} text-slate-900`
                          : "bg-white border-slate-500 text-slate-900 hover:border-sky-700 hover:bg-skysoft/50"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-extrabold shrink-0 ${
                        isActive
                          ? "bg-white text-sky-900"
                          : pairedRight
                            ? `${palette.badgeBg} text-white`
                            : "bg-slate-200 text-slate-900"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-bold text-xs sm:text-sm leading-snug break-words min-w-0">
                      {pair.left}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Lorong Tengah untuk Garis Panah */}
            <div aria-hidden="true" />

            {/* Kolom Kanan */}
            <div className="space-y-2.5 min-w-0">
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-800 px-1">
                Pasangan Kanan
              </div>
              {shuffledRightOptions.map((rightText) => {
                const pairedLeftIndex = question.matchingPairs!.findIndex(
                  (p) => matchingValue[p.id] === rightText
                );
                const isPaired = pairedLeftIndex >= 0;
                const pairedLeftId = isPaired ? question.matchingPairs![pairedLeftIndex].id : null;
                const isPairedToActive = Boolean(pairedLeftId && pairedLeftId === activeLeftId);
                const palette = isPaired
                  ? MATCH_PALETTE[pairedLeftIndex % MATCH_PALETTE.length]
                  : null;

                return (
                  <button
                    key={rightText}
                    ref={(el) => {
                      rightBtnRefs.current[rightText] = el;
                    }}
                    type="button"
                    disabled={!activeLeftId}
                    aria-label={`${rightText}${isPaired ? `, terhubung dengan pilihan nomor ${pairedLeftIndex + 1}` : ""}`}
                    onClick={() => handleSelectRight(rightText)}
                    className={`w-full min-h-[54px] p-2.5 sm:p-3 rounded-xl border-2 text-left font-bold text-xs sm:text-sm leading-snug transition-colors active:translate-y-0.5 flex items-center justify-between gap-1.5 min-w-0 ${
                      isPairedToActive
                        ? "bg-sky-100 border-sky-800 text-slate-900"
                        : isPaired && palette
                          ? `${palette.cardTint} text-slate-900`
                          : activeLeftId
                            ? "bg-white border-sky-700 text-slate-900 hover:bg-skysoft"
                            : "bg-slate-100 border-slate-400 text-slate-700"
                    }`}
                  >
                    <span className="break-words min-w-0">{rightText}</span>
                    {isPaired && palette && (
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-extrabold text-white shrink-0 ${palette.badgeBg}`}
                      >
                        {pairedLeftIndex + 1}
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
