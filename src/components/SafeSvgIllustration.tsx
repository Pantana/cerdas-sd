"use client";

import React from "react";
import type { VisualIllustration } from "@/types/agents";

interface SafeSvgIllustrationProps {
  illustration?: VisualIllustration;
  needsVisual?: boolean;
  isLoadingVisual?: boolean;
}

/**
 * Merender ilustrasi inline SVG ringan dari Agent 5.
 * Menggunakan tinggi terpesan (h-44) saat lazy-loading agar bebas layout shift (CLS).
 */
export default function SafeSvgIllustration({
  illustration,
  needsVisual,
  isLoadingVisual,
}: SafeSvgIllustrationProps) {
  if (!illustration?.svgCode) {
    if (needsVisual && isLoadingVisual) {
      return (
        <div
          aria-live="polite"
          className="h-44 rounded-2xl bg-skysoft border-2 border-sky-200 flex flex-col items-center justify-center gap-2 text-sky-900 p-4"
        >
          <span className="text-sm font-bold">Menggambar ilustrasi soal...</span>
          <span className="text-xs text-slate-700">
            Kamu sudah bisa membaca pertanyaannya sambil menunggu gambar siap.
          </span>
        </div>
      );
    }
    return null;
  }

  return (
    <figure className="rounded-2xl bg-slate-50 border-2 border-slate-200/80 p-3 sm:p-4 space-y-2">
      <div
        aria-label={illustration.altText}
        className="w-full max-w-[300px] mx-auto overflow-hidden rounded-xl"
        dangerouslySetInnerHTML={{ __html: illustration.svgCode }}
      />
      {illustration.caption && (
        <figcaption className="text-center text-xs font-semibold text-slate-700">
          {illustration.caption}
        </figcaption>
      )}
    </figure>
  );
}
