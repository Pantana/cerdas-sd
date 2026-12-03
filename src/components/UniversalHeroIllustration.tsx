"use client";

import React, { useEffect, useState } from "react";

interface HeroSceneItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
}

export const UNIVERSAL_HERO_SCENES: HeroSceneItem[] = [
  {
    id: "classroom-books",
    src: "/illustrations/scene-classroom-books.jpg",
    alt: "Meja belajar sekolah dasar yang cerah dengan buku pelajaran, globe kecil, pensil warna, dan jendela menghadap pepohonan hijau",
    caption: "Siapkan semangatmu di meja belajar yang rapi dan ceria",
  },
  {
    id: "science-garden",
    src: "/illustrations/scene-science-garden.jpg",
    alt: "Kebun belajar sekolah dasar dengan kaca pembesar, buku catatan, pot tanaman muda, bunga matahari, dan kupu-kupu",
    caption: "Belajar sambil menjelajahi hal-hal seru di sekitar kita",
  },
  {
    id: "library-discovery",
    src: "/illustrations/scene-library-discovery.jpg",
    alt: "Sudut baca perpustakaan sekolah yang hangat dengan rak buku berwarna, bantal baca, atlas terbuka, dan model planet gantung",
    caption: "Setiap halaman bacaan membuka petualangan ilmu baru",
  },
  {
    id: "arts-music",
    src: "/illustrations/scene-arts-music.jpg",
    alt: "Meja kreasi seni dan musik dengan palet warna, kuas, origami burung kertas, angklung bambu, dan bendera hias warna-warni",
    caption: "Asah logika, kreativitas, dan rasa ingin tahu setiap hari",
  },
  {
    id: "nusantara-journey",
    src: "/illustrations/scene-nusantara-journey.jpg",
    alt: "Panorama buku cerita sekolah dasar di Nusantara dengan bukit hijau, terasering sawah, sungai jernih, perahu layar kecil, dan matahari pagi",
    caption: "Mari melangkah meraih prestasi untuk masa depan gemilang",
  },
];

const LAST_SCENE_STORAGE_KEY = "cerdassd_last_hero_scene_idx_v1";

function pickNextSceneIndex(avoidIndex?: number): number {
  const total = UNIVERSAL_HERO_SCENES.length;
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

  const candidates = UNIVERSAL_HERO_SCENES.map((_, idx) => idx).filter(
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

interface UniversalHeroIllustrationProps {
  /** Berubah setiap kali berpindah halaman/sesi agar ilustrasi otomatis berganti */
  pageKey: string;
  /** Gunakan priority=true pada halaman pertama agar hero image dimuat paling awal (R-40) */
  priority?: boolean;
  compact?: boolean;
}

export default function UniversalHeroIllustration({
  pageKey,
  priority = false,
  compact = false,
}: UniversalHeroIllustrationProps) {
  const [sceneIndex, setSceneIndex] = useState<number>(0);

  useEffect(() => {
    setSceneIndex((prev) => pickNextSceneIndex(prev));
  }, [pageKey]);

  const scene = UNIVERSAL_HERO_SCENES[sceneIndex] ?? UNIVERSAL_HERO_SCENES[0];

  return (
    <figure
      className={`no-print overflow-hidden rounded-2xl border-2 border-white/90 bg-white shadow-sm ${
        compact ? "w-full sm:w-[270px] md:w-[310px] shrink-0" : "w-full sm:w-[290px] md:w-[340px] shrink-0"
      }`}
    >
      <div className="aspect-[16/9] w-full bg-skysoft overflow-hidden">
        <img
          src={scene.src}
          alt={scene.alt}
          width={640}
          height={360}
          fetchPriority={priority ? "high" : "auto"}
          decoding={priority ? "sync" : "async"}
          className="w-full h-full object-cover block"
        />
      </div>
      <figcaption className="px-3 py-1.5 bg-white text-[11px] font-bold text-slate-700 text-center leading-snug border-t border-slate-200">
        {scene.caption}
      </figcaption>
    </figure>
  );
}
