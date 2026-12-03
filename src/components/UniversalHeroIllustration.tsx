"use client";

import React, { useEffect, useState } from "react";

export interface TransparentSpotAsset {
  id: string;
  src: string;
  width: number;
  height: number;
}

export const TRANSPARENT_SPOT_ASSETS: TransparentSpotAsset[] = [
  {
    id: "books-globe",
    src: "/illustrations/float-books-globe.png",
    width: 414,
    height: 480,
  },
  {
    id: "science-botany",
    src: "/illustrations/float-science-botany.png",
    width: 442,
    height: 480,
  },
  {
    id: "space-discovery",
    src: "/illustrations/float-space-discovery.png",
    width: 480,
    height: 450,
  },
  {
    id: "arts-music",
    src: "/illustrations/float-arts-music.png",
    width: 480,
    height: 434,
  },
  {
    id: "nusantara-nature",
    src: "/illustrations/float-nusantara-nature.png",
    width: 480,
    height: 460,
  },
];

const LAST_SCENE_STORAGE_KEY = "cerdassd_last_ambient_scene_v2";

function pickNextSceneIndex(avoidIndex?: number): number {
  const total = TRANSPARENT_SPOT_ASSETS.length;
  let lastIdx = typeof avoidIndex === "number" ? avoidIndex : -1;

  if (typeof window !== "undefined") {
    try {
      const stored = window.sessionStorage.getItem(LAST_SCENE_STORAGE_KEY);
      if (stored !== null) {
        const parsed = Number(stored);
        if (Number.isInteger(parsed) && parsed >= 0 && parsed < total) {
          lastIdx = parsed;
        }
      }
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  }

  const candidates = TRANSPARENT_SPOT_ASSETS.map((_, idx) => idx).filter(
    (idx) => idx !== lastIdx
  );
  const chosen =
    candidates[Math.floor(Math.random() * candidates.length)] ?? 0;

  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(LAST_SCENE_STORAGE_KEY, String(chosen));
    } catch {
      // Abaikan
    }
  }

  return chosen;
}

/**
 * Menghasilkan indeks tema ilustrasi (0..4) yang selalu berubah setiap kali
 * halaman di-refresh atau berpindah tahap/sesi tanpa mengulang gambar sebelumnya.
 */
export function useRotatingSceneIndex(navigationKey: string): number {
  const [sceneIndex, setSceneIndex] = useState<number>(0);

  useEffect(() => {
    setSceneIndex((prev) => pickNextSceneIndex(prev));
  }, [navigationKey]);

  return sceneIndex;
}

function getAssetAt(index: number): TransparentSpotAsset {
  const total = TRANSPARENT_SPOT_ASSETS.length;
  const safeIdx = ((index % total) + total) % total;
  return TRANSPARENT_SPOT_ASSETS[safeIdx] ?? TRANSPARENT_SPOT_ASSETS[0];
}

interface FloatingBannerIllustrationProps {
  sceneIndex: number;
  priority?: boolean;
  align?: "center" | "bottom";
}

/**
 * Ilustrasi PNG transparan tanpa latar yang mengambang di area kanan banner
 * menggunakan posisi absolut sehingga TIDAK menambah tinggi halaman sedikit pun.
 */
export function FloatingBannerIllustration({
  sceneIndex,
  priority = false,
  align = "center",
}: FloatingBannerIllustrationProps) {
  const asset = getAssetAt(sceneIndex);
  const positionClass =
    align === "bottom"
      ? "-right-2 -bottom-2 sm:right-3 sm:bottom-2"
      : "-right-2 -bottom-2 sm:right-3 sm:top-1/2 sm:-translate-y-1/2 sm:bottom-auto";

  return (
    <div
      aria-hidden="true"
      className={`no-print pointer-events-none select-none absolute ${positionClass} z-0 flex items-center justify-center`}
    >
      <img
        src={asset.src}
        alt=""
        width={asset.width}
        height={asset.height}
        fetchPriority={priority ? "high" : "auto"}
        decoding={priority ? "sync" : "async"}
        className="w-24 sm:w-32 md:w-36 h-auto object-contain opacity-20 sm:opacity-95"
      />
    </div>
  );
}

interface EmptyGapIllustrationProps {
  sceneIndex: number;
}

/**
 * Mengisi ruang kosong di bawah kolom kiri pada layar desktop (kolom kanan mapel lebih panjang)
 * tanpa kotak/border dan tanpa menambah tinggi total halaman.
 */
export function EmptyGapIllustration({ sceneIndex }: EmptyGapIllustrationProps) {
  const asset = getAssetAt(sceneIndex + 1);

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none select-none hidden lg:flex items-center justify-center pt-2 px-4"
    >
      <img
        src={asset.src}
        alt=""
        width={asset.width}
        height={asset.height}
        loading="lazy"
        decoding="async"
        className="w-56 xl:w-64 h-auto object-contain opacity-95 -rotate-2"
      />
    </div>
  );
}

interface PageAmbientIllustrationsProps {
  sceneIndex: number;
  hidden?: boolean;
}

/**
 * Dekorasi PNG transparan tanpa background yang menghiasi seluruh area kosong
 * di sisi kiri, sisi kanan, dan sudut halaman tanpa memakan ruang layout.
 */
export function PageAmbientIllustrations({
  sceneIndex,
  hidden = false,
}: PageAmbientIllustrationsProps) {
  if (hidden) return null;

  const topLeft = getAssetAt(sceneIndex + 2);
  const bottomLeft = getAssetAt(sceneIndex + 3);
  const topRight = getAssetAt(sceneIndex + 4);
  const bottomRight = getAssetAt(sceneIndex + 1);

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Sisi Kiri Atas (margin kosong luar di laptop & desktop) */}
      <img
        src={topLeft.src}
        alt=""
        width={topLeft.width}
        height={topLeft.height}
        loading="lazy"
        decoding="async"
        className="hidden lg:block fixed top-20 -left-7 xl:left-2 2xl:left-6 w-28 xl:w-36 2xl:w-48 h-auto object-contain opacity-45 xl:opacity-80 2xl:opacity-90 -rotate-6"
      />

      {/* Sisi Kiri Bawah (sudut kosong halaman, juga tampil halus di HP/tablet) */}
      <img
        src={bottomLeft.src}
        alt=""
        width={bottomLeft.width}
        height={bottomLeft.height}
        loading="lazy"
        decoding="async"
        className="fixed bottom-1 -left-4 sm:-left-3 lg:-left-5 xl:left-2 2xl:left-7 w-24 sm:w-28 xl:w-40 2xl:w-52 h-auto object-contain opacity-20 sm:opacity-30 lg:opacity-50 xl:opacity-80 2xl:opacity-90 rotate-3"
      />

      {/* Sisi Kanan Atas (margin kosong luar di laptop & desktop) */}
      <img
        src={topRight.src}
        alt=""
        width={topRight.width}
        height={topRight.height}
        loading="lazy"
        decoding="async"
        className="hidden lg:block fixed top-24 -right-7 xl:right-2 2xl:right-6 w-28 xl:w-36 2xl:w-48 h-auto object-contain opacity-45 xl:opacity-80 2xl:opacity-90 rotate-6"
      />

      {/* Sisi Kanan Bawah (sudut kosong halaman, juga tampil halus di HP/tablet) */}
      <img
        src={bottomRight.src}
        alt=""
        width={bottomRight.width}
        height={bottomRight.height}
        loading="lazy"
        decoding="async"
        className="fixed bottom-1 -right-4 sm:-right-3 lg:-right-5 xl:right-2 2xl:right-7 w-24 sm:w-28 xl:w-40 2xl:w-52 h-auto object-contain opacity-20 sm:opacity-30 lg:opacity-50 xl:opacity-80 2xl:opacity-90 -rotate-3"
      />
    </div>
  );
}

export default FloatingBannerIllustration;
