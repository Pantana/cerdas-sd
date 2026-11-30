"use client";

import React from "react";
import type { VisualIllustration } from "@/types/agents";

interface SafeSvgIllustrationProps {
  illustration?: VisualIllustration;
}

/**
 * Merender ilustrasi inline SVG ringan dari Agent 5 (Simple Visual Illustrator).
 * SVG sudah disanitasi ketat di sisi server (src/lib/svg-sanitizer.ts) tanpa script/aset eksternal.
 */
export default function SafeSvgIllustration({
  illustration,
}: SafeSvgIllustrationProps) {
  if (!illustration?.svgCode) return null;

  return (
    <figure className="rounded-2xl bg-slate-50/80 border-2 border-slate-100 p-3 sm:p-4 space-y-2">
      <div
        aria-label={illustration.altText}
        className="w-full max-w-[300px] mx-auto overflow-hidden rounded-xl"
        dangerouslySetInnerHTML={{ __html: illustration.svgCode }}
      />
      {illustration.caption && (
        <figcaption className="text-center text-xs font-semibold text-slate-500">
          {illustration.caption}
        </figcaption>
      )}
    </figure>
  );
}
