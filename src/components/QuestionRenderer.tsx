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
import BidiText from "@/components/BidiText";
import SafeSvgIllustration from "@/components/SafeSvgIllustration";
import { SUBJECT_CARD_THEMES } from "@/components/SubjectVisualAssets";
import type {
  QuestionFormat,
  QuizQuestionWithVisual,
  StudentAnswerValue,
  SubjectName,
} from "@/types/agents";

interface QuestionRendererProps {
  question: QuizQuestionWithVisual;
  questionIndex: number;
  subject?: SubjectName;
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

// Palet tinta pasangan selaras identitas CerdasSD (semua >= 5.02:1 pada putih)
const MATCH_PALETTE = [
  { stroke: "#0369A1", badgeBg: "bg-sky-700", cardBorder: "border-sky-700", socketFill: "bg-sky-700 border-sky-700" },
  { stroke: "#047857", badgeBg: "bg-emerald-700", cardBorder: "border-emerald-700", socketFill: "bg-emerald-700 border-emerald-700" },
  { stroke: "#B45309", badgeBg: "bg-amber-700", cardBorder: "border-amber-700", socketFill: "bg-amber-700 border-amber-700" },
  { stroke: "#334155", badgeBg: "bg-slate-700", cardBorder: "border-slate-700", socketFill: "bg-slate-700 border-slate-700" },
  { stroke: "#0F766E", badgeBg: "bg-teal-700", cardBorder: "border-teal-700", socketFill: "bg-teal-700 border-teal-700" },
];

interface ArrowLine {
  id: string;
  xStart: number;
  yStart: number;
  xLineEnd: number;
  yLineEnd: number;
  headPoints: string;
  color: string;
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
  subject,
  value,
  isLoadingVisuals = false,
  onChange,
}: QuestionRendererProps) {
  const subjectTheme = subject
    ? SUBJECT_CARD_THEMES[subject] ?? SUBJECT_CARD_THEMES.Matematika
    : null;
  const [showHint, setShowHint] = useState(false);
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);
  const [arrowLines, setArrowLines] = useState<ArrowLine[]>([]);
  const [boardSize, setBoardSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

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
    setBoardSize({
      width: Math.max(Math.round(boardRect.width), 1),
      height: Math.max(Math.round(boardRect.height), 1),
    });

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

      // Titik pusat soket kanan pada kartu kiri & soket kiri pada kartu kanan
      const sx = leftRect.right - boardRect.left;
      const sy = leftRect.top + leftRect.height / 2 - boardRect.top;
      const tx = rightRect.left - boardRect.left;
      const ty = rightRect.top + rightRect.height / 2 - boardRect.top;

      const dx = tx - sx;
      const dy = ty - sy;
      const dist = Math.hypot(dx, dy);
      if (dist < 18) return;

      const ux = dx / dist;
      const uy = dy / dist;
      const px = -uy;
      const py = ux;

      // Mulai dari tepi luar titik soket kiri (6px), ujung panah mendarat rapi di tepi soket kanan (7px)
      const xStart = sx + ux * 6;
      const yStart = sy + uy * 6;
      const tipX = tx - ux * 7;
      const tipY = ty - uy * 7;

      // Kepala panah ramping proporsional (panjang 10px, lebar 9px, lekuk pangkal 2.5px)
      const headLen = 10;
      const headHalfW = 4.5;
      const notchLen = 7.5;

      const xLineEnd = tipX - ux * notchLen;
      const yLineEnd = tipY - uy * notchLen;
      const lwX = tipX - ux * headLen + px * headHalfW;
      const lwY = tipY - uy * headLen + py * headHalfW;
      const rwX = tipX - ux * headLen - px * headHalfW;
      const rwY = tipY - uy * headLen - py * headHalfW;

      const headPoints = [
        `${tipX.toFixed(1)},${tipY.toFixed(1)}`,
        `${lwX.toFixed(1)},${lwY.toFixed(1)}`,
        `${xLineEnd.toFixed(1)},${yLineEnd.toFixed(1)}`,
        `${rwX.toFixed(1)},${rwY.toFixed(1)}`,
      ].join(" ");

      lines.push({
        id: pair.id,
        xStart,
        yStart,
        xLineEnd,
        yLineEnd,
        headPoints,
        color: palette.stroke,
      });
    });

    setArrowLines(lines);
  }, [matchingValue, question.matchingPairs]);

  const resolvedFormat: QuestionFormat =
    question.format ?? question.type ?? "multiple_choice";

  useLayoutEffect(() => {
    if (resolvedFormat !== "matching") return;
    recomputeArrows();
    const rafId = requestAnimationFrame(recomputeArrows);

    const board = matchingBoardRef.current;
    if (!board) {
      return () => cancelAnimationFrame(rafId);
    }

    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => recomputeArrows()) : null;
    observer?.observe(board);
    Object.values(leftBtnRefs.current).forEach((el) => {
      if (el) observer?.observe(el);
    });
    Object.values(rightBtnRefs.current).forEach((el) => {
      if (el) observer?.observe(el);
    });
    window.addEventListener("resize", recomputeArrows);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", recomputeArrows);
    };
  }, [resolvedFormat, recomputeArrows]);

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
    <div
      className={`card-soft p-3.5 sm:p-4 space-y-3 border-2 ${
        subjectTheme ? subjectTheme.cardBorder : ""
      }`}
    >
      {/* Metadata Soal Ringkas */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
          <span className="inline-flex items-center justify-center h-7 px-2.5 rounded-lg bg-slate-900 text-white">
            Soal {questionIndex + 1}
          </span>
          <span
            className={`inline-flex items-center h-7 px-2.5 rounded-lg border ${
              subjectTheme
                ? `${subjectTheme.cardBg} ${subjectTheme.accentText} ${subjectTheme.cardBorder}`
                : "bg-skysoft text-sky-900 border-sky-200"
            }`}
          >
            {FORMAT_LABELS[resolvedFormat]}
          </span>
          <span className="inline-flex items-center h-7 px-2 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 capitalize">
            {question.difficulty}
          </span>
        </div>

        <button
          type="button"
          aria-expanded={showHint}
          onClick={() => setShowHint((prev) => !prev)}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-xl bg-sunny hover:bg-amber-200 text-slate-900 text-xs font-extrabold border-2 border-amber-700 transition-colors active:translate-y-0.5"
        >
          <HelpCircle className="w-4 h-4 text-amber-900" aria-hidden="true" />
          {showHint ? "Tutup Petunjuk" : "Petunjuk"}
        </button>
      </div>

      {/* Kotak Petunjuk */}
      {showHint && (
        <div className="p-2.5 sm:p-3 rounded-xl bg-sunny border-2 border-amber-300 text-slate-900 text-sm font-semibold">
          <span className="font-extrabold text-amber-900">Petunjuk: </span>
          <BidiText text={question.hint} />
        </div>
      )}

      {/* Ilustrasi Inline SVG dari Agent 5 atau Bank Ilustrasi SVG (`illustration_id`) */}
      {(question.illustration ||
        question.illustration_id ||
        (question.needsVisual && isLoadingVisuals)) && (
        <SafeSvgIllustration
          illustration={question.illustration}
          illustrationId={question.illustration_id}
          needsVisual={question.needsVisual}
          isLoadingVisual={isLoadingVisuals}
        />
      )}

      {/* Kotak Narasi Khusus Soal Cerita */}
      {resolvedFormat === "story_problem" && question.storyContext && (
        <div className="p-3 rounded-xl bg-sunny/70 border-2 border-amber-300 text-slate-900 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-900">
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            Cerita Singkat
          </div>
          <p className="text-sm sm:text-base leading-relaxed font-semibold">
            <BidiText text={question.storyContext} />
          </p>
        </div>
      )}

      {/* Teks Pertanyaan Utama (tetap penuh, lega, dan jelas dibaca) */}
      <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
        <BidiText text={question.prompt} />
      </h1>

      {/* FORMAT 1 & 5: MULTIPLE CHOICE & STORY PROBLEM */}
      {(resolvedFormat === "multiple_choice" ||
        resolvedFormat === "story_problem") &&
        hasOptions && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {question.options!.map((opt, idx) => {
              const selected = value === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChange(opt)}
                  className={`min-h-[48px] flex items-center gap-2.5 p-2.5 sm:p-3 rounded-xl border-2 text-left transition-colors active:translate-y-0.5 ${
                    selected
                      ? "bg-sky-700 border-sky-800 text-white shadow-playful-sky"
                      : "bg-white border-slate-500 text-slate-900 hover:border-sky-700 hover:bg-skysoft/60"
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-sm shrink-0 ${
                      selected
                        ? "bg-white text-sky-900"
                        : "bg-slate-100 border border-slate-300 text-slate-900"
                    }`}
                  >
                    {OPTION_LETTERS[idx] ?? idx + 1}
                  </span>
                  <span className="font-bold text-sm sm:text-base leading-snug">
                    <BidiText text={opt} />
                  </span>
                </button>
              );
            })}
          </div>
        )}

      {/* FORMAT 2: TRUE / FALSE */}
      {resolvedFormat === "true_false" && (
        <div className="grid grid-cols-2 gap-3">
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
                className={`min-h-[56px] flex flex-row items-center justify-center gap-2 p-3 rounded-xl border-2 font-display text-base sm:text-lg font-bold transition-colors active:translate-y-0.5 ${
                  selected ? choice.active : choice.idle
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                {choice.label}
              </button>
            );
          })}
        </div>
      )}

      {/* FORMAT 3: SHORT ANSWER (+ Fallback aman jika opsi/pasangan tidak tersedia) */}
      {(resolvedFormat === "short_answer" ||
        ((resolvedFormat === "multiple_choice" ||
          resolvedFormat === "story_problem") &&
          !hasOptions) ||
        (resolvedFormat === "matching" && !hasMatchingPairs)) && (
        <div className="space-y-1.5">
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
            className="w-full min-h-[48px] px-3.5 rounded-xl border-2 border-emerald-600 bg-white text-base sm:text-lg font-bold text-slate-900 placeholder:text-slate-600 focus:border-emerald-800"
          />
        </div>
      )}

      {/* FORMAT 4: MATCHING DENGAN GARIS PANAH PENGHUBUNG */}
      {resolvedFormat === "matching" && hasMatchingPairs && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-skysoft border border-sky-200 px-3 py-2 rounded-xl">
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
                Reset
              </button>
            )}
          </div>

          <div
            ref={matchingBoardRef}
            className="relative grid grid-cols-[minmax(0,1fr)_56px_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_104px_minmax(0,1fr)] items-start"
          >
            {/* Layer SVG Panah Penghubung Presisi (koordinat 1:1 piksel, kepala panah ramping) */}
            {boardSize.width > 0 && boardSize.height > 0 && (
              <svg
                width={boardSize.width}
                height={boardSize.height}
                viewBox={`0 0 ${boardSize.width} ${boardSize.height}`}
                className="pointer-events-none absolute inset-0 overflow-visible z-10"
                aria-hidden="true"
              >
                {arrowLines.map((line) => (
                  <g key={line.id}>
                    <line
                      x1={line.xStart.toFixed(1)}
                      y1={line.yStart.toFixed(1)}
                      x2={line.xLineEnd.toFixed(1)}
                      y2={line.yLineEnd.toFixed(1)}
                      stroke="#FFFFFF"
                      strokeOpacity="0.92"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <line
                      x1={line.xStart.toFixed(1)}
                      y1={line.yStart.toFixed(1)}
                      x2={line.xLineEnd.toFixed(1)}
                      y2={line.yLineEnd.toFixed(1)}
                      stroke={line.color}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <polygon
                      points={line.headPoints}
                      fill={line.color}
                      stroke="#FFFFFF"
                      strokeWidth="0.75"
                      strokeLinejoin="round"
                    />
                  </g>
                ))}
              </svg>
            )}

            {/* Kolom Kiri */}
            <div className="space-y-2 min-w-0">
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
                    className={`relative w-full min-h-[46px] p-2 sm:p-2.5 pr-4 rounded-xl border-2 text-left transition-colors active:translate-y-0.5 flex items-center gap-2 min-w-0 ${
                      isActive
                        ? "bg-sky-700 border-sky-900 text-white shadow-playful-sky"
                        : pairedRight
                          ? `bg-white ${palette.cardBorder} text-slate-900`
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
                      <BidiText text={pair.left} />
                    </span>
                    {/* Titik soket sambungan kanan */}
                    <span
                      aria-hidden="true"
                      className={`absolute -right-[6px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 ring-2 ring-white z-20 ${
                        isActive
                          ? "bg-sky-700 border-sky-900"
                          : pairedRight
                            ? palette.socketFill
                            : "bg-white border-slate-500"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Lorong Tengah untuk Garis Panah */}
            <div aria-hidden="true" />

            {/* Kolom Kanan */}
            <div className="space-y-2 min-w-0">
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
                    className={`relative w-full min-h-[46px] p-2 sm:p-2.5 pl-4 rounded-xl border-2 text-left font-bold text-xs sm:text-sm leading-snug transition-colors active:translate-y-0.5 flex items-center justify-between gap-1.5 min-w-0 ${
                      isPairedToActive
                        ? "bg-sky-50 border-sky-800 text-slate-900"
                        : isPaired && palette
                          ? `bg-white ${palette.cardBorder} text-slate-900`
                          : activeLeftId
                            ? "bg-white border-sky-700 text-slate-900 hover:bg-skysoft"
                            : "bg-slate-50 border-slate-400 text-slate-700"
                    }`}
                  >
                    {/* Titik soket sambungan kiri */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[6px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 ring-2 ring-white z-20 ${
                        isPaired && palette
                          ? palette.socketFill
                          : activeLeftId
                            ? "bg-white border-sky-700"
                            : "bg-white border-slate-400"
                      }`}
                    />
                    <span className="break-words min-w-0">
                      <BidiText text={rightText} />
                    </span>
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
