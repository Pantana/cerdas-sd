export type AvatarId =
  | "cat"
  | "sd_student"
  | "mi_peci"
  | "mi_hijab"
  | "owl"
  | "robot"
  | "astronaut"
  | "explorer";

export type ThemeId =
  | "default_ceria"
  | "taman_alam"
  | "taman_islami"
  | "luar_angkasa";

export interface AvatarCatalogItem {
  id: AvatarId;
  name: string;
  tagline: string;
  cost: number;
  bgClass: string;
}

export interface ThemeCatalogItem {
  id: ThemeId;
  name: string;
  description: string;
  cost: number;
  swatches: [string, string, string];
}

export const DEFAULT_AVATAR_ID: AvatarId = "cat";
export const DEFAULT_THEME_ID: ThemeId = "default_ceria";
export const DEFAULT_UNLOCKED_ITEMS: string[] = [
  "avatar:cat",
  "avatar:sd_student",
  "theme:default_ceria",
];

const GLOBAL_THEME_STORAGE_KEY = "cerdassd_active_theme_v1";

export const AVATAR_CATALOG: AvatarCatalogItem[] = [
  {
    id: "cat",
    name: "Kucing Ceria",
    tagline: "Sahabat belajar yang lincah dan ceria",
    cost: 0,
    bgClass: "bg-amber-100 border-amber-300",
  },
  {
    id: "sd_student",
    name: "Anak SD Hebat",
    tagline: "Siap latihan ulangan dengan seragam merah putih",
    cost: 0,
    bgClass: "bg-sky-100 border-sky-300",
  },
  {
    id: "mi_peci",
    name: "Siswa MI Berpeci",
    tagline: "Santun, rapi, dan rajin mengaji serta belajar",
    cost: 3,
    bgClass: "bg-emerald-100 border-emerald-300",
  },
  {
    id: "mi_hijab",
    name: "Siswi MI Berhijab",
    tagline: "Cerdas, ramah, dan semangat mengejar cita-cita",
    cost: 3,
    bgClass: "bg-teal-100 border-teal-300",
  },
  {
    id: "owl",
    name: "Burung Hantu Bijak",
    tagline: "Teliti membaca setiap petunjuk dan soal",
    cost: 5,
    bgClass: "bg-orange-100 border-orange-300",
  },
  {
    id: "robot",
    name: "Robot Ramah",
    tagline: "Jago berhitung cepat dan suka sains",
    cost: 6,
    bgClass: "bg-cyan-100 border-cyan-300",
  },
  {
    id: "astronaut",
    name: "Astronot Cilik",
    tagline: "Menjelajah ilmu setinggi bintang di langit",
    cost: 8,
    bgClass: "bg-indigo-100 border-indigo-300",
  },
  {
    id: "explorer",
    name: "Penjelajah Alam",
    tagline: "Gemar mengamati tumbuhan, peta, dan budaya",
    cost: 10,
    bgClass: "bg-lime-100 border-lime-300",
  },
];

export const THEME_CATALOG: ThemeCatalogItem[] = [
  {
    id: "default_ceria",
    name: "Default Ceria",
    description: "Latar krem hangat dengan aksen biru langit yang bersih dan nyaman dibaca.",
    cost: 0,
    swatches: ["#FFFDF7", "#EBF7FF", "#0369A1"],
  },
  {
    id: "taman_alam",
    name: "Taman Alam",
    description: "Nuansa hijau mint segar seperti belajar di kebun sekolah yang rindang.",
    cost: 4,
    swatches: ["#ECFDF5", "#D1FAE5", "#047857"],
  },
  {
    id: "taman_islami",
    name: "Taman Islami Pastel",
    description: "Perpaduan toska lembut dan aksen emas hangat yang tenang dan teduh.",
    cost: 5,
    swatches: ["#F0FDFA", "#CCFBF1", "#0F766E"],
  },
  {
    id: "luar_angkasa",
    name: "Luar Angkasa",
    description: "Biru nebula pastel dengan aksen indigo kosmik tetap kontras tinggi.",
    cost: 6,
    swatches: ["#EEF2FF", "#E0E7FF", "#3730A3"],
  },
];

export function isValidAvatarId(value: unknown): value is AvatarId {
  return AVATAR_CATALOG.some((item) => item.id === value);
}

export function isValidThemeId(value: unknown): value is ThemeId {
  return THEME_CATALOG.some((item) => item.id === value);
}

export function normalizeUnlockedItems(raw?: unknown): string[] {
  const base = new Set<string>(DEFAULT_UNLOCKED_ITEMS);
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === "string" && item.trim()) {
        base.add(item.trim());
      }
    }
  }
  return Array.from(base);
}

export function getStarBalance(profile?: {
  total_stars?: number;
  spent_stars?: number;
} | null): number {
  if (!profile) return 0;
  const total = Number(profile.total_stars ?? 0);
  const spent = Number(profile.spent_stars ?? 0);
  return Math.max(0, total - spent);
}

export function readStoredGlobalTheme(): ThemeId {
  if (typeof window === "undefined") return DEFAULT_THEME_ID;
  try {
    const val = window.localStorage.getItem(GLOBAL_THEME_STORAGE_KEY);
    return isValidThemeId(val) ? val : DEFAULT_THEME_ID;
  } catch {
    return DEFAULT_THEME_ID;
  }
}

export function applyThemeToDocument(themeId: ThemeId): void {
  if (typeof document === "undefined") return;
  const safeTheme = isValidThemeId(themeId) ? themeId : DEFAULT_THEME_ID;
  document.documentElement.dataset.theme = safeTheme;
  try {
    window.localStorage.setItem(GLOBAL_THEME_STORAGE_KEY, safeTheme);
  } catch {
    // Abaikan jika storage penuh
  }
}
