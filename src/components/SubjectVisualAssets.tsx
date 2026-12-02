"use client";

import React from "react";
import type { SubjectName } from "@/types/agents";

export interface SubjectCardTheme {
  cardBg: string;
  cardBorder: string;
  cardHover: string;
  iconBg: string;
  accentText: string;
  decorGroup:
    | "math"
    | "language"
    | "science"
    | "civics"
    | "english"
    | "sports"
    | "arts"
    | "religion"
    | "islamic";
}

export const SUBJECT_CARD_THEMES: Record<SubjectName, SubjectCardTheme> = {
  Matematika: {
    cardBg: "bg-sky-50",
    cardBorder: "border-sky-300",
    cardHover: "hover:border-sky-600 hover:bg-sky-100/80",
    iconBg: "bg-sky-100 border-sky-300 text-sky-900",
    accentText: "text-sky-950",
    decorGroup: "math",
  },
  "Bahasa Indonesia": {
    cardBg: "bg-rose-50",
    cardBorder: "border-rose-300",
    cardHover: "hover:border-rose-600 hover:bg-rose-100/80",
    iconBg: "bg-rose-100 border-rose-300 text-rose-900",
    accentText: "text-rose-950",
    decorGroup: "language",
  },
  IPAS: {
    cardBg: "bg-emerald-50",
    cardBorder: "border-emerald-300",
    cardHover: "hover:border-emerald-600 hover:bg-emerald-100/80",
    iconBg: "bg-emerald-100 border-emerald-300 text-emerald-900",
    accentText: "text-emerald-950",
    decorGroup: "science",
  },
  "Pendidikan Pancasila": {
    cardBg: "bg-amber-50",
    cardBorder: "border-amber-300",
    cardHover: "hover:border-amber-600 hover:bg-amber-100/80",
    iconBg: "bg-amber-100 border-amber-300 text-amber-950",
    accentText: "text-amber-950",
    decorGroup: "civics",
  },
  "Bahasa Inggris": {
    cardBg: "bg-indigo-50",
    cardBorder: "border-indigo-300",
    cardHover: "hover:border-indigo-600 hover:bg-indigo-100/80",
    iconBg: "bg-indigo-100 border-indigo-300 text-indigo-900",
    accentText: "text-indigo-950",
    decorGroup: "english",
  },
  PJOK: {
    cardBg: "bg-orange-50",
    cardBorder: "border-orange-300",
    cardHover: "hover:border-orange-600 hover:bg-orange-100/80",
    iconBg: "bg-orange-100 border-orange-300 text-orange-950",
    accentText: "text-orange-950",
    decorGroup: "sports",
  },
  "Seni Rupa": {
    cardBg: "bg-pink-50",
    cardBorder: "border-pink-300",
    cardHover: "hover:border-pink-600 hover:bg-pink-100/80",
    iconBg: "bg-pink-100 border-pink-300 text-pink-900",
    accentText: "text-pink-950",
    decorGroup: "arts",
  },
  "Seni Musik": {
    cardBg: "bg-violet-50",
    cardBorder: "border-violet-300",
    cardHover: "hover:border-violet-600 hover:bg-violet-100/80",
    iconBg: "bg-violet-100 border-violet-300 text-violet-900",
    accentText: "text-violet-950",
    decorGroup: "arts",
  },
  "Seni Tari": {
    cardBg: "bg-fuchsia-50",
    cardBorder: "border-fuchsia-300",
    cardHover: "hover:border-fuchsia-600 hover:bg-fuchsia-100/80",
    iconBg: "bg-fuchsia-100 border-fuchsia-300 text-fuchsia-900",
    accentText: "text-fuchsia-950",
    decorGroup: "arts",
  },
  "Seni Teater": {
    cardBg: "bg-yellow-50",
    cardBorder: "border-yellow-400",
    cardHover: "hover:border-yellow-700 hover:bg-yellow-100/80",
    iconBg: "bg-yellow-100 border-yellow-400 text-yellow-950",
    accentText: "text-yellow-950",
    decorGroup: "arts",
  },
  "Pendidikan Agama Islam": {
    cardBg: "bg-teal-50",
    cardBorder: "border-teal-300",
    cardHover: "hover:border-teal-600 hover:bg-teal-100/80",
    iconBg: "bg-teal-100 border-teal-300 text-teal-900",
    accentText: "text-teal-950",
    decorGroup: "islamic",
  },
  "Pendidikan Agama Kristen": {
    cardBg: "bg-cyan-50",
    cardBorder: "border-cyan-300",
    cardHover: "hover:border-cyan-600 hover:bg-cyan-100/80",
    iconBg: "bg-cyan-100 border-cyan-300 text-cyan-900",
    accentText: "text-cyan-950",
    decorGroup: "religion",
  },
  "Pendidikan Agama Katolik": {
    cardBg: "bg-sky-50",
    cardBorder: "border-sky-300",
    cardHover: "hover:border-sky-600 hover:bg-sky-100/80",
    iconBg: "bg-sky-100 border-sky-300 text-sky-900",
    accentText: "text-sky-950",
    decorGroup: "religion",
  },
  "Pendidikan Agama Hindu": {
    cardBg: "bg-orange-50",
    cardBorder: "border-orange-300",
    cardHover: "hover:border-orange-600 hover:bg-orange-100/80",
    iconBg: "bg-orange-100 border-orange-300 text-orange-950",
    accentText: "text-orange-950",
    decorGroup: "religion",
  },
  "Pendidikan Agama Buddha": {
    cardBg: "bg-amber-50",
    cardBorder: "border-amber-300",
    cardHover: "hover:border-amber-600 hover:bg-amber-100/80",
    iconBg: "bg-amber-100 border-amber-300 text-amber-950",
    accentText: "text-amber-950",
    decorGroup: "religion",
  },
  "Pendidikan Agama Khonghucu": {
    cardBg: "bg-red-50",
    cardBorder: "border-red-300",
    cardHover: "hover:border-red-600 hover:bg-red-100/80",
    iconBg: "bg-red-100 border-red-300 text-red-900",
    accentText: "text-red-950",
    decorGroup: "religion",
  },
  "Al-Qur'an Hadis": {
    cardBg: "bg-emerald-50",
    cardBorder: "border-emerald-300",
    cardHover: "hover:border-emerald-600 hover:bg-emerald-100/80",
    iconBg: "bg-emerald-100 border-emerald-300 text-emerald-900",
    accentText: "text-emerald-950",
    decorGroup: "islamic",
  },
  "Akidah Akhlak": {
    cardBg: "bg-teal-50",
    cardBorder: "border-teal-300",
    cardHover: "hover:border-teal-600 hover:bg-teal-100/80",
    iconBg: "bg-teal-100 border-teal-300 text-teal-900",
    accentText: "text-teal-950",
    decorGroup: "islamic",
  },
  Fikih: {
    cardBg: "bg-cyan-50",
    cardBorder: "border-cyan-300",
    cardHover: "hover:border-cyan-600 hover:bg-cyan-100/80",
    iconBg: "bg-cyan-100 border-cyan-300 text-cyan-900",
    accentText: "text-cyan-950",
    decorGroup: "islamic",
  },
  SKI: {
    cardBg: "bg-amber-50",
    cardBorder: "border-amber-300",
    cardHover: "hover:border-amber-600 hover:bg-amber-100/80",
    iconBg: "bg-amber-100 border-amber-300 text-amber-950",
    accentText: "text-amber-950",
    decorGroup: "islamic",
  },
  "Bahasa Arab": {
    cardBg: "bg-lime-50",
    cardBorder: "border-lime-400",
    cardHover: "hover:border-lime-700 hover:bg-lime-100/80",
    iconBg: "bg-lime-100 border-lime-400 text-lime-950",
    accentText: "text-lime-950",
    decorGroup: "islamic",
  },
};

export function SubjectIconSvg({
  subject,
  className = "w-6 h-6",
}: {
  subject: SubjectName;
  className?: string;
}) {
  switch (subject) {
    case "Matematika":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="4" y="4" width="11" height="11" rx="3" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.8" />
          <rect x="17" y="4" width="11" height="11" rx="3" fill="#FDE047" stroke="#A16207" strokeWidth="1.8" />
          <rect x="4" y="17" width="11" height="11" rx="3" fill="#6EE7B7" stroke="#047857" strokeWidth="1.8" />
          <rect x="17" y="17" width="11" height="11" rx="3" fill="#FDA4AF" stroke="#BE123C" strokeWidth="1.8" />
          <path d="M9.5 7V12M7 9.5H12" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 9.5H25" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <path d="M7.5 20.5L11.5 24.5M11.5 20.5L7.5 24.5" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M20 21H25M20 24H25" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "Bahasa Indonesia":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M4 7C4 5.9 4.9 5 6 5H15C15.6 5 16 5.4 16 6V26C16 25 14.5 24 13 24H6C4.9 24 4 23.1 4 22V7Z" fill="#FECDD3" stroke="#BE123C" strokeWidth="1.8" />
          <path d="M28 7C28 5.9 27.1 5 26 5H17C16.4 5 16 5.4 16 6V26C16 25 17.5 24 19 24H26C27.1 24 28 23.1 28 22V7Z" fill="#FFF1F2" stroke="#BE123C" strokeWidth="1.8" />
          <path d="M7.5 10H13M7.5 14H13M19 10H24.5M19 14H24.5" stroke="#881337" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "IPAS":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M12 5H20M13 5V12L7.5 23.5C6.8 25 7.9 27 9.6 27H22.4C24.1 27 25.2 25 24.5 23.5L19 12V5" fill="#A7F3D0" stroke="#047857" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M9.5 20H22.5" stroke="#047857" strokeWidth="1.6" />
          <circle cx="14" cy="23" r="1.5" fill="#047857" />
          <circle cx="18.5" cy="22" r="1.2" fill="#047857" />
        </svg>
      );

    case "Pendidikan Pancasila":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M16 4L26 8V16C26 22 21.5 26.5 16 28C10.5 26.5 6 22 6 16V8L16 4Z" fill="#FDE68A" stroke="#B45309" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="16,9.5 17.9,13.6 22.3,14.1 19,17.1 19.9,21.5 16,19.3 12.1,21.5 13,17.1 9.7,14.1 14.1,13.6" fill="#D97706" stroke="#78350F" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      );

    case "Bahasa Inggris":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="11" fill="#C7D2FE" stroke="#3730A3" strokeWidth="1.8" />
          <ellipse cx="16" cy="16" rx="5.2" ry="11" stroke="#3730A3" strokeWidth="1.6" />
          <line x1="5" y1="16" x2="27" y2="16" stroke="#3730A3" strokeWidth="1.6" />
          <line x1="7.5" y1="10.5" x2="24.5" y2="10.5" stroke="#3730A3" strokeWidth="1.4" />
          <line x1="7.5" y1="21.5" x2="24.5" y2="21.5" stroke="#3730A3" strokeWidth="1.4" />
        </svg>
      );

    case "PJOK":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="11" fill="#FED7AA" stroke="#C2410C" strokeWidth="1.8" />
          <polygon points="16,11 20,14 18.5,18.8 13.5,18.8 12,14" fill="#C2410C" />
          <path d="M16 5V11M26.5 13L20 14M22 25L18.5 18.8M10 25L13.5 18.8M5.5 13L12 14" stroke="#9A3412" strokeWidth="1.5" />
        </svg>
      );

    case "Seni Rupa":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M16 5C9.9 5 5 9.6 5 15.4C5 21 9.6 26 15.5 26H18C19.7 26 21 24.7 21 23C21 22.2 20.7 21.5 20.2 21C19.8 20.5 20.1 19.6 20.8 19.6H23C25.8 19.6 27 17.6 27 15C27 9.5 22.1 5 16 5Z" fill="#FBCFE8" stroke="#9D174D" strokeWidth="1.8" />
          <circle cx="11" cy="14" r="2" fill="#E11D48" />
          <circle cx="15.5" cy="10.5" r="2" fill="#F59E0B" />
          <circle cx="21" cy="13" r="2" fill="#0284C7" />
          <circle cx="12" cy="19.5" r="2" fill="#059669" />
        </svg>
      );

    case "Seni Musik":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M12 22V9L25 6V19" stroke="#5B21B6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="9.5" cy="23" r="3.5" fill="#C4B5FD" stroke="#5B21B6" strokeWidth="1.8" />
          <circle cx="22.5" cy="20" r="3.5" fill="#C4B5FD" stroke="#5B21B6" strokeWidth="1.8" />
        </svg>
      );

    case "Seni Tari":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="7.5" r="3" fill="#F5D0FE" stroke="#86198F" strokeWidth="1.8" />
          <path d="M9 15C12 13 14 13 16 14C18 15 21 15 24 12" stroke="#86198F" strokeWidth="2" strokeLinecap="round" />
          <path d="M16 14L13 21L9 26M16 14L19 21L24 25" stroke="#86198F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "Seni Teater":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M6 8C6 7 10 6 14 6C18 6 22 7 22 8V16C22 21 18.5 25 14 26C9.5 25 6 21 6 16V8Z" fill="#FEF08A" stroke="#854D0E" strokeWidth="1.8" />
          <circle cx="11" cy="14" r="1.4" fill="#0F172A" />
          <circle cx="17" cy="14" r="1.4" fill="#0F172A" />
          <path d="M10.5 18.5Q14 22 17.5 18.5" stroke="#854D0E" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22 12H26V18C26 21.5 24 24.5 20.5 25.5" stroke="#A16207" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "Al-Qur'an Hadis":
    case "Pendidikan Agama Islam":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M5 10L16 7L27 10V23L16 20L5 23V10Z" fill="#99F6E4" stroke="#0F766E" strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="16" y1="7" x2="16" y2="20" stroke="#0F766E" strokeWidth="1.8" />
          <path d="M11 25L16 21L21 25" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "Akidah Akhlak":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M16 26C16 26 6 20 6 12.5C6 9 8.8 6.5 12 6.5C14 6.5 15.3 7.5 16 8.8C16.7 7.5 18 6.5 20 6.5C23.2 6.5 26 9 26 12.5C26 20 16 26 16 26Z" fill="#99F6E4" stroke="#0F766E" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="16,11 17.3,13.8 20.3,14.2 18.1,16.2 18.7,19.2 16,17.7 13.3,19.2 13.9,16.2 11.7,14.2 14.7,13.8" fill="#0F766E" />
        </svg>
      );

    case "Fikih":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M16 5C16 5 9 13 9 18.5C9 22.6 12.1 26 16 26C19.9 26 23 22.6 23 18.5C23 13 16 5 16 5Z" fill="#A5F3FC" stroke="#0E7490" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M13 19C13 21 14.3 22.5 16 22.5" stroke="#0E7490" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "SKI":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M6 25H26M9 25V15H23V25" fill="#FDE68A" stroke="#92400E" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M10 15C10 10.5 12.8 7 16 6C19.2 7 22 10.5 22 15H10Z" fill="#FBBF24" stroke="#92400E" strokeWidth="1.8" />
          <path d="M14 25V19.5C14 18.4 14.9 17.5 16 17.5C17.1 17.5 18 18.4 18 19.5V25" fill="#FFFFFF" stroke="#92400E" strokeWidth="1.6" />
        </svg>
      );

    case "Bahasa Arab":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <rect x="5" y="6" width="22" height="20" rx="4" fill="#D9F99D" stroke="#3F6212" strokeWidth="1.8" />
          <text x="16" y="21" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1A2E05">
            ض
          </text>
        </svg>
      );

    default:
      // Agama Kristen, Katolik, Hindu, Buddha, Khonghucu: simbol lentera & buku damai yang netral dan santun
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="10.5" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.8" />
          <path d="M16 9V23M10 16H22" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="16" r="3.2" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
        </svg>
      );
  }
}

/**
 * Dekorasi aksen SVG ringan di sisi kiri & kanan halaman pengerjaan soal.
 * - Otomatis menyesuaikan kelompok mata pelajaran aktif
 * - Opacity rendah, pointer-events: none, tidak menutupi area baca soal
 * - Tersembunyi di layar HP & tablet sempit (hanya tampil pada xl+) dan selalu tersembunyi saat @media print
 */
export function ExamSideDecorations({ subject }: { subject: SubjectName }) {
  const theme = SUBJECT_CARD_THEMES[subject] ?? SUBJECT_CARD_THEMES.Matematika;
  const group = theme.decorGroup;

  const renderPattern = (side: "left" | "right") => {
    const mirror = side === "right" ? "scale(-1, 1) translate(-120, 0)" : undefined;
    switch (group) {
      case "math":
        return (
          <g transform={mirror} stroke="#0369A1" strokeWidth="2" fill="none">
            <rect x="16" y="24" width="44" height="44" rx="8" />
            <polygon points="36,115 78,180 14,180" />
            <circle cx="48" cy="240" r="24" strokeDasharray="5 4" />
            <path d="M24 310 H62 M43 291 V329" strokeWidth="3" strokeLinecap="round" />
            <path d="M26 374 H62 M26 386 H62" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case "science":
        return (
          <g transform={mirror} stroke="#047857" strokeWidth="2" fill="none">
            <path d="M24 72 C24 36 66 28 74 36 C78 66 52 86 24 72 Z" />
            <line x1="24" y1="72" x2="62" y2="44" />
            <circle cx="48" cy="154" r="10" />
            <ellipse cx="48" cy="154" rx="32" ry="12" transform="rotate(30 48 154)" />
            <ellipse cx="48" cy="154" rx="32" ry="12" transform="rotate(-30 48 154)" />
            <path d="M40 230 L28 286 H68 L56 230 Z" />
            <path d="M36 330 Q48 310 60 330 Q48 355 36 330 Z" />
          </g>
        );
      case "islamic":
      case "religion":
        return (
          <g transform={mirror} stroke="#0F766E" strokeWidth="2" fill="none">
            {/* Pola bintang segi delapan geometris islami/simetris yang santun & netral */}
            <rect x="26" y="34" width="40" height="40" />
            <rect x="26" y="34" width="40" height="40" transform="rotate(45 46 54)" />
            <path d="M22 184 V146 C22 128 34 116 46 112 C58 116 70 128 70 146 V184 Z" />
            <circle cx="46" cy="252" r="24" strokeDasharray="4 4" />
            <rect x="28" y="314" width="36" height="36" />
            <rect x="28" y="314" width="36" height="36" transform="rotate(45 46 332)" />
          </g>
        );
      case "arts":
        return (
          <g transform={mirror} stroke="#9D174D" strokeWidth="2" fill="none">
            <circle cx="44" cy="56" r="26" />
            <circle cx="34" cy="48" r="4" />
            <circle cx="52" cy="48" r="4" />
            <circle cx="44" cy="64" r="4" />
            <path d="M26 172 V128 L66 118 V162" strokeWidth="2.4" />
            <circle cx="22" cy="172" r="6" />
            <circle cx="62" cy="162" r="6" />
            <path d="M18 250 Q46 218 74 250 Q46 282 18 250 Z" />
            <path d="M22 340 Q46 312 70 340" strokeWidth="2.4" />
          </g>
        );
      case "sports":
        return (
          <g transform={mirror} stroke="#C2410C" strokeWidth="2" fill="none">
            <circle cx="46" cy="58" r="26" />
            <polygon points="46,44 57,52 53,66 39,66 35,52" />
            <path d="M16 144 H76 M16 164 H76 M16 184 H76" strokeDasharray="8 5" />
            <path d="M22 260 L46 232 L70 260" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="46" cy="330" r="20" strokeDasharray="5 5" />
          </g>
        );
      default:
        return (
          <g transform={mirror} stroke="#B45309" strokeWidth="2" fill="none">
            <rect x="18" y="32" width="52" height="62" rx="8" />
            <line x1="28" y1="50" x2="60" y2="50" />
            <line x1="28" y1="64" x2="60" y2="64" />
            <line x1="28" y1="78" x2="50" y2="78" />
            <circle cx="46" cy="164" r="26" />
            <ellipse cx="46" cy="164" rx="12" ry="26" />
            <line x1="20" y1="164" x2="72" y2="164" />
            <polygon points="46,232 52,248 70,250 56,260 60,276 46,267 32,276 36,260 22,250 40,248" />
          </g>
        );
    }
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="no-print hidden xl:block fixed left-2 top-24 bottom-8 w-[112px] pointer-events-none select-none opacity-[0.16] z-0 overflow-hidden"
      >
        <svg viewBox="0 0 112 420" className="w-full h-full">
          {renderPattern("left")}
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="no-print hidden xl:block fixed right-2 top-24 bottom-8 w-[112px] pointer-events-none select-none opacity-[0.16] z-0 overflow-hidden"
      >
        <svg viewBox="0 0 112 420" className="w-full h-full">
          {renderPattern("right")}
        </svg>
      </div>
    </>
  );
}
