"use client";

import React, { useEffect, useState } from "react";
import { Check, Lock, Palette, ShoppingBag, Star, UserRound, X } from "lucide-react";
import StudentAvatar from "@/components/StudentAvatar";
import {
  AVATAR_CATALOG,
  DEFAULT_AVATAR_ID,
  DEFAULT_THEME_ID,
  THEME_CATALOG,
  getStarBalance,
  normalizeUnlockedItems,
  type AvatarId,
  type ThemeId,
} from "@/lib/gamification-catalog";
import { purchaseOrEquipStarShopItem } from "@/lib/student-store";
import type { GradeLevel, SchoolTrack } from "@/types/agents";
import type { StudentProfile } from "@/types/student";

interface StarShopModalProps {
  studentName: string;
  schoolTrack: SchoolTrack;
  grade: GradeLevel;
  studentProfile: StudentProfile | null;
  onProfileUpdated: (profile: StudentProfile) => void;
  onClose: () => void;
}

type ShopTab = "avatars" | "themes";

export default function StarShopModal({
  studentName,
  schoolTrack,
  grade,
  studentProfile,
  onProfileUpdated,
  onClose,
}: StarShopModalProps) {
  const [activeTab, setActiveTab] = useState<ShopTab>("avatars");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const unlockedSet = new Set(normalizeUnlockedItems(studentProfile?.unlocked_items));
  const activeAvatar = studentProfile?.avatar_id || DEFAULT_AVATAR_ID;
  const activeTheme = studentProfile?.theme_id || DEFAULT_THEME_ID;
  const totalStars = studentProfile?.total_stars ?? 0;
  const starBalance = getStarBalance(studentProfile);

  const handleSelectItem = async (
    itemType: "avatar" | "theme",
    itemId: AvatarId | ThemeId,
    cost: number,
    label: string
  ) => {
    const key = `${itemType}:${itemId}`;
    setStatusMsg(null);
    setBusyKey(key);
    try {
      const res = await purchaseOrEquipStarShopItem({
        displayName: studentName,
        schoolTrack,
        grade,
        itemType,
        itemId,
        cost,
      });

      if (!res.ok) {
        setStatusMsg({ type: "err", text: res.error });
        return;
      }

      onProfileUpdated(res.profile);
      setStatusMsg({
        type: "ok",
        text: res.purchasedNow
          ? `Berhasil menukar ${cost} bintang! "${label}" kini aktif dipakai.`
          : `"${label}" kini aktif dipakai.`,
      });
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="star-shop-title"
      onClick={onClose}
    >
      <div
        className="card-soft max-w-3xl w-full max-h-[90vh] overflow-y-auto bg-white p-5 sm:p-6 space-y-5 border-2 border-amber-400"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Toko Bintang */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <StudentAvatar avatarId={activeAvatar} size="md" />
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-900">
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                Toko Bintang
              </div>
              <h2
                id="star-shop-title"
                className="font-display text-xl sm:text-2xl font-bold text-slate-900 truncate"
              >
                Tukar Bintang: {studentName}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Toko Bintang"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Ringkasan Saldo vs Total Rapor */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl bg-sunny border-2 border-amber-400 p-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold text-amber-950">
                Saldo Bintang Siap Tukar
              </div>
              <div className="font-display text-2xl font-bold text-slate-950">
                {starBalance} Bintang
              </div>
            </div>
            <Star
              className="w-8 h-8 fill-amber-400 text-amber-700 shrink-0"
              aria-hidden="true"
            />
          </div>

          <div className="rounded-xl bg-skysoft border-2 border-sky-200 p-3.5 space-y-0.5">
            <div className="text-xs font-extrabold text-sky-950">
              Total Bintang di Rapor Digital: {totalStars} Bintang
            </div>
            <p className="text-xs font-semibold text-slate-800">
              Menukar avatar atau tema tidak mengurangi rekap pencapaian bintang di Rapor Digital
              maupun Dashboard Guru.
            </p>
          </div>
        </div>

        {/* Tab Navigasi Avatar vs Tema */}
        <div className="grid grid-cols-2 gap-2.5" role="tablist" aria-label="Kategori Toko Bintang">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "avatars"}
            onClick={() => setActiveTab("avatars")}
            className={`min-h-[46px] inline-flex items-center justify-center gap-2 px-4 rounded-xl border-2 text-sm font-extrabold transition-colors ${
              activeTab === "avatars"
                ? "bg-slate-900 border-slate-900 text-white"
                : "bg-white border-slate-400 text-slate-900 hover:bg-slate-100"
            }`}
          >
            <UserRound className="w-4 h-4" aria-hidden="true" />
            Avatar Karakter ({AVATAR_CATALOG.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "themes"}
            onClick={() => setActiveTab("themes")}
            className={`min-h-[46px] inline-flex items-center justify-center gap-2 px-4 rounded-xl border-2 text-sm font-extrabold transition-colors ${
              activeTab === "themes"
                ? "bg-slate-900 border-slate-900 text-white"
                : "bg-white border-slate-400 text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Palette className="w-4 h-4" aria-hidden="true" />
            Tema Warna ({THEME_CATALOG.length})
          </button>
        </div>

        {statusMsg && (
          <div
            role="status"
            className={`p-3 rounded-xl border-2 text-xs sm:text-sm font-bold ${
              statusMsg.type === "ok"
                ? "bg-mintsoft border-emerald-500 text-emerald-950"
                : "bg-rose-50 border-rose-400 text-rose-950"
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {/* Daftar Avatar */}
        {activeTab === "avatars" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {AVATAR_CATALOG.map((item) => {
              const itemKey = `avatar:${item.id}`;
              const isOwned = unlockedSet.has(itemKey) || item.cost === 0;
              const isEquipped = activeAvatar === item.id;
              const canAfford = starBalance >= item.cost;
              const isBusy = busyKey === itemKey;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border-2 p-3.5 flex items-center gap-3.5 ${
                    isEquipped
                      ? "bg-skysoft border-sky-700"
                      : "bg-white border-slate-300"
                  }`}
                >
                  <div
                    className={`w-16 h-16 rounded-2xl border flex items-center justify-center shrink-0 ${item.bgClass}`}
                  >
                    <StudentAvatar avatarId={item.id} size="md" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
                        {item.name}
                      </h3>
                      {isEquipped && (
                        <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-sky-800 text-white shrink-0">
                          Dipakai
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 leading-snug">{item.tagline}</p>

                    <button
                      type="button"
                      disabled={isEquipped || isBusy || (!isOwned && !canAfford)}
                      onClick={() =>
                        void handleSelectItem("avatar", item.id, item.cost, item.name)
                      }
                      className={`min-h-[44px] w-full px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 border-2 transition-colors ${
                        isEquipped
                          ? "bg-emerald-800 border-emerald-900 text-white disabled:opacity-100"
                          : isOwned
                            ? "bg-slate-900 hover:bg-slate-800 border-slate-900 text-white"
                            : canAfford
                              ? "bg-amber-300 hover:bg-amber-200 border-amber-600 text-slate-950"
                              : "bg-slate-100 border-slate-300 text-slate-700 disabled:cursor-not-allowed"
                      }`}
                    >
                      {isEquipped ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          Sedang Dipakai
                        </>
                      ) : isOwned ? (
                        "Pakai Avatar Ini"
                      ) : canAfford ? (
                        <>
                          <Star
                            className="w-3.5 h-3.5 fill-amber-600 text-amber-900"
                            aria-hidden="true"
                          />
                          {isBusy ? "Menukar..." : `Tukar ${item.cost} Bintang`}
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                          Butuh {item.cost - starBalance} Bintang Lagi ({item.cost} Bintang)
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Daftar Tema Warna */}
        {activeTab === "themes" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {THEME_CATALOG.map((theme) => {
              const itemKey = `theme:${theme.id}`;
              const isOwned = unlockedSet.has(itemKey) || theme.cost === 0;
              const isEquipped = activeTheme === theme.id;
              const canAfford = starBalance >= theme.cost;
              const isBusy = busyKey === itemKey;

              return (
                <div
                  key={theme.id}
                  className={`rounded-2xl border-2 p-4 space-y-3 ${
                    isEquipped
                      ? "bg-skysoft border-sky-700"
                      : "bg-white border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-base text-slate-900">
                      {theme.name}
                    </h3>
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      {theme.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-5 h-5 rounded-full border border-slate-500"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {theme.description}
                  </p>

                  <button
                    type="button"
                    disabled={isEquipped || isBusy || (!isOwned && !canAfford)}
                    onClick={() =>
                      void handleSelectItem("theme", theme.id, theme.cost, theme.name)
                    }
                    className={`min-h-[44px] w-full px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 border-2 transition-colors ${
                      isEquipped
                        ? "bg-emerald-800 border-emerald-900 text-white disabled:opacity-100"
                        : isOwned
                          ? "bg-slate-900 hover:bg-slate-800 border-slate-900 text-white"
                          : canAfford
                            ? "bg-amber-300 hover:bg-amber-200 border-amber-600 text-slate-950"
                            : "bg-slate-100 border-slate-300 text-slate-700 disabled:cursor-not-allowed"
                    }`}
                  >
                    {isEquipped ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        Tema Aktif
                      </>
                    ) : isOwned ? (
                      "Pakai Tema Ini"
                    ) : canAfford ? (
                      <>
                        <Star
                          className="w-3.5 h-3.5 fill-amber-600 text-amber-900"
                          aria-hidden="true"
                        />
                        {isBusy ? "Menukar..." : `Tukar ${theme.cost} Bintang`}
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        Butuh {theme.cost - starBalance} Bintang Lagi ({theme.cost} Bintang)
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
