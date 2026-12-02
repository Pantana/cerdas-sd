"use client";

import React from "react";
import {
  DEFAULT_AVATAR_ID,
  isValidAvatarId,
  type AvatarId,
} from "@/lib/gamification-catalog";

interface StudentAvatarProps {
  avatarId?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<StudentAvatarProps["size"]>, string> = {
  xs: "w-6 h-6",
  sm: "w-9 h-9",
  md: "w-12 h-12",
  lg: "w-16 h-16",
};

function renderAvatarArtwork(id: AvatarId): React.ReactNode {
  switch (id) {
    case "cat":
      return (
        <>
          <circle cx="32" cy="32" r="30" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <polygon points="15,24 19,10 28,18" fill="#F59E0B" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="49,24 45,10 36,18" fill="#F59E0B" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="35" r="17" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
          <circle cx="25.5" cy="33" r="2.6" fill="#0F172A" />
          <circle cx="38.5" cy="33" r="2.6" fill="#0F172A" />
          <polygon points="32,37 29.5,40 34.5,40" fill="#E11D48" />
          <path d="M27 42 Q32 46 37 42" fill="none" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 36 H21 M13 40 H21 M43 36 H52 M43 40 H51" stroke="#92400E" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );

    case "sd_student":
      return (
        <>
          <circle cx="32" cy="32" r="30" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M14 57 C16 47 22 44 32 44 C42 44 48 47 50 57" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <polygon points="29,44 35,44 33,54 31,54" fill="#DC2626" />
          <circle cx="32" cy="29" r="13.5" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
          <path d="M18 27 C19 16 26 13 32 13 C39 13 45 17 46 27 C42 22 37 21 32 21 C26 21 21 23 18 27 Z" fill="#1E293B" />
          <circle cx="27" cy="30" r="2.2" fill="#0F172A" />
          <circle cx="37" cy="30" r="2.2" fill="#0F172A" />
          <path d="M27 36 Q32 40 37 36" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case "mi_peci":
      return (
        <>
          <circle cx="32" cy="32" r="30" fill="#D1FAE5" stroke="#047857" strokeWidth="2.5" />
          <path d="M14 57 C16 47 22 44 32 44 C42 44 48 47 50 57" fill="#FFFFFF" stroke="#047857" strokeWidth="2" />
          <path d="M27 44 L32 49 L37 44" fill="none" stroke="#047857" strokeWidth="2" />
          <circle cx="32" cy="31" r="13" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
          <rect x="20" y="12" width="24" height="11" rx="3" fill="#0F172A" />
          <line x1="21" y1="20" x2="43" y2="20" stroke="#FACC15" strokeWidth="1.6" />
          <circle cx="27" cy="31" r="2.2" fill="#0F172A" />
          <circle cx="37" cy="31" r="2.2" fill="#0F172A" />
          <path d="M27 37 Q32 41 37 37" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case "mi_hijab":
      return (
        <>
          <circle cx="32" cy="32" r="30" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2.5" />
          <path d="M14 57 C14 34 19 14 32 14 C45 14 50 34 50 57 Z" fill="#0D9488" stroke="#115E59" strokeWidth="2" />
          <ellipse cx="32" cy="32" rx="11.5" ry="12" fill="#FDE68A" stroke="#78350F" strokeWidth="1.8" />
          <circle cx="27.5" cy="31" r="2.1" fill="#0F172A" />
          <circle cx="36.5" cy="31" r="2.1" fill="#0F172A" />
          <path d="M28 37 Q32 40.5 36 37" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="46" r="2.5" fill="#FDE047" />
        </>
      );

    case "owl":
      return (
        <>
          <circle cx="32" cy="32" r="30" fill="#FFEDD5" stroke="#C2410C" strokeWidth="2.5" />
          <ellipse cx="32" cy="36" rx="18" ry="19" fill="#9A3412" stroke="#431407" strokeWidth="2" />
          <ellipse cx="32" cy="43" rx="11" ry="10" fill="#FDE68A" />
          <circle cx="24" cy="29" r="7" fill="#FFFFFF" stroke="#431407" strokeWidth="2" />
          <circle cx="40" cy="29" r="7" fill="#FFFFFF" stroke="#431407" strokeWidth="2" />
          <circle cx="24" cy="29" r="3" fill="#0F172A" />
          <circle cx="40" cy="29" r="3" fill="#0F172A" />
          <polygon points="32,33 28.5,38 35.5,38" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
          <polygon points="18,19 23,13 26,20" fill="#9A3412" />
          <polygon points="46,19 41,13 38,20" fill="#9A3412" />
        </>
      );

    case "robot":
      return (
        <>
          <circle cx="32" cy="32" r="30" fill="#CFFAFE" stroke="#0E7490" strokeWidth="2.5" />
          <line x1="32" y1="11" x2="32" y2="18" stroke="#0E7490" strokeWidth="2.5" />
          <circle cx="32" cy="10" r="3.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
          <rect x="16" y="19" width="32" height="27" rx="8" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2.2" />
          <rect x="21" y="25" width="22" height="10" rx="4" fill="#0F172A" />
          <circle cx="27" cy="30" r="2.6" fill="#34D399" />
          <circle cx="37" cy="30" r="2.6" fill="#34D399" />
          <line x1="26" y1="40" x2="38" y2="40" stroke="#0C4A6E" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="11" y="28" width="4" height="9" rx="2" fill="#0284C7" />
          <rect x="49" y="28" width="4" height="9" rx="2" fill="#0284C7" />
        </>
      );

    case "astronaut":
      return (
        <>
          <circle cx="32" cy="32" r="30" fill="#E0E7FF" stroke="#3730A3" strokeWidth="2.5" />
          <circle cx="15" cy="16" r="2" fill="#F59E0B" />
          <circle cx="49" cy="18" r="1.8" fill="#F59E0B" />
          <path d="M15 57 C17 48 23 45 32 45 C41 45 47 48 49 57" fill="#FFFFFF" stroke="#3730A3" strokeWidth="2" />
          <circle cx="32" cy="31" r="15.5" fill="#FFFFFF" stroke="#3730A3" strokeWidth="2.5" />
          <ellipse cx="32" cy="31" rx="11.5" ry="9.5" fill="#1E1B4B" />
          <circle cx="27.5" cy="30" r="2.2" fill="#FDE047" />
          <circle cx="36.5" cy="30" r="2.2" fill="#FDE047" />
          <path d="M28 35 Q32 38 36 35" fill="none" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M23 25 Q26 23 29 24" fill="none" stroke="#93C5FD" strokeWidth="1.8" strokeLinecap="round" />
        </>
      );

    case "explorer":
      return (
        <>
          <circle cx="32" cy="32" r="30" fill="#ECFCCB" stroke="#4D7C0F" strokeWidth="2.5" />
          <path d="M14 57 C16 47 22 44 32 44 C42 44 48 47 50 57" fill="#15803D" stroke="#14532D" strokeWidth="2" />
          <circle cx="32" cy="32" r="12.5" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="32" cy="21" rx="18" ry="4" fill="#B45309" stroke="#78350F" strokeWidth="1.8" />
          <path d="M21 21 C22 13 26 11 32 11 C38 11 42 13 43 21 Z" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
          <circle cx="27.5" cy="32" r="2.1" fill="#0F172A" />
          <circle cx="36.5" cy="32" r="2.1" fill="#0F172A" />
          <path d="M27.5 38 Q32 41.5 36.5 38" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </>
      );
  }
}

export default function StudentAvatar({
  avatarId,
  size = "md",
  className = "",
}: StudentAvatarProps) {
  const safeId: AvatarId = isValidAvatarId(avatarId) ? avatarId : DEFAULT_AVATAR_ID;
  return (
    <svg
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    >
      {renderAvatarArtwork(safeId)}
    </svg>
  );
}
