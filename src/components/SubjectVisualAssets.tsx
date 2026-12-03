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
 * Menggambar pola dekorasi SVG tercustomisasi secara individual untuk masing-masing
 * dari 21 mata pelajaran SD Umum & Madrasah Ibtidaiyah (MI).
 */
function renderSubjectPattern(subject: SubjectName, side: "left" | "right") {
  const transform =
    side === "right" ? "translate(140, 14) scale(-1, 1)" : "translate(0, 0)";

  switch (subject) {
    case "Matematika":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Penggaris segitiga siku */}
          <polygon points="16,24 98,104 16,104" fill="#BAE6FD" fillOpacity="0.8" stroke="#0369A1" />
          <polygon points="28,54 66,92 28,92" fill="#FFFDF7" stroke="#0369A1" strokeWidth="1.6" />
          <path d="M24 104 V98 M36 104 V98 M48 104 V98 M60 104 V98 M72 104 V98" stroke="#0369A1" strokeWidth="1.5" />
          {/* Lingkaran pecahan 1/4 */}
          <circle cx="68" cy="170" r="32" fill="#FEF08A" fillOpacity="0.8" stroke="#B45309" />
          <path d="M68 138 V202 M36 170 H100" stroke="#B45309" strokeWidth="1.8" />
          <path d="M68 170 L68 138 A32 32 0 0 1 100 170 Z" fill="#38BDF8" fillOpacity="0.8" stroke="#0369A1" />
          {/* Kubus bangun ruang */}
          <rect x="22" y="238" width="42" height="42" rx="4" fill="#A7F3D0" fillOpacity="0.8" stroke="#047857" />
          <polygon points="22,238 40,222 82,222 64,238" fill="#D1FAE5" fillOpacity="0.85" stroke="#047857" />
          <polygon points="64,238 82,222 82,264 64,280" fill="#6EE7B7" fillOpacity="0.75" stroke="#047857" />
          {/* Simbol operasi hitung */}
          <circle cx="38" cy="332" r="19" fill="#E0F2FE" stroke="#0284C7" />
          <path d="M38 323 V341 M29 332 H47" stroke="#0369A1" strokeWidth="2.8" />
          <circle cx="88" cy="356" r="19" fill="#FCE7F3" stroke="#BE185D" />
          <path d="M81 349 L95 363 M95 349 L81 363" stroke="#BE185D" strokeWidth="2.6" />
          <circle cx="46" cy="404" r="17" fill="#FEF3C7" stroke="#D97706" />
          <path d="M38 400 H54 M38 408 H54" stroke="#B45309" strokeWidth="2.5" />
        </g>
      );

    case "Bahasa Indonesia":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Buku cerita terbuka */}
          <path d="M16 42 Q44 30 66 44 V108 Q44 96 16 108 Z" fill="#FECDD3" fillOpacity="0.85" stroke="#BE123C" />
          <path d="M116 42 Q88 30 66 44 V108 Q88 96 116 108 Z" fill="#FFF1F2" fillOpacity="0.9" stroke="#BE123C" />
          <path d="M28 60 H54 M28 74 H52 M28 88 H48 M78 60 H104 M78 74 H102 M78 88 H96" stroke="#9F1239" strokeWidth="1.8" />
          {/* Pena bulu & pensil */}
          <path d="M34 198 L86 142 L98 154 L46 210 L28 216 Z" fill="#FDE68A" fillOpacity="0.88" stroke="#B45309" />
          <line x1="78" y1="150" x2="90" y2="162" stroke="#B45309" />
          <path d="M28 216 L34 214" stroke="#0F172A" strokeWidth="3" />
          {/* Balon dialog bercerita */}
          <rect x="20" y="248" width="88" height="56" rx="15" fill="#E0F2FE" fillOpacity="0.85" stroke="#0369A1" />
          <polygon points="36,304 44,320 58,304" fill="#E0F2FE" stroke="#0369A1" />
          <path d="M34 268 H92 M34 282 H78" stroke="#0369A1" strokeWidth="2.2" />
          {/* Amplop surat persahabatan */}
          <rect x="24" y="348" width="80" height="54" rx="8" fill="#FEF3C7" fillOpacity="0.85" stroke="#D97706" />
          <polyline points="26,350 64,380 102,350" stroke="#B45309" />
          <circle cx="64" cy="380" r="6" fill="#FDA4AF" stroke="#BE123C" strokeWidth="1.6" />
        </g>
      );

    case "IPAS":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Daun tropis & fotosintesis */}
          <path d="M20 88 C20 38 76 22 94 34 C100 76 62 106 20 88 Z" fill="#A7F3D0" fillOpacity="0.85" stroke="#047857" />
          <line x1="20" y1="88" x2="78" y2="46" stroke="#047857" />
          <path d="M44 70 L50 54 M58 60 L66 44 M48 70 L64 74" stroke="#047857" strokeWidth="1.6" />
          {/* Tabung Erlenmeyer eksperimen */}
          <path d="M50 134 H76 M54 134 V156 L30 198 C27 204 31 210 38 210 H88 C95 210 99 204 96 198 L72 156 V134" fill="#BAE6FD" fillOpacity="0.8" stroke="#0369A1" />
          <path d="M38 188 H88" stroke="#0284C7" strokeDasharray="4 3" />
          <circle cx="54" cy="198" r="3.5" fill="#0369A1" stroke="none" />
          <circle cx="70" cy="195" r="2.8" fill="#0369A1" stroke="none" />
          <circle cx="62" cy="124" r="3.5" fill="#7DD3FC" stroke="#0284C7" strokeWidth="1.5" />
          {/* Magnet batang U-S */}
          <rect x="20" y="246" width="40" height="26" rx="4" fill="#FDA4AF" fillOpacity="0.88" stroke="#BE123C" />
          <rect x="60" y="246" width="40" height="26" rx="4" fill="#93C5FD" fillOpacity="0.88" stroke="#1D4ED8" />
          <text x="40" y="264" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#881337" stroke="none">U</text>
          <text x="80" y="264" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1E3A8A" stroke="none">S</text>
          {/* Siklus awan & hujan */}
          <ellipse cx="54" cy="324" rx="28" ry="15" fill="#E0F2FE" stroke="#0284C7" />
          <ellipse cx="78" cy="328" rx="20" ry="12" fill="#BAE6FD" stroke="#0284C7" />
          <path d="M42 348 L38 360 M58 348 L54 360 M74 348 L70 360" stroke="#0284C7" strokeWidth="2.5" />
          {/* Kaca pembesar observasi */}
          <circle cx="50" cy="402" r="21" fill="#FEF3C7" fillOpacity="0.85" stroke="#B45309" />
          <line x1="65" y1="417" x2="86" y2="438" stroke="#78350F" strokeWidth="4.8" />
        </g>
      );

    case "Pendidikan Pancasila":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Perisai Bintang Emas */}
          <path d="M66 22 L104 38 V74 C104 102 86 120 66 128 C46 120 28 102 28 74 V38 Z" fill="#FEF3C7" fillOpacity="0.9" stroke="#B45309" />
          <polygon points="66,46 72,62 88,64 76,74 79,90 66,82 53,90 56,74 44,64 60,62" fill="#F59E0B" stroke="#78350F" strokeWidth="1.6" />
          {/* Bendera / Pita Merah Putih */}
          <rect x="20" y="160" width="88" height="22" rx="4" fill="#FCA5A5" fillOpacity="0.9" stroke="#B91C1C" />
          <rect x="20" y="182" width="88" height="22" rx="4" fill="#FFFFFF" stroke="#64748B" />
          {/* Mata rantai persatuan */}
          <rect x="24" y="240" width="40" height="24" rx="12" fill="#FDE68A" fillOpacity="0.88" stroke="#B45309" />
          <rect x="56" y="250" width="40" height="24" rx="12" fill="#FED7AA" fillOpacity="0.88" stroke="#C2410C" />
          {/* Pohon beringin rindang */}
          <circle cx="64" cy="340" r="30" fill="#A7F3D0" fillOpacity="0.88" stroke="#047857" />
          <circle cx="44" cy="348" r="14" fill="#6EE7B7" fillOpacity="0.85" stroke="#047857" />
          <circle cx="84" cy="348" r="14" fill="#6EE7B7" fillOpacity="0.85" stroke="#047857" />
          <rect x="57" y="368" width="14" height="34" rx="3" fill="#D97706" fillOpacity="0.85" stroke="#78350F" />
        </g>
      );

    case "Bahasa Inggris":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Globe bahasa dunia */}
          <circle cx="64" cy="70" r="35" fill="#C7D2FE" fillOpacity="0.85" stroke="#3730A3" />
          <ellipse cx="64" cy="70" rx="16" ry="35" stroke="#3730A3" strokeWidth="1.8" />
          <line x1="29" y1="70" x2="99" y2="70" stroke="#3730A3" strokeWidth="1.8" />
          <line x1="35" y1="52" x2="93" y2="52" stroke="#4F46E5" strokeWidth="1.5" />
          <line x1="35" y1="88" x2="93" y2="88" stroke="#4F46E5" strokeWidth="1.5" />
          {/* Balon sapaan Hello / ABC */}
          <rect x="18" y="140" width="90" height="48" rx="14" fill="#E0F2FE" fillOpacity="0.9" stroke="#0369A1" />
          <polygon points="36,188 44,202 56,188" fill="#E0F2FE" stroke="#0369A1" />
          <text x="63" y="170" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#0C4A6E" stroke="none">A·B·C</text>
          {/* Pesawat kertas jelajah */}
          <polygon points="20,260 106,226 68,286 56,264" fill="#FEF08A" fillOpacity="0.9" stroke="#B45309" />
          <line x1="56" y1="264" x2="106" y2="226" stroke="#B45309" />
          {/* Kamus saku */}
          <rect x="26" y="324" width="72" height="82" rx="10" fill="#DDD6FE" fillOpacity="0.85" stroke="#5B21B6" />
          <line x1="42" y1="324" x2="42" y2="406" stroke="#5B21B6" />
          <path d="M52 350 H86 M52 366 H82 M52 382 H74" stroke="#5B21B6" strokeWidth="2" />
        </g>
      );

    case "PJOK":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Bola olahraga */}
          <circle cx="64" cy="68" r="33" fill="#FED7AA" fillOpacity="0.9" stroke="#C2410C" />
          <polygon points="64,50 78,60 72,76 56,76 50,60" fill="#EA580C" fillOpacity="0.8" stroke="#9A3412" />
          <path d="M64 35 V50 M95 58 L78 60 M84 94 L72 76 M44 94 L56 76 M33 58 L50 60" stroke="#9A3412" strokeWidth="1.6" />
          {/* Lintasan lari stadion */}
          <rect x="18" y="138" width="92" height="58" rx="29" fill="#A7F3D0" fillOpacity="0.8" stroke="#047857" />
          <rect x="30" y="150" width="68" height="34" rx="17" fill="#FFFDF7" stroke="#047857" strokeDasharray="5 4" />
          {/* Stopwatch / timer olahraga */}
          <circle cx="64" cy="266" r="29" fill="#BAE6FD" fillOpacity="0.88" stroke="#0369A1" />
          <rect x="56" y="229" width="16" height="8" rx="2" fill="#0369A1" />
          <line x1="64" y1="266" x2="64" y2="248" stroke="#0F172A" strokeWidth="2.5" />
          <line x1="64" y1="266" x2="78" y2="266" stroke="#0369A1" strokeWidth="2.5" />
          {/* Bendera garis finis */}
          <line x1="34" y1="326" x2="34" y2="414" stroke="#0F172A" strokeWidth="3" />
          <path d="M34 330 H96 L82 350 L96 370 H34 Z" fill="#FDE047" fillOpacity="0.9" stroke="#B45309" />
          <path d="M52 330 V370 M70 330 V370 M34 350 H82" stroke="#B45309" strokeWidth="1.5" />
        </g>
      );

    case "Seni Rupa":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Palet cat warna-warni */}
          <path d="M64 28 C36 28 20 48 20 74 C20 100 40 116 66 116 H76 C84 116 90 110 90 102 C90 96 86 90 92 86 H100 C112 86 116 78 116 68 C116 44 92 28 64 28 Z" fill="#FBCFE8" fillOpacity="0.9" stroke="#9D174D" />
          <circle cx="44" cy="60" r="6.5" fill="#EF4444" stroke="none" />
          <circle cx="66" cy="48" r="6.5" fill="#F59E0B" stroke="none" />
          <circle cx="88" cy="58" r="6.5" fill="#0284C7" stroke="none" />
          <circle cx="48" cy="86" r="6.5" fill="#10B981" stroke="none" />
          {/* Kuas lukis & pensil warna */}
          <path d="M30 206 L82 146 L94 156 L42 216 Z" fill="#FDE68A" fillOpacity="0.9" stroke="#B45309" />
          <path d="M82 146 C90 134 104 134 104 146 C104 152 98 156 94 156 Z" fill="#EC4899" stroke="#9D174D" />
          {/* Kanvas lukisan berbingkai */}
          <rect x="24" y="246" width="82" height="66" rx="8" fill="#FFFDF7" stroke="#9D174D" />
          <path d="M32 302 L54 274 L74 294 L88 280 L100 302 Z" fill="#A7F3D0" stroke="#047857" strokeWidth="1.8" />
          <circle cx="84" cy="264" r="8" fill="#FDE047" stroke="#B45309" strokeWidth="1.6" />
          {/* Origami burung kertas */}
          <polygon points="24,376 66,340 104,368 68,392 48,410" fill="#F5D0FE" fillOpacity="0.88" stroke="#86198F" />
          <line x1="66" y1="340" x2="68" y2="392" stroke="#86198F" strokeWidth="1.6" />
        </g>
      );

    case "Seni Musik":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Not balok ganda */}
          <path d="M44 108 V44 L98 30 V94" stroke="#5B21B6" strokeWidth="3.2" />
          <path d="M44 58 L98 44" stroke="#5B21B6" strokeWidth="2.4" />
          <circle cx="34" cy="110" r="12" fill="#C4B5FD" stroke="#5B21B6" />
          <circle cx="88" cy="96" r="12" fill="#DDD6FE" stroke="#5B21B6" />
          {/* Angklung bambu tradisional */}
          <rect x="24" y="218" width="84" height="12" rx="5" fill="#FDE68A" stroke="#92400E" />
          <line x1="34" y1="146" x2="34" y2="218" stroke="#92400E" strokeWidth="2.6" />
          <line x1="66" y1="140" x2="66" y2="218" stroke="#92400E" strokeWidth="2.6" />
          <line x1="98" y1="146" x2="98" y2="218" stroke="#92400E" strokeWidth="2.6" />
          <line x1="30" y1="162" x2="102" y2="162" stroke="#92400E" strokeWidth="2.4" />
          <rect x="44" y="156" width="14" height="62" rx="4" fill="#FCD34D" stroke="#92400E" />
          <rect x="74" y="172" width="14" height="46" rx="4" fill="#FBBF24" stroke="#92400E" />
          {/* Tuts pianika melodi */}
          <rect x="20" y="262" width="88" height="46" rx="8" fill="#FFFFFF" stroke="#5B21B6" />
          <line x1="42" y1="262" x2="42" y2="308" stroke="#6D28D9" />
          <line x1="64" y1="262" x2="64" y2="308" stroke="#6D28D9" />
          <line x1="86" y1="262" x2="86" y2="308" stroke="#6D28D9" />
          <rect x="35" y="262" width="13" height="24" rx="2" fill="#4C1D95" stroke="none" />
          <rect x="57" y="262" width="13" height="24" rx="2" fill="#4C1D95" stroke="none" />
          <rect x="79" y="262" width="13" height="24" rx="2" fill="#4C1D95" stroke="none" />
          {/* Gelombang irama */}
          <path d="M22 368 Q40 340 58 368 T94 368 T112 368" stroke="#7C3AED" strokeWidth="3" />
          <circle cx="40" cy="396" r="8" fill="#C4B5FD" stroke="#5B21B6" />
          <line x1="48" y1="396" x2="48" y2="372" stroke="#5B21B6" strokeWidth="2.4" />
        </g>
      );

    case "Seni Tari":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Kipas tari Nusantara */}
          <path d="M64 114 L20 62 C34 38 94 38 108 62 Z" fill="#F5D0FE" fillOpacity="0.9" stroke="#86198F" />
          <line x1="64" y1="114" x2="42" y2="48" stroke="#A21CAF" strokeWidth="1.6" />
          <line x1="64" y1="114" x2="64" y2="42" stroke="#A21CAF" strokeWidth="1.6" />
          <line x1="64" y1="114" x2="86" y2="48" stroke="#A21CAF" strokeWidth="1.6" />
          <circle cx="64" cy="114" r="5" fill="#FDE047" stroke="#86198F" />
          {/* Selendang tari berkibar */}
          <path d="M20 176 C44 146 72 204 108 166 C94 202 64 218 28 194 Z" fill="#FBCFE8" fillOpacity="0.88" stroke="#BE185D" />
          <path d="M26 218 C52 194 82 232 108 206" stroke="#DB2777" strokeWidth="2.4" strokeDasharray="5 4" />
          {/* Mahkota hias tari */}
          <path d="M26 300 L38 262 L54 282 L66 250 L78 282 L94 262 L106 300 Z" fill="#FEF08A" fillOpacity="0.9" stroke="#B45309" />
          <circle cx="66" cy="284" r="6" fill="#F472B6" stroke="#9D174D" />
          {/* Pola langkah gerak ritmis */}
          <circle cx="38" cy="356" r="14" fill="#FAE8FF" stroke="#86198F" />
          <circle cx="82" cy="382" r="14" fill="#FCE7F3" stroke="#BE185D" />
          <path d="M52 362 Q68 364 72 372" stroke="#86198F" strokeDasharray="3 3" />
        </g>
      );

    case "Seni Teater":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Tirai panggung terbuka */}
          <path d="M18 32 H112 V112 C92 100 84 74 84 32 M18 112 C38 100 46 74 46 32" fill="#FDA4AF" fillOpacity="0.8" stroke="#BE123C" />
          <line x1="14" y1="32" x2="116" y2="32" stroke="#78350F" strokeWidth="4" />
          {/* Topeng teater ekspresif */}
          <path d="M26 150 C26 144 46 138 64 138 C82 138 102 144 102 150 V184 C102 206 86 224 64 230 C42 224 26 206 26 184 Z" fill="#FEF08A" fillOpacity="0.9" stroke="#854D0E" />
          <circle cx="48" cy="176" r="4" fill="#78350F" stroke="none" />
          <circle cx="80" cy="176" r="4" fill="#78350F" stroke="none" />
          <path d="M48 196 Q64 212 80 196" stroke="#854D0E" strokeWidth="2.6" />
          {/* Lampu sorot panggung */}
          <polygon points="48,258 80,258 98,312 30,312" fill="#FEF9C3" fillOpacity="0.85" stroke="#CA8A04" strokeDasharray="4 3" />
          <rect x="48" y="246" width="32" height="14" rx="4" fill="#334155" stroke="#0F172A" />
          {/* Gulungan naskah drama */}
          <rect x="26" y="346" width="76" height="54" rx="10" fill="#FFFBEB" stroke="#B45309" />
          <path d="M38 364 H90 M38 378 H84 M38 390 H70" stroke="#92400E" strokeWidth="2" />
        </g>
      );

    case "Al-Qur'an Hadis":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Mushaf terbuka di atas rehal */}
          <path d="M20 56 L64 44 L108 56 V104 L64 92 L20 104 Z" fill="#D1FAE5" fillOpacity="0.9" stroke="#047857" />
          <line x1="64" y1="44" x2="64" y2="92" stroke="#047857" />
          <path d="M32 68 H54 M32 80 H52 M74 68 H96 M74 80 H94" stroke="#065F46" strokeWidth="1.8" />
          <path d="M40 120 L64 98 L88 120" stroke="#92400E" strokeWidth="3" />
          {/* Bintang geometris 8 sudut Rub el Hizb */}
          <rect x="38" y="156" width="52" height="52" fill="#99F6E4" fillOpacity="0.8" stroke="#0F766E" />
          <rect x="38" y="156" width="52" height="52" fill="#CCFBF1" fillOpacity="0.8" stroke="#0F766E" transform="rotate(45 64 182)" />
          <circle cx="64" cy="182" r="12" fill="#FDE68A" stroke="#B45309" />
          {/* Untaian tasbih */}
          <circle cx="64" cy="276" r="28" stroke="#047857" strokeWidth="2" strokeDasharray="1 9" />
          <circle cx="64" cy="248" r="5" fill="#10B981" stroke="#065F46" />
          <circle cx="88" cy="262" r="5" fill="#34D399" stroke="#065F46" />
          <circle cx="88" cy="290" r="5" fill="#10B981" stroke="#065F46" />
          <circle cx="64" cy="304" r="5" fill="#F59E0B" stroke="#92400E" />
          <circle cx="40" cy="290" r="5" fill="#10B981" stroke="#065F46" />
          <circle cx="40" cy="262" r="5" fill="#34D399" stroke="#065F46" />
          {/* Lentera cahaya ilmu */}
          <polygon points="64,336 86,356 80,400 48,400 42,356" fill="#FEF3C7" fillOpacity="0.9" stroke="#B45309" />
          <circle cx="64" cy="370" r="9" fill="#FDE047" stroke="#D97706" />
        </g>
      );

    case "Akidah Akhlak":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Hati bersinar kebajikan */}
          <path d="M64 110 C64 110 22 82 22 52 C22 36 34 26 48 26 C56 26 61 30 64 36 C67 30 72 26 80 26 C94 26 106 36 106 52 C106 82 64 110 64 110 Z" fill="#99F6E4" fillOpacity="0.88" stroke="#0F766E" />
          <polygon points="64,46 69,58 82,60 72,68 75,80 64,74 53,80 56,68 46,60 59,58" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
          {/* Timbangan adil & jujur */}
          <line x1="64" y1="146" x2="64" y2="212" stroke="#0F766E" strokeWidth="2.8" />
          <line x1="28" y1="164" x2="100" y2="164" stroke="#0F766E" strokeWidth="2.6" />
          <path d="M28 164 L18 194 H38 Z" fill="#FEF3C7" stroke="#B45309" />
          <path d="M100 164 L90 194 H110 Z" fill="#FEF3C7" stroke="#B45309" />
          <line x1="44" y1="212" x2="84" y2="212" stroke="#0F766E" strokeWidth="3" />
          {/* Lentera akhlak mulia */}
          <rect x="40" y="250" width="48" height="62" rx="18" fill="#CCFBF1" fillOpacity="0.9" stroke="#0F766E" />
          <circle cx="64" cy="281" r="12" fill="#FDE047" stroke="#B45309" />
          {/* Bintang & tunas kebaikan */}
          <path d="M64 404 V360 M64 382 C44 380 34 366 36 352 C52 354 62 366 64 382 Z M64 374 C84 372 94 358 92 344 C76 346 66 358 64 374 Z" fill="#A7F3D0" stroke="#047857" />
        </g>
      );

    case "Fikih":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Tetes air suci wudu */}
          <path d="M64 26 C64 26 30 64 30 88 C30 108 45 122 64 122 C83 122 98 108 98 88 C98 64 64 26 64 26 Z" fill="#A5F3FC" fillOpacity="0.9" stroke="#0E7490" />
          <path d="M48 92 C48 102 55 110 64 110" stroke="#0E7490" strokeWidth="2.4" />
          {/* Sajadah geometris rapi */}
          <rect x="30" y="150" width="68" height="92" rx="8" fill="#CFFAFE" fillOpacity="0.88" stroke="#0E7490" />
          <path d="M42 232 V186 C42 172 52 164 64 160 C76 164 86 172 86 186 V232 Z" fill="#FFFFFF" stroke="#0E7490" />
          <line x1="36" y1="242" x2="36" y2="250" stroke="#0E7490" />
          <line x1="54" y1="242" x2="54" y2="250" stroke="#0E7490" />
          <line x1="74" y1="242" x2="74" y2="250" stroke="#0E7490" />
          <line x1="92" y1="242" x2="92" y2="250" stroke="#0E7490" />
          {/* Jam waktu ibadah */}
          <circle cx="64" cy="306" r="28" fill="#FEF3C7" fillOpacity="0.9" stroke="#B45309" />
          <line x1="64" y1="306" x2="64" y2="288" stroke="#78350F" strokeWidth="2.6" />
          <line x1="64" y1="306" x2="78" y2="306" stroke="#0E7490" strokeWidth="2.6" />
          {/* Hilal sabit & bintang */}
          <path d="M72 360 A22 22 0 1 0 72 404 A16 16 0 1 1 72 360 Z" fill="#FDE047" stroke="#B45309" />
        </g>
      );

    case "SKI":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Kubah & menara masjid klasik */}
          <path d="M24 114 H106 M34 114 V72 H96 V114" fill="#FEF3C7" fillOpacity="0.9" stroke="#92400E" />
          <path d="M38 72 C38 48 50 36 65 30 C80 36 92 48 92 72 Z" fill="#FBBF24" fillOpacity="0.88" stroke="#92400E" />
          <path d="M56 114 V90 C56 84 60 80 65 80 C70 80 74 84 74 90 V114" fill="#FFFFFF" stroke="#92400E" />
          {/* Gulungan perkamen sejarah */}
          <rect x="24" y="150" width="80" height="66" rx="10" fill="#FFEDD5" fillOpacity="0.9" stroke="#C2410C" />
          <rect x="18" y="144" width="92" height="12" rx="6" fill="#FDBA74" stroke="#9A3412" />
          <rect x="18" y="210" width="92" height="12" rx="6" fill="#FDBA74" stroke="#9A3412" />
          <path d="M38 172 H90 M38 186 H84 M38 198 H74" stroke="#9A3412" strokeWidth="2" />
          {/* Kompas peradaban & pelayaran */}
          <circle cx="64" cy="284" r="30" fill="#FEF08A" fillOpacity="0.85" stroke="#B45309" />
          <polygon points="64,260 72,284 64,308 56,284" fill="#F59E0B" stroke="#78350F" />
          {/* Pohon kurma oase */}
          <path d="M64 410 Q60 378 66 352" stroke="#92400E" strokeWidth="4" />
          <path d="M66 352 Q42 340 28 358 M66 352 Q88 340 102 358 M66 352 Q48 326 38 334 M66 352 Q84 326 94 334" stroke="#047857" strokeWidth="2.8" />
        </g>
      );

    case "Bahasa Arab":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Bingkai kaligrafi huruf Dhad */}
          <rect x="22" y="30" width="84" height="84" rx="18" fill="#ECFCCB" fillOpacity="0.92" stroke="#3F6212" />
          <rect x="30" y="38" width="68" height="68" rx="12" stroke="#65A30D" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="64" y="84" textAnchor="middle" fontSize="40" fontWeight="bold" fill="#365314" stroke="none">ض</text>
          {/* Pena kaligrafi qalam & botol tinta */}
          <path d="M32 206 L84 146 L94 156 L42 214 L26 218 Z" fill="#FDE68A" fillOpacity="0.9" stroke="#854D0E" />
          <rect x="74" y="188" width="28" height="32" rx="6" fill="#D9F99D" stroke="#3F6212" />
          <rect x="80" y="180" width="16" height="8" rx="2" fill="#3F6212" stroke="none" />
          {/* Lengkung arabesque & huruf hijaiyah */}
          <path d="M24 316 V274 C24 256 42 244 64 238 C86 244 104 256 104 274 V316 Z" fill="#D9F99D" fillOpacity="0.85" stroke="#3F6212" />
          <text x="64" y="294" textAnchor="middle" fontSize="22" fontWeight="bold" fill="#1A2E05" stroke="none">أ · ب · ت</text>
          {/* Kitab kamus Bahasa Arab */}
          <rect x="26" y="344" width="76" height="62" rx="10" fill="#FEF9C3" fillOpacity="0.9" stroke="#65A30D" />
          <line x1="64" y1="344" x2="64" y2="406" stroke="#3F6212" />
          <path d="M36 364 H56 M36 378 H54 M72 364 H92 M72 378 H90" stroke="#3F6212" strokeWidth="2" />
        </g>
      );

    case "Pendidikan Agama Islam":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Kubah masjid & bulan sabit */}
          <path d="M24 114 V74 C24 52 42 38 64 32 C86 38 104 52 104 74 V114 Z" fill="#CCFBF1" fillOpacity="0.9" stroke="#0F766E" />
          <path d="M46 114 V86 C46 76 54 70 64 68 C74 70 82 76 82 86 V114 Z" fill="#FFFFFF" stroke="#0F766E" />
          {/* Bintang geometris 8 sudut */}
          <rect x="38" y="150" width="52" height="52" fill="#99F6E4" fillOpacity="0.8" stroke="#0F766E" />
          <rect x="38" y="150" width="52" height="52" fill="#D1FAE5" fillOpacity="0.8" stroke="#047857" transform="rotate(45 64 176)" />
          <circle cx="64" cy="176" r="11" fill="#FDE68A" stroke="#B45309" />
          {/* Kitab terbuka & rehal */}
          <path d="M22 258 L64 246 L106 258 V298 L64 286 L22 298 Z" fill="#FEF3C7" fillOpacity="0.9" stroke="#B45309" />
          <line x1="64" y1="246" x2="64" y2="286" stroke="#B45309" />
          <path d="M42 312 L64 294 L86 312" stroke="#0F766E" strokeWidth="2.8" />
          {/* Lentera */}
          <polygon points="64,336 86,356 80,400 48,400 42,356" fill="#FDE68A" fillOpacity="0.9" stroke="#B45309" />
          <circle cx="64" cy="370" r="9" fill="#FEF08A" stroke="#D97706" />
        </g>
      );

    case "Pendidikan Agama Kristen":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Kitab terbuka */}
          <path d="M18 46 Q44 34 64 48 V106 Q44 94 18 106 Z" fill="#CFFAFE" fillOpacity="0.9" stroke="#0E7490" />
          <path d="M110 46 Q84 34 64 48 V106 Q84 94 110 106 Z" fill="#ECFEFF" fillOpacity="0.92" stroke="#0E7490" />
          <path d="M64 60 V88 M54 70 H74" stroke="#0369A1" strokeWidth="2.4" />
          {/* Merpati damai & daun zaitun */}
          <path d="M26 186 C36 160 66 154 88 170 C98 164 106 168 104 178 C96 196 68 208 38 198 Z" fill="#FFFFFF" stroke="#0284C7" />
          <path d="M88 178 C96 186 106 186 112 180" stroke="#047857" strokeWidth="2.2" />
          {/* Pelangi harapan */}
          <path d="M22 290 A42 42 0 0 1 106 290" stroke="#38BDF8" strokeWidth="5" />
          <path d="M32 290 A32 32 0 0 1 96 290" stroke="#FDE047" strokeWidth="5" />
          <path d="M42 290 A22 22 0 0 1 86 290" stroke="#6EE7B7" strokeWidth="5" />
          {/* Lentera kasih */}
          <rect x="42" y="338" width="44" height="58" rx="16" fill="#FEF3C7" fillOpacity="0.9" stroke="#B45309" />
          <circle cx="64" cy="367" r="10" fill="#FDE047" stroke="#D97706" />
        </g>
      );

    case "Pendidikan Agama Katolik":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Lilin menyala hangat */}
          <rect x="48" y="64" width="32" height="56" rx="6" fill="#FFFBEB" stroke="#0369A1" />
          <path d="M64 32 C72 44 72 56 64 60 C56 56 56 44 64 32 Z" fill="#FDE047" stroke="#D97706" />
          {/* Lonceng kapel damai */}
          <path d="M64 150 C44 150 36 168 34 196 H94 C92 168 84 150 64 150 Z" fill="#BAE6FD" fillOpacity="0.9" stroke="#0369A1" />
          <circle cx="64" cy="202" r="6" fill="#F59E0B" stroke="#92400E" />
          {/* Kitab kebajikan */}
          <rect x="28" y="242" width="72" height="62" rx="10" fill="#E0F2FE" fillOpacity="0.9" stroke="#0369A1" />
          <path d="M64 256 V290 M50 270 H78" stroke="#0369A1" strokeWidth="2.8" />
          {/* Bunga lili damai */}
          <ellipse cx="64" cy="362" rx="13" ry="26" fill="#FFFFFF" stroke="#0284C7" />
          <ellipse cx="46" cy="374" rx="12" ry="22" transform="rotate(-32 46 374)" fill="#E0F2FE" stroke="#0284C7" />
          <ellipse cx="82" cy="374" rx="12" ry="22" transform="rotate(32 82 374)" fill="#E0F2FE" stroke="#0284C7" />
        </g>
      );

    case "Pendidikan Agama Hindu":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Bunga Teratai Padma mekar */}
          <ellipse cx="64" cy="68" rx="14" ry="30" fill="#FED7AA" stroke="#C2410C" />
          <ellipse cx="44" cy="80" rx="13" ry="26" transform="rotate(-34 44 80)" fill="#FFEDD5" stroke="#C2410C" />
          <ellipse cx="84" cy="80" rx="13" ry="26" transform="rotate(34 84 80)" fill="#FFEDD5" stroke="#C2410C" />
          <path d="M24 102 Q64 114 104 102" stroke="#047857" strokeWidth="2.6" />
          {/* Gapura Candi Bentar Nusantara */}
          <polygon points="22,216 22,162 46,144 46,216" fill="#FDBA74" fillOpacity="0.88" stroke="#9A3412" />
          <polygon points="106,216 106,162 82,144 82,216" fill="#FDBA74" fillOpacity="0.88" stroke="#9A3412" />
          <line x1="18" y1="216" x2="110" y2="216" stroke="#9A3412" strokeWidth="3" />
          {/* Pelita diya menyala */}
          <path d="M28 292 C34 312 94 312 100 292 Z" fill="#FED7AA" stroke="#C2410C" />
          <path d="M64 256 C74 270 74 286 64 290 C54 286 54 270 64 256 Z" fill="#FDE047" stroke="#D97706" />
          {/* Lingkaran surya harmoni */}
          <circle cx="64" cy="374" r="22" fill="#FEF3C7" stroke="#D97706" />
          <circle cx="64" cy="374" r="10" fill="#F59E0B" stroke="#92400E" />
        </g>
      );

    case "Pendidikan Agama Buddha":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Roda Dharma 8 jari-jari */}
          <circle cx="64" cy="70" r="34" fill="#FEF3C7" fillOpacity="0.9" stroke="#B45309" />
          <circle cx="64" cy="70" r="10" fill="#F59E0B" stroke="#92400E" />
          <path d="M64 30 V110 M24 70 H104 M36 42 L92 98 M92 42 L36 98" stroke="#B45309" strokeWidth="2" />
          {/* Daun Bodhi */}
          <path d="M64 140 C88 158 96 184 82 204 C72 216 64 218 64 228 C64 218 56 216 46 204 C32 184 40 158 64 140 Z" fill="#A7F3D0" fillOpacity="0.9" stroke="#047857" />
          <line x1="64" y1="148" x2="64" y2="220" stroke="#047857" />
          {/* Teratai damai */}
          <ellipse cx="64" cy="278" rx="14" ry="26" fill="#FBCFE8" stroke="#9D174D" />
          <ellipse cx="44" cy="288" rx="12" ry="22" transform="rotate(-34 44 288)" fill="#FDE68A" stroke="#B45309" />
          <ellipse cx="84" cy="288" rx="12" ry="22" transform="rotate(34 84 288)" fill="#FDE68A" stroke="#B45309" />
          {/* Lentera ketenangan */}
          <rect x="42" y="344" width="44" height="54" rx="16" fill="#FEF08A" fillOpacity="0.9" stroke="#B45309" />
          <circle cx="64" cy="371" r="10" fill="#F59E0B" stroke="#78350F" />
        </g>
      );

    case "Pendidikan Agama Khonghucu":
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* Lampion merah emas */}
          <ellipse cx="64" cy="70" rx="30" ry="34" fill="#FECACA" fillOpacity="0.92" stroke="#B91C1C" />
          <ellipse cx="64" cy="70" rx="14" ry="34" stroke="#DC2626" strokeWidth="1.6" />
          <rect x="50" y="30" width="28" height="8" rx="3" fill="#F59E0B" stroke="#92400E" />
          <rect x="50" y="102" width="28" height="8" rx="3" fill="#F59E0B" stroke="#92400E" />
          <line x1="64" y1="110" x2="64" y2="128" stroke="#D97706" strokeWidth="2.6" />
          {/* Gulungan kitab kebijaksanaan */}
          <rect x="26" y="156" width="76" height="60" rx="8" fill="#FEF3C7" fillOpacity="0.9" stroke="#B45309" />
          <path d="M40 174 H88 M40 188 H84 M40 200 H72" stroke="#92400E" strokeWidth="2" />
          {/* Ranting bunga Meihua */}
          <path d="M22 296 Q58 286 102 256" stroke="#78350F" strokeWidth="3" />
          <circle cx="52" cy="278" r="11" fill="#FDA4AF" stroke="#BE123C" />
          <circle cx="82" cy="264" r="11" fill="#FECDD3" stroke="#BE123C" />
          <circle cx="52" cy="278" r="3" fill="#FDE047" stroke="none" />
          <circle cx="82" cy="264" r="3" fill="#FDE047" stroke="none" />
          {/* Awan keberuntungan */}
          <path d="M26 382 C26 368 42 362 52 368 C58 354 80 354 86 368 C98 364 108 374 104 386 H26 Z" fill="#FEF08A" fillOpacity="0.9" stroke="#B45309" />
        </g>
      );

    default:
      return (
        <g transform={transform} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="64" cy="70" r="30" fill="#FEF3C7" fillOpacity="0.85" stroke="#B45309" />
          <rect x="24" y="156" width="80" height="58" rx="10" fill="#BAE6FD" fillOpacity="0.85" stroke="#0369A1" />
        </g>
      );
  }
}

/**
 * Dekorasi aksen SVG tercustomisasi penuh untuk setiap dari 21 mata pelajaran SD & MI
 * di pinggir halaman pengerjaan soal (tanpa memakan ruang scroll).
 * - Laptop/desktop (lg+): hiasan margin kiri & kanan yang kaya warna pastel, pointer-events: none
 * - HP/tablet (<lg): aksen sudut bawah halus di belakang layar (0 px tambahan tinggi halaman)
 * - Selalu tersembunyi saat @media print (hemat tinta)
 */
export function ExamSideDecorations({ subject }: { subject: SubjectName }) {
  return (
    <>
      {/* Dekorasi margin kiri & kanan di laptop & desktop (lg+) */}
      <div
        aria-hidden="true"
        className="no-print hidden lg:block fixed left-1.5 xl:left-3 2xl:left-5 top-20 bottom-6 w-[92px] xl:w-[138px] 2xl:w-[164px] pointer-events-none select-none opacity-65 xl:opacity-80 z-0 overflow-hidden"
      >
        <svg viewBox="0 0 140 460" className="w-full h-full">
          {renderSubjectPattern(subject, "left")}
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="no-print hidden lg:block fixed right-1.5 xl:right-3 2xl:right-5 top-20 bottom-6 w-[92px] xl:w-[138px] 2xl:w-[164px] pointer-events-none select-none opacity-65 xl:opacity-80 z-0 overflow-hidden"
      >
        <svg viewBox="0 0 140 460" className="w-full h-full">
          {renderSubjectPattern(subject, "right")}
        </svg>
      </div>

      {/* Aksen sudut bawah tipis khusus HP/tablet (<lg), posisi fixed sehingga 0 px tambahan scroll */}
      <div
        aria-hidden="true"
        className="no-print lg:hidden fixed bottom-16 -left-3 w-20 h-28 pointer-events-none select-none opacity-25 z-0 overflow-hidden"
      >
        <svg viewBox="0 0 140 230" className="w-full h-full">
          {renderSubjectPattern(subject, "left")}
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="no-print lg:hidden fixed bottom-16 -right-3 w-20 h-28 pointer-events-none select-none opacity-25 z-0 overflow-hidden"
      >
        <svg viewBox="0 0 140 230" className="w-full h-full">
          {renderSubjectPattern(subject, "right")}
        </svg>
      </div>
    </>
  );
}

/**
 * Ilustrasi emblem mapel tanpa latar di ruang kosong di bawah Peta Soal (khusus desktop lg+)
 * sehingga tidak menambah tinggi halaman dan memperkuat identitas tiap mata pelajaran.
 */
export function ExamSubjectSidebarArt({ subject }: { subject: SubjectName }) {
  return (
    <div
      aria-hidden="true"
      className="no-print hidden lg:flex items-center justify-center pt-1 pointer-events-none select-none"
    >
      <svg viewBox="0 0 140 235" className="w-40 h-auto opacity-85">
        {renderSubjectPattern(subject, "left")}
      </svg>
    </div>
  );
}
