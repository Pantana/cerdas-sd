"use client";

import React, { useEffect, useState } from "react";

interface ConfettiPiece {
  id: number;
  leftPercent: number;
  delayMs: number;
  durationMs: number;
  color: string;
  sizePx: number;
  rotateDeg: number;
}

const CONFETTI_COLORS = [
  "#0284C7",
  "#059669",
  "#F59E0B",
  "#E11D48",
  "#7C3AED",
  "#0D9488",
];

function buildPieces(count: number): ConfettiPiece[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: idx,
    leftPercent: Math.round(((idx * 37 + 11) % 94) + 3),
    delayMs: (idx % 7) * 95,
    durationMs: 1800 + (idx % 5) * 260,
    color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
    sizePx: 8 + (idx % 3) * 3,
    rotateDeg: (idx * 53) % 360,
  }));
}

/**
 * Animasi konfeti CSS ringan yang HANYA muncul sekali di halaman hasil akhir kuis.
 * Otomatis berhenti & unmount dalam 3,2 detik (mematuhi R-39) serta nonaktif pada
 * prefers-reduced-motion dan @media print.
 */
export default function CelebrationConfetti({ score }: { score: number }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        setVisible(false);
        return;
      }
    }
    const timer = window.setTimeout(() => setVisible(false), 3200);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const pieceCount = score >= 85 ? 28 : score >= 60 ? 18 : 12;
  const pieces = buildPieces(pieceCount);

  return (
    <div
      aria-hidden="true"
      className="no-print fixed inset-0 pointer-events-none overflow-hidden z-40"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.leftPercent}%`,
            width: `${p.sizePx}px`,
            height: `${Math.round(p.sizePx * 0.55)}px`,
            backgroundColor: p.color,
            animationDelay: `${p.delayMs}ms`,
            animationDuration: `${p.durationMs}ms`,
            transform: `rotate(${p.rotateDeg}deg)`,
          }}
        />
      ))}
    </div>
  );
}
