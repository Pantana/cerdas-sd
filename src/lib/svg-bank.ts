import { sanitizeInlineSvg } from "@/lib/svg-sanitizer";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import type { SvgIllustrationRecord } from "@/types/student";

const LOCAL_SVG_KEY = "cerdassd_svg_illustrations_v1";
const memoryCache = new Map<string, SvgIllustrationRecord>();

export const SEEDED_SVG_ILLUSTRATIONS: SvgIllustrationRecord[] = [
  {
    slug: "segitiga-siku-siku",
    title: "Segitiga Siku-Siku (Alas 6 cm, Tinggi 4 cm)",
    subject: "Matematika",
    grade: 4,
    tags: ["bangun-datar", "segitiga", "luas", "siku-siku"],
    svg_code:
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#EBF7FF" stroke="#BAE6FD" stroke-width="2"/><polygon points="85,155 245,155 85,45" fill="#38BDF8" fill-opacity="0.35" stroke="#0369A1" stroke-width="3" stroke-linejoin="round"/><rect x="85" y="139" width="16" height="16" fill="none" stroke="#0F172A" stroke-width="2"/><text x="165" y="178" text-anchor="middle" font-size="14" font-weight="bold" fill="#0F172A">Alas = 6 cm</text><text x="45" y="104" text-anchor="middle" font-size="14" font-weight="bold" fill="#0F172A">4 cm</text><text x="190" y="92" text-anchor="middle" font-size="12" font-weight="bold" fill="#0369A1">Sisi miring</text></svg>',
    source: "seeded",
  },
  {
    slug: "bagian-tumbuhan-dasar",
    title: "Diagram Bagian Tumbuhan Bernomor 1-4",
    subject: "IPAS",
    grade: 4,
    tags: ["tumbuhan", "akar", "batang", "daun", "bunga"],
    svg_code:
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#E9FBF3" stroke="#A7F3D0" stroke-width="2"/><rect x="16" y="146" width="288" height="40" rx="8" fill="#D6B48C"/><line x1="150" y1="62" x2="150" y2="148" stroke="#15803D" stroke-width="7" stroke-linecap="round"/><ellipse cx="122" cy="105" rx="22" ry="11" transform="rotate(-22 122 105)" fill="#22C55E" stroke="#14532D" stroke-width="2"/><ellipse cx="178" cy="96" rx="22" ry="11" transform="rotate(20 178 96)" fill="#22C55E" stroke="#14532D" stroke-width="2"/><circle cx="150" cy="46" r="14" fill="#F43F5E" stroke="#9F1239" stroke-width="2"/><circle cx="150" cy="46" r="6" fill="#FACC15"/><path d="M150 148 Q132 162 118 176 M150 148 Q150 166 146 180 M150 148 Q168 162 184 176" fill="none" stroke="#78350F" stroke-width="3" stroke-linecap="round"/><circle cx="222" cy="44" r="13" fill="#0369A1"/><text x="222" y="49" text-anchor="middle" font-size="13" font-weight="bold" fill="#FFFFFF">1</text><line x1="168" y1="45" x2="207" y2="45" stroke="#0F172A" stroke-width="2"/><circle cx="228" cy="94" r="13" fill="#0369A1"/><text x="228" y="99" text-anchor="middle" font-size="13" font-weight="bold" fill="#FFFFFF">2</text><line x1="200" y1="95" x2="213" y2="95" stroke="#0F172A" stroke-width="2"/><circle cx="96" cy="126" r="13" fill="#0369A1"/><text x="96" y="131" text-anchor="middle" font-size="13" font-weight="bold" fill="#FFFFFF">3</text><line x1="111" y1="126" x2="145" y2="126" stroke="#0F172A" stroke-width="2"/><circle cx="226" cy="166" r="13" fill="#0369A1"/><text x="226" y="171" text-anchor="middle" font-size="13" font-weight="bold" fill="#FFFFFF">4</text><line x1="184" y1="166" x2="211" y2="166" stroke="#0F172A" stroke-width="2"/></svg>',
    source: "seeded",
  },
  {
    slug: "pola-lantai-tari-dasar",
    title: "Pola Lantai Tari Garis Lurus & Diagonal",
    subject: "Seni Tari",
    grade: 5,
    tags: ["seni-tari", "pola-lantai", "diagonal", "kelompok"],
    svg_code:
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#FFF7D6" stroke="#FCD34D" stroke-width="2"/><rect x="26" y="28" width="268" height="132" rx="10" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2" stroke-dasharray="6 4"/><line x1="65" y1="138" x2="255" y2="50" stroke="#0284C7" stroke-width="3" stroke-dasharray="5 5"/><circle cx="65" cy="138" r="11" fill="#0369A1"/><circle cx="112" cy="116" r="11" fill="#0369A1"/><circle cx="160" cy="94" r="11" fill="#0369A1"/><circle cx="208" cy="72" r="11" fill="#0369A1"/><circle cx="255" cy="50" r="11" fill="#0369A1"/><text x="160" y="182" text-anchor="middle" font-size="13" font-weight="bold" fill="#0F172A">Arah Penonton (Depan Panggung)</text></svg>',
    source: "seeded",
  },
  {
    slug: "tata-cara-wudhu-ringkas",
    title: "Alur Urutan Rukun Wudu Bernomor",
    subject: "Fikih",
    grade: 2,
    tags: ["fikih", "pai", "wudu", "taharah", "urutan"],
    svg_code:
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#EBF7FF" stroke="#7DD3FC" stroke-width="2"/><rect x="20" y="34" width="84" height="52" rx="10" fill="#FFFFFF" stroke="#0369A1" stroke-width="2"/><text x="62" y="55" text-anchor="middle" font-size="12" font-weight="bold" fill="#0369A1">1. Niat &amp;</text><text x="62" y="73" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">Basuh Muka</text><path d="M106 60 L118 60" stroke="#0F172A" stroke-width="2.5"/><rect x="120" y="34" width="84" height="52" rx="10" fill="#FFFFFF" stroke="#0369A1" stroke-width="2"/><text x="162" y="55" text-anchor="middle" font-size="12" font-weight="bold" fill="#0369A1">2. Tangan</text><text x="162" y="73" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">Sampai Siku</text><path d="M206 60 L218 60" stroke="#0F172A" stroke-width="2.5"/><rect x="220" y="34" width="80" height="52" rx="10" fill="#FEF3C7" stroke="#B45309" stroke-width="2.5"/><text x="260" y="55" text-anchor="middle" font-size="13" font-weight="bold" fill="#B45309">3. ?</text><text x="260" y="73" text-anchor="middle" font-size="11" font-weight="bold" fill="#0F172A">Langkah ke-3</text><rect x="70" y="114" width="180" height="52" rx="10" fill="#FFFFFF" stroke="#047857" stroke-width="2"/><text x="160" y="136" text-anchor="middle" font-size="12" font-weight="bold" fill="#047857">4. Basuh Kaki s.d. Mata Kaki</text><text x="160" y="154" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">&amp; Tertib (Berurutan)</text></svg>',
    source: "seeded",
  },
  {
    slug: "lapangan-gerak-lokomotor",
    title: "Lintasan Lari & Lompat Gerak Lokomotor",
    subject: "PJOK",
    grade: 3,
    tags: ["pjok", "lokomotor", "lari", "lintasan"],
    svg_code:
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#E9FBF3" stroke="#6EE7B7" stroke-width="2"/><rect x="24" y="56" width="272" height="88" rx="12" fill="#FFFFFF" stroke="#047857" stroke-width="2.5"/><line x1="52" y1="56" x2="52" y2="144" stroke="#0369A1" stroke-width="3"/><line x1="268" y1="56" x2="268" y2="144" stroke="#E11D48" stroke-width="3"/><path d="M62 100 L125 100 Q155 68 185 100 L252 100" fill="none" stroke="#0284C7" stroke-width="3.5" stroke-dasharray="6 4"/><polygon points="258,100 246,93 246,107" fill="#0284C7"/><text x="52" y="44" text-anchor="middle" font-size="12" font-weight="bold" fill="#0369A1">START</text><text x="268" y="44" text-anchor="middle" font-size="12" font-weight="bold" fill="#E11D48">FINISH</text><text x="160" y="172" text-anchor="middle" font-size="13" font-weight="bold" fill="#0F172A">Berpindah dari titik A ke titik B</text></svg>',
    source: "seeded",
  },
  {
    slug: "siklus-air-sederhana",
    title: "Diagram Siklus Air (Evaporasi, Kondensasi, Presipitasi)",
    subject: "IPAS",
    grade: 5,
    tags: ["ipas", "siklus-air", "hujan", "evaporasi", "kondensasi"],
    svg_code:
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#EBF7FF" stroke="#7DD3FC" stroke-width="2"/><circle cx="52" cy="44" r="20" fill="#FACC15" stroke="#D97706" stroke-width="2"/><path d="M18 158 Q95 148 165 158 Q235 168 302 156 L302 186 L18 186 Z" fill="#0284C7"/><polygon points="18,158 76,94 128,158" fill="#15803D" stroke="#14532D" stroke-width="2"/><ellipse cx="186" cy="48" rx="34" ry="16" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/><ellipse cx="222" cy="52" rx="28" ry="14" fill="#E2E8F0" stroke="#64748B" stroke-width="2"/><path d="M236 146 L236 82" stroke="#0369A1" stroke-width="3" stroke-dasharray="4 3"/><polygon points="236,74 230,85 242,85" fill="#0369A1"/><path d="M174 70 L166 96 M192 70 L184 96 M210 70 L202 96" stroke="#0284C7" stroke-width="2.5" stroke-linecap="round"/><text x="266" y="116" text-anchor="middle" font-size="11" font-weight="bold" fill="#0369A1">1. Uap</text><text x="204" y="28" text-anchor="middle" font-size="11" font-weight="bold" fill="#0F172A">2. Awan</text><text x="150" y="114" text-anchor="middle" font-size="11" font-weight="bold" fill="#0369A1">3. Hujan</text><text x="160" y="177" text-anchor="middle" font-size="12" font-weight="bold" fill="#FFFFFF">Laut &amp; Sungai</text></svg>',
    source: "seeded",
  },
  {
    slug: "rantai-makanan-sawah",
    title: "Rantai Makanan Ekosistem Sawah (4 Tingkat)",
    subject: "IPAS",
    grade: 5,
    tags: ["ipas", "rantai-makanan", "ekosistem", "produsen", "konsumen"],
    svg_code:
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#E9FBF3" stroke="#6EE7B7" stroke-width="2"/><rect x="18" y="66" width="60" height="58" rx="10" fill="#DCFCE7" stroke="#15803D" stroke-width="2"/><text x="48" y="92" text-anchor="middle" font-size="12" font-weight="bold" fill="#14532D">Padi</text><text x="48" y="110" text-anchor="middle" font-size="10" font-weight="bold" fill="#15803D">Produsen</text><path d="M80 95 L94 95" stroke="#0F172A" stroke-width="2.5"/><polygon points="96,95 89,90 89,100" fill="#0F172A"/><rect x="98" y="66" width="60" height="58" rx="10" fill="#FEF3C7" stroke="#B45309" stroke-width="2"/><text x="128" y="92" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350F">Tikus</text><text x="128" y="110" text-anchor="middle" font-size="10" font-weight="bold" fill="#B45309">Kons. I</text><path d="M160 95 L174 95" stroke="#0F172A" stroke-width="2.5"/><polygon points="176,95 169,90 169,100" fill="#0F172A"/><rect x="178" y="66" width="58" height="58" rx="10" fill="#E0F2FE" stroke="#0369A1" stroke-width="2"/><text x="207" y="92" text-anchor="middle" font-size="12" font-weight="bold" fill="#0C4A6E">Ular</text><text x="207" y="110" text-anchor="middle" font-size="10" font-weight="bold" fill="#0369A1">Kons. II</text><path d="M238 95 L250 95" stroke="#0F172A" stroke-width="2.5"/><polygon points="252,95 245,90 245,100" fill="#0F172A"/><rect x="254" y="66" width="50" height="58" rx="10" fill="#FCE7F3" stroke="#BE185D" stroke-width="2"/><text x="279" y="92" text-anchor="middle" font-size="12" font-weight="bold" fill="#831843">Elang</text><text x="279" y="110" text-anchor="middle" font-size="10" font-weight="bold" fill="#BE185D">Puncak</text><text x="160" y="162" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">Aliran Energi Rantai Makanan</text></svg>',
    source: "seeded",
  },
  {
    slug: "kutub-magnet-batang",
    title: "Interaksi Kutub Magnet Batang (Utara & Selatan)",
    subject: "IPAS",
    grade: 4,
    tags: ["ipas", "magnet", "kutub", "gaya", "tarik-menarik"],
    svg_code:
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#FFF1E6" stroke="#FDBA74" stroke-width="2"/><rect x="28" y="70" width="56" height="44" fill="#E11D48" stroke="#0F172A" stroke-width="2"/><rect x="84" y="70" width="56" height="44" fill="#0284C7" stroke="#0F172A" stroke-width="2"/><text x="56" y="97" text-anchor="middle" font-size="15" font-weight="bold" fill="#FFFFFF">U</text><text x="112" y="97" text-anchor="middle" font-size="15" font-weight="bold" fill="#FFFFFF">S</text><rect x="180" y="70" width="56" height="44" fill="#E11D48" stroke="#0F172A" stroke-width="2"/><rect x="236" y="70" width="56" height="44" fill="#0284C7" stroke="#0F172A" stroke-width="2"/><text x="208" y="97" text-anchor="middle" font-size="15" font-weight="bold" fill="#FFFFFF">U</text><text x="264" y="97" text-anchor="middle" font-size="15" font-weight="bold" fill="#FFFFFF">S</text><path d="M146 92 L174 92" stroke="#047857" stroke-width="3"/><polygon points="144,92 152,86 152,98" fill="#047857"/><polygon points="176,92 168,86 168,98" fill="#047857"/><text x="160" y="156" text-anchor="middle" font-size="13" font-weight="bold" fill="#0F172A">Kutub Tidak Senama: S dan U</text></svg>',
    source: "seeded",
  },
  {
    slug: "roda-warna-primer",
    title: "Lingkaran Warna Primer (Merah, Kuning, Biru)",
    subject: "Seni Rupa",
    grade: 3,
    tags: ["seni-rupa", "warna", "primer", "sekunder"],
    svg_code:
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#FFF7D6" stroke="#FCD34D" stroke-width="2"/><circle cx="160" cy="64" r="34" fill="#EF4444" fill-opacity="0.85" stroke="#0F172A" stroke-width="2"/><circle cx="128" cy="118" r="34" fill="#FACC15" fill-opacity="0.85" stroke="#0F172A" stroke-width="2"/><circle cx="192" cy="118" r="34" fill="#0284C7" fill-opacity="0.85" stroke="#0F172A" stroke-width="2"/><text x="160" y="60" text-anchor="middle" font-size="12" font-weight="bold" fill="#FFFFFF">Merah</text><text x="116" y="128" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">Kuning</text><text x="204" y="128" text-anchor="middle" font-size="12" font-weight="bold" fill="#FFFFFF">Biru</text><text x="160" y="178" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">3 Warna Primer Dasar</text></svg>',
    source: "seeded",
  },
  {
    slug: "arah-mata-angin",
    title: "Kompas 8 Arah Mata Angin",
    subject: "Matematika",
    grade: 3,
    tags: ["denah", "kompas", "arah-mata-angin", "utara", "selatan"],
    svg_code:
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#EBF7FF" stroke="#7DD3FC" stroke-width="2"/><circle cx="160" cy="100" r="62" fill="#FFFFFF" stroke="#0369A1" stroke-width="2.5"/><polygon points="160,44 150,100 170,100" fill="#E11D48"/><polygon points="160,156 150,100 170,100" fill="#0284C7"/><line x1="104" y1="100" x2="216" y2="100" stroke="#0F172A" stroke-width="2"/><circle cx="160" cy="100" r="5" fill="#0F172A"/><text x="160" y="34" text-anchor="middle" font-size="13" font-weight="bold" fill="#E11D48">Utara (U)</text><text x="160" y="179" text-anchor="middle" font-size="13" font-weight="bold" fill="#0369A1">Selatan (S)</text><text x="252" y="104" text-anchor="middle" font-size="13" font-weight="bold" fill="#0F172A">Timur (T)</text><text x="68" y="104" text-anchor="middle" font-size="13" font-weight="bold" fill="#0F172A">Barat (B)</text></svg>',
    source: "seeded",
  },
  {
    slug: "jenis-sudut-geometri",
    title: "Perbandingan Sudut Lancip, Siku-Siku, dan Tumpul",
    subject: "Matematika",
    grade: 4,
    tags: ["sudut", "lancip", "siku-siku", "tumpul", "geometri"],
    svg_code:
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#F3EEFF" stroke="#C4B5FD" stroke-width="2"/><line x1="28" y1="130" x2="96" y2="130" stroke="#0F172A" stroke-width="3"/><line x1="28" y1="130" x2="72" y2="74" stroke="#0284C7" stroke-width="3"/><text x="62" y="160" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">Lancip (&lt;90°)</text><line x1="126" y1="130" x2="192" y2="130" stroke="#0F172A" stroke-width="3"/><line x1="126" y1="130" x2="126" y2="66" stroke="#047857" stroke-width="3"/><rect x="126" y="114" width="16" height="16" fill="none" stroke="#047857" stroke-width="2"/><text x="158" y="160" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">Siku (90°)</text><line x1="246" y1="130" x2="298" y2="130" stroke="#0F172A" stroke-width="3"/><line x1="246" y1="130" x2="216" y2="76" stroke="#E11D48" stroke-width="3"/><text x="260" y="160" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">Tumpul (&gt;90°)</text></svg>',
    source: "seeded",
  },
  {
    slug: "tangga-satuan-panjang",
    title: "Tangga Konversi Satuan Panjang (km sampai mm)",
    subject: "Matematika",
    grade: 4,
    tags: ["satuan-panjang", "meter", "sentimeter", "konversi"],
    svg_code:
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="308" height="188" rx="14" fill="#E9FBF3" stroke="#6EE7B7" stroke-width="2"/><path d="M36 42 H76 V62 H112 V82 H148 V102 H184 V122 H220 V142 H256 V162 H292" fill="none" stroke="#047857" stroke-width="3"/><text x="56" y="36" text-anchor="middle" font-size="11" font-weight="bold" fill="#0F172A">km</text><text x="94" y="56" text-anchor="middle" font-size="11" font-weight="bold" fill="#0F172A">hm</text><text x="130" y="76" text-anchor="middle" font-size="11" font-weight="bold" fill="#0F172A">dam</text><text x="166" y="96" text-anchor="middle" font-size="11" font-weight="bold" fill="#0369A1">m</text><text x="202" y="116" text-anchor="middle" font-size="11" font-weight="bold" fill="#0F172A">dm</text><text x="238" y="136" text-anchor="middle" font-size="11" font-weight="bold" fill="#0F172A">cm</text><text x="274" y="156" text-anchor="middle" font-size="11" font-weight="bold" fill="#0F172A">mm</text><text x="94" y="152" text-anchor="middle" font-size="11" font-weight="bold" fill="#0369A1">Naik 1 = ÷ 10</text><text x="238" y="48" text-anchor="middle" font-size="11" font-weight="bold" fill="#B45309">Turun 1 = × 10</text></svg>',
    source: "seeded",
  },
];

export function normalizeSvgSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function readLocalSvgMap(): Record<string, SvgIllustrationRecord> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_SVG_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SvgIllustrationRecord>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalSvgMap(map: Record<string, SvgIllustrationRecord>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_SVG_KEY, JSON.stringify(map));
  } catch {
    // Abaikan jika kuota localStorage penuh
  }
}

function ensureSanitized(record: SvgIllustrationRecord): SvgIllustrationRecord | null {
  const cleanSvg = sanitizeInlineSvg(record.svg_code);
  if (!cleanSvg) return null;
  return {
    ...record,
    slug: normalizeSvgSlug(record.slug),
    svg_code: cleanSvg,
    tags: Array.isArray(record.tags) ? record.tags : [],
  };
}

/**
 * Mengambil ilustrasi SVG secara sinkron dari cache memori / localStorage / seed bawaan.
 */
export function getCachedSvgSync(slug: string): SvgIllustrationRecord | null {
  const cleanSlug = normalizeSvgSlug(slug);
  if (!cleanSlug) return null;

  const fromMem = memoryCache.get(cleanSlug);
  if (fromMem) return fromMem;

  const localMap = readLocalSvgMap();
  if (localMap[cleanSlug]) {
    const sanitized = ensureSanitized(localMap[cleanSlug]);
    if (sanitized) {
      memoryCache.set(cleanSlug, sanitized);
      return sanitized;
    }
  }

  const seeded = SEEDED_SVG_ILLUSTRATIONS.find((item) => item.slug === cleanSlug);
  if (seeded) {
    const sanitized = ensureSanitized(seeded);
    if (sanitized) {
      memoryCache.set(cleanSlug, sanitized);
      return sanitized;
    }
  }

  return null;
}

/**
 * Memuat satu ilustrasi SVG berdasarkan slug (illustration_id):
 * 1. Cache memori / localStorage (instan 0ms)
 * 2. Supabase tabel `svg_illustrations` (atau `/api/svg?slug=...`)
 * 3. Fallback seeded lokal
 */
export async function getSvgIllustrationBySlug(
  slug: string
): Promise<SvgIllustrationRecord | null> {
  const cleanSlug = normalizeSvgSlug(slug);
  if (!cleanSlug) return null;

  const cached = getCachedSvgSync(cleanSlug);
  if (cached && cached.source !== "seeded") {
    return cached;
  }

  // Coba ambil versi terbaru dari Supabase / API jika tersedia
  try {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("svg_illustrations")
        .select("slug, title, subject, grade, tags, svg_code, created_at")
        .eq("slug", cleanSlug)
        .maybeSingle();

      if (!error && data) {
        const sanitized = ensureSanitized({
          slug: String(data.slug),
          title: String(data.title),
          subject: String(data.subject),
          grade: typeof data.grade === "number" ? data.grade : null,
          tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
          svg_code: String(data.svg_code),
          created_at: data.created_at ? String(data.created_at) : undefined,
          source: "supabase",
        });
        if (sanitized) {
          memoryCache.set(cleanSlug, sanitized);
          const localMap = readLocalSvgMap();
          localMap[cleanSlug] = sanitized;
          writeLocalSvgMap(localMap);
          return sanitized;
        }
      }
    } else if (typeof window !== "undefined") {
      const res = await fetch(`/api/svg?slug=${encodeURIComponent(cleanSlug)}`);
      if (res.ok) {
        const payload = (await res.json()) as { item?: SvgIllustrationRecord | null };
        if (payload.item) {
          const sanitized = ensureSanitized(payload.item);
          if (sanitized) {
            memoryCache.set(cleanSlug, sanitized);
            const localMap = readLocalSvgMap();
            localMap[cleanSlug] = sanitized;
            writeLocalSvgMap(localMap);
            return sanitized;
          }
        }
      }
    }
  } catch {
    // Offline atau Supabase belum diisi -> lanjut fallback lokal
  }

  return cached;
}

/**
 * Memuat seluruh katalog Bank Ilustrasi SVG (gabungan Seeded + localStorage + Supabase).
 */
export async function listSvgIllustrations(): Promise<SvgIllustrationRecord[]> {
  const merged = new Map<string, SvgIllustrationRecord>();

  for (const item of SEEDED_SVG_ILLUSTRATIONS) {
    const sanitized = ensureSanitized(item);
    if (sanitized) merged.set(sanitized.slug, sanitized);
  }

  const localMap = readLocalSvgMap();
  for (const item of Object.values(localMap)) {
    const sanitized = ensureSanitized(item);
    if (sanitized) merged.set(sanitized.slug, sanitized);
  }

  try {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("svg_illustrations")
        .select("slug, title, subject, grade, tags, svg_code, created_at")
        .order("created_at", { ascending: false });

      if (!error && Array.isArray(data)) {
        const nextLocal = { ...localMap };
        for (const row of data) {
          const sanitized = ensureSanitized({
            slug: String(row.slug),
            title: String(row.title),
            subject: String(row.subject),
            grade: typeof row.grade === "number" ? row.grade : null,
            tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
            svg_code: String(row.svg_code),
            created_at: row.created_at ? String(row.created_at) : undefined,
            source: "supabase",
          });
          if (sanitized) {
            merged.set(sanitized.slug, sanitized);
            memoryCache.set(sanitized.slug, sanitized);
            nextLocal[sanitized.slug] = sanitized;
          }
        }
        writeLocalSvgMap(nextLocal);
      }
    } else if (typeof window !== "undefined") {
      const res = await fetch("/api/svg");
      if (res.ok) {
        const payload = (await res.json()) as { items?: SvgIllustrationRecord[] };
        if (Array.isArray(payload.items)) {
          for (const row of payload.items) {
            const sanitized = ensureSanitized(row);
            if (sanitized) {
              merged.set(sanitized.slug, sanitized);
              memoryCache.set(sanitized.slug, sanitized);
            }
          }
        }
      }
    }
  } catch {
    // Fallback aman ke data lokal & seeded
  }

  return Array.from(merged.values()).sort((a, b) => a.slug.localeCompare(b.slug));
}

/**
 * Menyimpan / memperbarui ilustrasi SVG ke cache lokal & Supabase (jika aktif).
 */
export async function saveSvgIllustration(
  input: Omit<SvgIllustrationRecord, "source">,
  teacherPin?: string
): Promise<{ ok: true; record: SvgIllustrationRecord; syncedToSupabase: boolean } | { ok: false; error: string }> {
  const cleanSlug = normalizeSvgSlug(input.slug);
  if (!cleanSlug || cleanSlug.length < 3) {
    return {
      ok: false,
      error: "Slug minimal 3 karakter (huruf kecil, angka, tanda hubung).",
    };
  }
  if (!input.title.trim()) {
    return { ok: false, error: "Judul ilustrasi wajib diisi." };
  }

  const sanitizedSvg = sanitizeInlineSvg(input.svg_code);
  if (!sanitizedSvg) {
    return {
      ok: false,
      error:
        "Kode SVG tidak valid atau melebihi batas aman 14 KB. Pastikan diawali <svg ...> dan diakhiri </svg>.",
    };
  }

  const record: SvgIllustrationRecord = {
    slug: cleanSlug,
    title: input.title.trim(),
    subject: input.subject.trim() || "Umum",
    grade: input.grade && input.grade >= 1 && input.grade <= 6 ? input.grade : null,
    tags: input.tags
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean),
    svg_code: sanitizedSvg,
    created_at: input.created_at ?? new Date().toISOString(),
    source: "local",
  };

  let syncedToSupabase = false;
  try {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { error } = await supabase.from("svg_illustrations").upsert(
        {
          slug: record.slug,
          title: record.title,
          subject: record.subject,
          grade: record.grade,
          tags: record.tags,
          svg_code: record.svg_code,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "slug" }
      );
      if (!error) {
        record.source = "supabase";
        syncedToSupabase = true;
      }
    } else if (typeof window !== "undefined") {
      const res = await fetch("/api/svg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...record, pin: teacherPin }),
      });
      if (res.ok) {
        const data = (await res.json()) as { syncedToSupabase?: boolean };
        if (data.syncedToSupabase) {
          record.source = "supabase";
          syncedToSupabase = true;
        }
      }
    }
  } catch {
    // Tetap tersimpan lokal
  }

  memoryCache.set(record.slug, record);
  const localMap = readLocalSvgMap();
  localMap[record.slug] = record;
  writeLocalSvgMap(localMap);

  return { ok: true, record, syncedToSupabase };
}
