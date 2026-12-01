"use client";

import React, { useState } from "react";
import type { VisualIllustration } from "@/types/agents";

interface SafeSvgIllustrationProps {
  illustration?: VisualIllustration;
  needsVisual?: boolean;
  isLoadingVisual?: boolean;
}

/**
 * Merender aset visual Hybrid dari Agent 5:
 * 1. geometry_svg: inline SVG presisi (pecahan, bangun datar, jam analog)
 * 2. twemoji_icon: ikon vektor terkurasi (mudah dikenali anak)
 * 3. twemoji_grid: deretan benda untuk soal berhitung kelas 1-2
 * 4. wikimedia_photo: foto edukatif Wikimedia Commons dengan dimensi terpesan (anti-CLS)
 */
export default function SafeSvgIllustration({
  illustration,
  needsVisual,
  isLoadingVisual,
}: SafeSvgIllustrationProps) {
  const [imgFailed, setImgFailed] = useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [illustration?.questionId, illustration?.imageUrl]);

  if (!illustration) {
    if (needsVisual && isLoadingVisual) {
      return (
        <div
          aria-live="polite"
          className="min-h-[180px] rounded-2xl bg-skysoft border-2 border-sky-200 flex flex-col items-center justify-center gap-2 text-sky-900 p-4"
        >
          <span className="text-sm font-bold">Menyiapkan ilustrasi soal...</span>
          <span className="text-xs text-slate-700 text-center">
            Kamu sudah bisa membaca pertanyaannya sambil menunggu gambar siap.
          </span>
        </div>
      );
    }
    return null;
  }

  if (
    (illustration.sourceType === "geometry_svg" || illustration.sourceType === "custom_svg") &&
    illustration.svgCode
  ) {
    return (
      <figure className="rounded-2xl bg-slate-50 border-2 border-slate-300 p-3 sm:p-4 space-y-2">
        <div
          aria-label={illustration.altText}
          className="w-full max-w-[380px] mx-auto overflow-hidden rounded-xl"
          dangerouslySetInnerHTML={{ __html: illustration.svgCode }}
        />
        {illustration.caption && (
          <figcaption className="text-center text-xs sm:text-sm font-semibold text-slate-800">
            {illustration.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (imgFailed || !illustration.imageUrl) {
    return null;
  }

  if (illustration.sourceType === "twemoji_grid") {
    const count = Math.min(Math.max(illustration.gridCount ?? 4, 1), 12);
    return (
      <figure className="rounded-2xl bg-sunny/70 border-2 border-amber-300 p-4 space-y-3">
        <div
          className="flex flex-wrap items-center justify-center gap-3 max-w-sm mx-auto"
          aria-label={illustration.altText}
        >
          {Array.from({ length: count }).map((_, idx) => (
            <img
              key={idx}
              src={illustration.imageUrl}
              alt={idx === 0 ? illustration.altText : ""}
              width={48}
              height={48}
              loading="eager"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="w-12 h-12 object-contain"
            />
          ))}
        </div>
        {illustration.caption && (
          <figcaption className="text-center text-xs font-semibold text-slate-800">
            {illustration.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (illustration.sourceType === "twemoji_icon") {
    return (
      <figure className="rounded-2xl bg-skysoft/70 border-2 border-sky-200 p-4 flex flex-col items-center gap-2.5">
        <img
          src={illustration.imageUrl}
          alt={illustration.altText}
          width={96}
          height={96}
          loading="eager"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-24 h-24 object-contain"
        />
        {illustration.caption && (
          <figcaption className="text-center text-xs font-semibold text-slate-800">
            {illustration.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  // wikimedia_photo
  return (
    <figure className="rounded-2xl bg-slate-50 border-2 border-slate-200 p-3 sm:p-4 flex flex-col items-center gap-2">
      <img
        src={illustration.imageUrl}
        alt={illustration.altText}
        width={320}
        height={192}
        loading="eager"
        decoding="async"
        onError={() => setImgFailed(true)}
        className="w-full max-w-[320px] h-48 object-contain rounded-xl bg-white border border-slate-200"
      />
      {illustration.caption && (
        <figcaption className="text-center text-xs font-semibold text-slate-800">
          {illustration.caption}
        </figcaption>
      )}
      {illustration.attribution && (
        <span className="text-[11px] font-medium text-slate-600 text-center">
          {illustration.attribution}
        </span>
      )}
    </figure>
  );
}
