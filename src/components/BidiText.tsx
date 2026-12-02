"use client";

import React from "react";

const ARABIC_RUN_REGEX =
  /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+(?:\s+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+)*)/g;

const HAS_ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

interface BidiTextProps {
  text: string;
  className?: string;
}

/**
 * Merender teks campuran Indonesia (LTR) dan Arab berharakat (RTL) secara rapi
 * dengan ukuran sedikit lebih besar khusus segmen Arab agar harakat terbaca jelas di layar HP.
 */
export default function BidiText({ text, className }: BidiTextProps) {
  if (!text) return null;
  if (!HAS_ARABIC_REGEX.test(text)) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  const parts = text.split(ARABIC_RUN_REGEX);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (HAS_ARABIC_REGEX.test(part)) {
          return (
            <span
              key={idx}
              dir="rtl"
              lang="ar"
              className="inline-block font-normal text-[1.22em] leading-relaxed mx-0.5 align-baseline"
            >
              {part}
            </span>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
}
