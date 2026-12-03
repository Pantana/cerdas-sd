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
 * Dekorasi aksen SVG kaya warna pastel di pinggir halaman pengerjaan soal.
 * - Otomatis menyesuaikan setiap mata pelajaran SD & MI yang sedang dikerjakan
 * - Di laptop/desktop (lg+): hiasan margin kiri & kanan yang elegan, pointer-events: none, tidak menutupi soal
 * - Di HP/tablet (<lg): pita aksen tipis non-intrusif di atas lembar soal agar area baca tetap lega
 * - Selalu tersembunyi saat @media print (hemat tinta)
 */
export function ExamSideDecorations({ subject }: { subject: SubjectName }) {
  const theme = SUBJECT_CARD_THEMES[subject] ?? SUBJECT_CARD_THEMES.Matematika;
  const group = theme.decorGroup;

  const renderPattern = (side: "left" | "right") => {
    const mirror = side === "right" ? "scale(-1, 1) translate(-132, 0)" : undefined;
    switch (group) {
      case "math":
        return (
          <g transform={mirror} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Penggaris segitiga */}
            <polygon points="18,26 92,102 18,102" fill="#BAE6FD" fillOpacity="0.65" stroke="#0369A1" />
            <polygon points="30,54 64,90 30,90" fill="#FFFDF7" stroke="#0369A1" strokeWidth="1.6" />
            {/* Lingkaran pecahan */}
            <circle cx="64" cy="166" r="30" fill="#FEF08A" fillOpacity="0.7" stroke="#B45309" />
            <path d="M64 136 V196 M34 166 H94" stroke="#B45309" strokeWidth="1.8" />
            <path d="M64 166 L64 136 A30 30 0 0 1 94 166 Z" fill="#38BDF8" fillOpacity="0.7" stroke="#0369A1" />
            {/* Kubus geometri */}
            <rect x="24" y="232" width="40" height="40" rx="4" fill="#A7F3D0" fillOpacity="0.65" stroke="#047857" />
            <polygon points="24,232 42,218 82,218 64,232" fill="#D1FAE5" fillOpacity="0.7" stroke="#047857" />
            <polygon points="64,232 82,218 82,258 64,272" fill="#6EE7B7" fillOpacity="0.6" stroke="#047857" />
            {/* Simbol operasi hitung */}
            <circle cx="38" cy="322" r="18" fill="#E0F2FE" stroke="#0284C7" />
            <path d="M38 313 V331 M29 322 H47" stroke="#0369A1" strokeWidth="2.8" />
            <circle cx="82" cy="348" r="18" fill="#FCE7F3" stroke="#BE185D" />
            <path d="M75 341 L89 355 M89 341 L75 355" stroke="#BE185D" strokeWidth="2.6" />
            <circle cx="44" cy="396" r="16" fill="#FEF3C7" stroke="#D97706" />
            <path d="M36 392 H52 M36 400 H52" stroke="#B45309" strokeWidth="2.5" />
          </g>
        );

      case "science":
        return (
          <g transform={mirror} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Daun tropis */}
            <path d="M22 86 C22 40 72 24 88 36 C94 74 60 102 22 86 Z" fill="#A7F3D0" fillOpacity="0.7" stroke="#047857" />
            <line x1="22" y1="86" x2="74" y2="46" stroke="#047857" />
            {/* Tabung erlenmeyer */}
            <path d="M48 134 H72 M52 134 V156 L30 196 C27 202 31 208 38 208 H82 C89 208 93 202 90 196 L68 156 V134" fill="#BAE6FD" fillOpacity="0.65" stroke="#0369A1" />
            <path d="M38 186 H82" stroke="#0284C7" strokeDasharray="4 3" />
            <circle cx="52" cy="196" r="3" fill="#0369A1" />
            <circle cx="66" cy="194" r="2.5" fill="#0369A1" />
            {/* Magnet batang U-S */}
            <rect x="20" y="246" width="38" height="24" rx="4" fill="#FDA4AF" fillOpacity="0.75" stroke="#BE123C" />
            <rect x="58" y="246" width="38" height="24" rx="4" fill="#93C5FD" fillOpacity="0.75" stroke="#1D4ED8" />
            <text x="39" y="263" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#881337" stroke="none">U</text>
            <text x="77" y="263" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1E3A8A" stroke="none">S</text>
            {/* Awan & tetes air */}
            <ellipse cx="52" cy="322" rx="28" ry="15" fill="#E0F2FE" stroke="#0284C7" />
            <ellipse cx="74" cy="326" rx="20" ry="12" fill="#BAE6FD" stroke="#0284C7" />
            <path d="M42 346 L38 358 M58 346 L54 358 M74 346 L70 358" stroke="#0284C7" strokeWidth="2.5" />
            {/* Kaca pembesar */}
            <circle cx="48" cy="402" r="20" fill="#FEF3C7" fillOpacity="0.75" stroke="#B45309" />
            <line x1="62" y1="416" x2="82" y2="436" stroke="#78350F" strokeWidth="4.5" />
          </g>
        );

      case "language":
        return (
          <g transform={mirror} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Buku terbuka */}
            <path d="M16 44 Q42 32 62 46 V106 Q42 94 16 106 Z" fill="#FECDD3" fillOpacity="0.7" stroke="#BE123C" />
            <path d="M108 44 Q82 32 62 46 V106 Q82 94 108 106 Z" fill="#FFF1F2" fillOpacity="0.85" stroke="#BE123C" />
            <path d="M26 62 H50 M26 76 H48 M74 62 H98 M74 76 H96" stroke="#9F1239" strokeWidth="1.8" />
            {/* Pena bulu / pensil */}
            <path d="M36 196 L84 142 L94 152 L46 206 L30 212 Z" fill="#FDE68A" fillOpacity="0.8" stroke="#B45309" />
            <line x1="76" y1="150" x2="86" y2="160" stroke="#B45309" />
            {/* Balon cerita & kutipan */}
            <rect x="20" y="246" width="84" height="54" rx="14" fill="#E0F2FE" fillOpacity="0.7" stroke="#0369A1" />
            <polygon points="36,300 44,316 56,300" fill="#E0F2FE" stroke="#0369A1" />
            <path d="M34 266 H88 M34 280 H74" stroke="#0369A1" strokeWidth="2" />
            {/* Amplop surat */}
            <rect x="22" y="346" width="76" height="50" rx="8" fill="#FEF3C7" fillOpacity="0.75" stroke="#D97706" />
            <polyline points="24,348 60,376 96,348" stroke="#B45309" />
          </g>
        );

      case "civics":
        return (
          <g transform={mirror} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Perisai bintang */}
            <path d="M62 24 L98 38 V72 C98 98 81 116 62 124 C43 116 26 98 26 72 V38 Z" fill="#FEF3C7" fillOpacity="0.8" stroke="#B45309" />
            <polygon points="62,48 68,62 83,64 72,74 75,89 62,81 49,89 52,74 41,64 56,62" fill="#F59E0B" stroke="#78350F" strokeWidth="1.6" />
            {/* Pita Merah Putih */}
            <rect x="18" y="160" width="84" height="22" rx="4" fill="#FCA5A5" fillOpacity="0.8" stroke="#B91C1C" />
            <rect x="18" y="182" width="84" height="22" rx="4" fill="#FFFFFF" stroke="#64748B" />
            {/* Mata rantai persatuan */}
            <rect x="24" y="242" width="38" height="24" rx="12" fill="#FDE68A" fillOpacity="0.75" stroke="#B45309" />
            <rect x="54" y="252" width="38" height="24" rx="12" fill="#FED7AA" fillOpacity="0.75" stroke="#C2410C" />
            {/* Pohon beringin skematik */}
            <circle cx="60" cy="340" r="28" fill="#A7F3D0" fillOpacity="0.75" stroke="#047857" />
            <rect x="54" y="366" width="12" height="32" rx="3" fill="#D97706" fillOpacity="0.7" stroke="#78350F" />
          </g>
        );

      case "english":
        return (
          <g transform={mirror} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Globe dunia */}
            <circle cx="62" cy="70" r="34" fill="#C7D2FE" fillOpacity="0.7" stroke="#3730A3" />
            <ellipse cx="62" cy="70" rx="16" ry="34" stroke="#3730A3" strokeWidth="1.8" />
            <line x1="28" y1="70" x2="96" y2="70" stroke="#3730A3" strokeWidth="1.8" />
            <line x1="34" y1="52" x2="90" y2="52" stroke="#4F46E5" strokeWidth="1.5" />
            <line x1="34" y1="88" x2="90" y2="88" stroke="#4F46E5" strokeWidth="1.5" />
            {/* Balon sapaan */}
            <rect x="18" y="140" width="84" height="48" rx="14" fill="#E0F2FE" fillOpacity="0.8" stroke="#0369A1" />
            <text x="60" y="170" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#0C4A6E" stroke="none">A·B·C</text>
            {/* Pesawat kertas */}
            <polygon points="20,256 102,226 66,282 54,262" fill="#FEF08A" fillOpacity="0.8" stroke="#B45309" />
            <line x1="54" y1="262" x2="102" y2="226" stroke="#B45309" />
            {/* Kamus kecil */}
            <rect x="26" y="324" width="68" height="80" rx="10" fill="#DDD6FE" fillOpacity="0.7" stroke="#5B21B6" />
            <line x1="40" y1="324" x2="40" y2="404" stroke="#5B21B6" />
            <path d="M50 350 H82 M50 366 H78" stroke="#5B21B6" strokeWidth="2" />
          </g>
        );

      case "sports":
        return (
          <g transform={mirror} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Bola */}
            <circle cx="62" cy="68" r="32" fill="#FED7AA" fillOpacity="0.75" stroke="#C2410C" />
            <polygon points="62,50 75,60 70,76 54,76 49,60" fill="#EA580C" fillOpacity="0.7" stroke="#9A3412" />
            {/* Lintasan lari */}
            <rect x="18" y="138" width="88" height="58" rx="29" fill="#A7F3D0" fillOpacity="0.65" stroke="#047857" />
            <rect x="30" y="150" width="64" height="34" rx="17" fill="#FFFDF7" stroke="#047857" strokeDasharray="5 4" />
            {/* Peluit / stopwatch */}
            <circle cx="60" cy="264" r="28" fill="#BAE6FD" fillOpacity="0.75" stroke="#0369A1" />
            <rect x="52" y="228" width="16" height="8" rx="2" fill="#0369A1" />
            <line x1="60" y1="264" x2="60" y2="248" stroke="#0F172A" strokeWidth="2.5" />
            <line x1="60" y1="264" x2="74" y2="264" stroke="#0369A1" strokeWidth="2.5" />
            {/* Bendera finis */}
            <line x1="34" y1="326" x2="34" y2="412" stroke="#0F172A" strokeWidth="3" />
            <path d="M34 330 H92 L78 350 L92 370 H34 Z" fill="#FDE047" fillOpacity="0.8" stroke="#B45309" />
          </g>
        );

      case "arts":
        return (
          <g transform={mirror} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Palet warna */}
            <path d="M62 28 C36 28 20 48 20 72 C20 96 40 112 64 112 H74 C82 112 88 106 88 99 C88 93 84 88 89 84 H98 C108 84 112 76 112 66 C112 44 88 28 62 28 Z" fill="#FBCFE8" fillOpacity="0.75" stroke="#9D174D" />
            <circle cx="44" cy="60" r="6" fill="#EF4444" stroke="none" />
            <circle cx="64" cy="48" r="6" fill="#F59E0B" stroke="none" />
            <circle cx="86" cy="58" r="6" fill="#0284C7" stroke="none" />
            <circle cx="48" cy="84" r="6" fill="#10B981" stroke="none" />
            {/* Not balok musik */}
            <path d="M44 212 V154 L94 142 V200" stroke="#6D28D9" strokeWidth="3" />
            <circle cx="36" cy="214" r="10" fill="#C4B5FD" stroke="#5B21B6" />
            <circle cx="86" cy="202" r="10" fill="#C4B5FD" stroke="#5B21B6" />
            {/* Topeng & selendang tari */}
            <path d="M24 274 Q62 238 100 274 Q62 310 24 274 Z" fill="#FEF08A" fillOpacity="0.75" stroke="#B45309" />
            <circle cx="48" cy="270" r="3" fill="#78350F" stroke="none" />
            <circle cx="76" cy="270" r="3" fill="#78350F" stroke="none" />
            <path d="M48 284 Q62 294 76 284" stroke="#78350F" />
            {/* Pola bintang origami */}
            <polygon points="62,334 72,360 98,364 78,382 84,408 62,394 40,408 46,382 26,364 52,360" fill="#F5D0FE" fillOpacity="0.75" stroke="#86198F" />
          </g>
        );

      case "islamic":
        return (
          <g transform={mirror} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Bintang geometris 8 sudut islami */}
            <rect x="34" y="34" width="52" height="52" fill="#99F6E4" fillOpacity="0.65" stroke="#0F766E" />
            <rect x="34" y="34" width="52" height="52" fill="#CCFBF1" fillOpacity="0.65" stroke="#0F766E" transform="rotate(45 60 60)" />
            <circle cx="60" cy="60" r="12" fill="#FDE68A" stroke="#B45309" />
            {/* Lengkung kubah masjid geometris */}
            <path d="M24 206 V164 C24 142 40 128 60 122 C80 128 96 142 96 164 V206 Z" fill="#D1FAE5" fillOpacity="0.7" stroke="#047857" />
            <path d="M44 206 V176 C44 166 51 160 60 158 C69 160 76 166 76 176 V206 Z" fill="#FFFDF7" stroke="#047857" />
            {/* Rehal & kitab terbuka */}
            <path d="M22 256 L60 246 L98 256 V296 L60 286 L22 296 Z" fill="#FEF3C7" fillOpacity="0.8" stroke="#B45309" />
            <line x1="60" y1="246" x2="60" y2="286" stroke="#B45309" />
            <path d="M40 310 L60 294 L80 310" stroke="#0F766E" strokeWidth="2.6" />
            {/* Lentera geometris */}
            <polygon points="60,336 82,356 76,396 44,396 38,356" fill="#FDE68A" fillOpacity="0.75" stroke="#B45309" />
            <circle cx="60" cy="368" r="8" fill="#FEF08A" stroke="#D97706" />
          </g>
        );

      default:
        // Pendidikan Agama SD lainnya: lentera damai, buku kebajikan, bunga teratai simetris
        return (
          <g transform={mirror} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="60" cy="64" r="30" fill="#FEF3C7" fillOpacity="0.75" stroke="#B45309" />
            <circle cx="60" cy="64" r="14" fill="#FDE68A" stroke="#D97706" />
            <path d="M60 22 V30 M60 98 V106 M18 64 H26 M94 64 H102" stroke="#D97706" strokeWidth="2.4" />
            {/* Buku kebajikan */}
            <path d="M18 156 Q44 144 60 158 V210 Q44 198 18 210 Z" fill="#BAE6FD" fillOpacity="0.7" stroke="#0369A1" />
            <path d="M102 156 Q76 144 60 158 V210 Q76 198 102 210 Z" fill="#E0F2FE" fillOpacity="0.8" stroke="#0369A1" />
            {/* Bunga simetris */}
            <ellipse cx="60" cy="272" rx="14" ry="28" fill="#FBCFE8" fillOpacity="0.75" stroke="#9D174D" />
            <ellipse cx="42" cy="284" rx="14" ry="24" transform="rotate(-35 42 284)" fill="#FDE68A" fillOpacity="0.7" stroke="#B45309" />
            <ellipse cx="78" cy="284" rx="14" ry="24" transform="rotate(35 78 284)" fill="#FDE68A" fillOpacity="0.7" stroke="#B45309" />
            {/* Lentera */}
            <rect x="38" y="344" width="44" height="54" rx="16" fill="#A7F3D0" fillOpacity="0.7" stroke="#047857" />
            <circle cx="60" cy="371" r="10" fill="#FEF08A" stroke="#B45309" />
          </g>
        );
    }
  };

  return (
    <>
      {/* Dekorasi margin kiri & kanan di laptop & desktop (lg+) */}
      <div
        aria-hidden="true"
        className="no-print hidden lg:block fixed left-1 xl:left-3 top-24 bottom-8 w-[84px] xl:w-[132px] pointer-events-none select-none opacity-[0.34] z-0 overflow-hidden"
      >
        <svg viewBox="0 0 132 450" className="w-full h-full">
          {renderPattern("left")}
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="no-print hidden lg:block fixed right-1 xl:right-3 top-24 bottom-8 w-[84px] xl:w-[132px] pointer-events-none select-none opacity-[0.34] z-0 overflow-hidden"
      >
        <svg viewBox="0 0 132 450" className="w-full h-full">
          {renderPattern("right")}
        </svg>
      </div>

      {/* Pita aksen tipis di bagian atas layar HP/tablet (<lg) agar nuansa mapel tetap terasa tanpa menyempitkan soal */}
      <div
        aria-hidden="true"
        className={`no-print lg:hidden mb-3 rounded-xl border px-3 py-1.5 flex items-center justify-between gap-2 pointer-events-none select-none ${theme.cardBg} ${theme.cardBorder}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <SubjectIconSvg subject={subject} className="w-5 h-5 shrink-0" />
          <span className={`text-xs font-extrabold truncate ${theme.accentText}`}>
            Lembar Latihan {subject}
          </span>
        </div>
        <SubjectIconSvg subject={subject} className="w-5 h-5 shrink-0 opacity-75" />
      </div>
    </>
  );
}
