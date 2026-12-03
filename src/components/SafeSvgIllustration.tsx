"use client";

import React, { useEffect, useState } from "react";
import { getCachedSvgSync, getSvgIllustrationBySlug } from "@/lib/svg-bank";
import type { VisualIllustration } from "@/types/agents";
import type { SvgIllustrationRecord } from "@/types/student";

interface SafeSvgIllustrationProps {
  illustration?: VisualIllustration;
  illustrationId?: string;
  needsVisual?: boolean;
  isLoadingVisual?: boolean;
}

/**
 * Merender aset visual Hybrid dari Agent 5 maupun Bank Ilustrasi SVG (`svg_illustrations` via illustration_id):
 * 1. illustration_id (Bank SVG): lookup cache memori/localStorage instan -> Supabase, selalu tersanitasi
 * 2. geometry_svg / custom_svg: inline SVG presisi dari Agent 5
 * 3. twemoji_icon / twemoji_grid / wikimedia_photo
 */
export default function SafeSvgIllustration({
  illustration,
  illustrationId,
  needsVisual,
  isLoadingVisual,
}: SafeSvgIllustrationProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [bankSvg, setBankSvg] = useState<SvgIllustrationRecord | null>(() =>
    illustrationId ? getCachedSvgSync(illustrationId) : null
  );
  const [loadingBankSvg, setLoadingBankSvg] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [illustration?.questionId, illustration?.imageUrl]);

  useEffect(() => {
    if (!illustrationId || illustration?.svgCode) {
      setBankSvg(null);
      setLoadingBankSvg(false);
      return;
    }

    let cancelled = false;
    const syncHit = getCachedSvgSync(illustrationId);
    setBankSvg(syncHit);
    if (!syncHit) {
      setLoadingBankSvg(true);
    }

    void getSvgIllustrationBySlug(illustrationId)
      .then((found) => {
        if (!cancelled && found) {
          setBankSvg(found);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingBankSvg(false);
      });

    return () => {
      cancelled = true;
    };
  }, [illustrationId, illustration?.svgCode]);

  // Prioritas 1: Render langsung dari Bank Ilustrasi SVG jika soal memakai `illustration_id`
  if (!illustration && illustrationId) {
    if (bankSvg?.svg_code) {
      return (
        <figure className="rounded-xl bg-slate-50 border-2 border-slate-300 p-2 sm:p-2.5 space-y-1 print:border-slate-400 print:bg-white">
          <div
            aria-label={bankSvg.title}
            className="w-full max-w-[340px] mx-auto overflow-hidden rounded-lg [&>svg]:max-h-[175px] sm:[&>svg]:max-h-[195px] [&>svg]:w-auto [&>svg]:max-w-full [&>svg]:mx-auto [&>svg]:block"
            dangerouslySetInnerHTML={{ __html: bankSvg.svg_code }}
          />
          <figcaption className="text-center text-xs font-semibold text-slate-800">
            {bankSvg.title}
          </figcaption>
        </figure>
      );
    }

    if (loadingBankSvg) {
      return (
        <div
          aria-live="polite"
          className="min-h-[100px] rounded-xl bg-skysoft border-2 border-sky-200 flex items-center justify-center text-sky-900 p-3 text-xs sm:text-sm font-bold"
        >
          Memuat ilustrasi SVG ({illustrationId})...
        </div>
      );
    }

    return null;
  }

  if (!illustration) {
    if (needsVisual && isLoadingVisual) {
      return (
        <div
          aria-live="polite"
          className="min-h-[100px] rounded-xl bg-skysoft border-2 border-sky-200 flex flex-col items-center justify-center gap-1 text-sky-900 p-3 no-print"
        >
          <span className="text-xs sm:text-sm font-bold">Menyiapkan ilustrasi soal...</span>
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
      <figure className="rounded-xl bg-slate-50 border-2 border-slate-300 p-2 sm:p-2.5 space-y-1 print:border-slate-400 print:bg-white">
        <div
          aria-label={illustration.altText}
          className="w-full max-w-[340px] mx-auto overflow-hidden rounded-lg [&>svg]:max-h-[175px] sm:[&>svg]:max-h-[195px] [&>svg]:w-auto [&>svg]:max-w-full [&>svg]:mx-auto [&>svg]:block"
          dangerouslySetInnerHTML={{ __html: illustration.svgCode }}
        />
        {illustration.caption && (
          <figcaption className="text-center text-xs font-semibold text-slate-800">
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
      <figure className="rounded-xl bg-sunny/70 border-2 border-amber-300 p-2.5 space-y-1.5">
        <div
          className="flex flex-wrap items-center justify-center gap-2.5 max-w-sm mx-auto"
          aria-label={illustration.altText}
        >
          {Array.from({ length: count }).map((_, idx) => (
            <img
              key={idx}
              src={illustration.imageUrl}
              alt={idx === 0 ? illustration.altText : ""}
              width={40}
              height={40}
              loading="eager"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="w-10 h-10 object-contain"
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
      <figure className="rounded-xl bg-skysoft/70 border-2 border-sky-200 p-2.5 flex flex-col items-center gap-1.5">
        <img
          src={illustration.imageUrl}
          alt={illustration.altText}
          width={64}
          height={64}
          loading="eager"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-16 h-16 object-contain"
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
    <figure className="rounded-xl bg-slate-50 border-2 border-slate-200 p-2.5 flex flex-col items-center gap-1.5">
      <img
        src={illustration.imageUrl}
        alt={illustration.altText}
        width={300}
        height={160}
        loading="eager"
        decoding="async"
        onError={() => setImgFailed(true)}
        className="w-full max-w-[300px] max-h-40 object-contain rounded-lg bg-white border border-slate-200"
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
