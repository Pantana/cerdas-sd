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
