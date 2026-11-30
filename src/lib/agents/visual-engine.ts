import { sanitizeInlineSvg } from "@/lib/svg-sanitizer";
import type { GeneratedQuestion, VisualIllustration, VisualSpec } from "@/types/agents";

const TWEMOJI_BASE = "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg";

interface IconEntry {
  code: string;
  label: string;
  aliases: string[];
}

/**
 * Pustaka ikon vektor terkurasi (Twemoji SVG, ~2-5 KB, lisensi CC-BY 4.0).
 * 100% ramah anak SD, langsung dikenali, dan tanpa panggilan LLM tambahan.
 */
const CURATED_ICONS: IconEntry[] = [
  // Buah & makanan
  { code: "1f34e", label: "Apel merah", aliases: ["apple", "apel"] },
  { code: "1f34c", label: "Pisang", aliases: ["banana", "pisang"] },
  { code: "1f34a", label: "Jeruk", aliases: ["orange", "jeruk"] },
  { code: "1f353", label: "Stroberi", aliases: ["strawberry", "stroberi"] },
  { code: "1f349", label: "Semangka", aliases: ["watermelon", "semangka"] },
  { code: "1f347", label: "Anggur", aliases: ["grapes", "grape", "anggur"] },
  { code: "1f370", label: "Potongan kue", aliases: ["cake", "kue", "roti tart"] },
  { code: "1f35e", label: "Roti", aliases: ["bread", "roti"] },
  { code: "1f35a", label: "Nasi", aliases: ["rice", "nasi"] },
  { code: "1f95b", label: "Segelas susu", aliases: ["milk", "susu"] },
  { code: "1f355", label: "Pizza", aliases: ["pizza", "martabak"] },
  // Hewan
  { code: "1f431", label: "Kucing", aliases: ["cat", "kucing"] },
  { code: "1f436", label: "Anjing", aliases: ["dog", "anjing"] },
  { code: "1f426", label: "Burung", aliases: ["bird", "burung"] },
  { code: "1f41f", label: "Ikan", aliases: ["fish", "ikan"] },
  { code: "1f98b", label: "Kupu-kupu", aliases: ["butterfly", "kupu"] },
  { code: "1f414", label: "Ayam", aliases: ["chicken", "ayam"] },
  { code: "1f42e", label: "Sapi", aliases: ["cow", "sapi"] },
  { code: "1f418", label: "Gajah", aliases: ["elephant", "gajah"] },
  { code: "1f430", label: "Kelinci", aliases: ["rabbit", "bunny", "kelinci"] },
  { code: "1f422", label: "Kura-kura", aliases: ["turtle", "kura"] },
  { code: "1f438", label: "Katak", aliases: ["frog", "katak", "kodok"] },
  { code: "1f41d", label: "Lebah", aliases: ["bee", "lebah"] },
  { code: "1f986", label: "Bebek", aliases: ["duck", "bebek", "itik"] },
  { code: "1f981", label: "Singa", aliases: ["lion", "singa"] },
  // Tumbuhan & alam
  { code: "1f33b", label: "Bunga matahari", aliases: ["sunflower", "bunga matahari"] },
  { code: "1f33a", label: "Bunga", aliases: ["flower", "bunga"] },
  { code: "1f333", label: "Pohon rindang", aliases: ["tree", "pohon"] },
  { code: "1f33f", label: "Daun hijau", aliases: ["leaf", "daun"] },
  { code: "1f331", label: "Tumbuhan muda", aliases: ["plant", "seedling", "tumbuhan", "tanaman", "kecambah"] },
  { code: "2600", label: "Matahari", aliases: ["sun", "matahari", "panas"] },
  { code: "2601", label: "Awan", aliases: ["cloud", "awan"] },
  { code: "1f327", label: "Hujan", aliases: ["rain", "hujan", "siklus air"] },
  { code: "1f308", label: "Pelangi", aliases: ["rainbow", "pelangi"] },
  { code: "1f4a7", label: "Tetes air", aliases: ["water", "air"] },
  { code: "26f0", label: "Gunung", aliases: ["mountain", "gunung"] },
  { code: "1f30f", label: "Bumi", aliases: ["earth", "globe", "bumi", "planet"] },
  // Benda sekolah & harian
  { code: "1f4da", label: "Buku", aliases: ["book", "books", "buku"] },
  { code: "270f", label: "Pensil", aliases: ["pencil", "pensil"] },
  { code: "1f4cf", label: "Penggaris", aliases: ["ruler", "penggaris"] },
  { code: "1f392", label: "Tas sekolah", aliases: ["bag", "backpack", "tas"] },
  { code: "26bd", label: "Bola", aliases: ["ball", "soccer", "bola", "kelereng"] },
  { code: "1f388", label: "Balon", aliases: ["balloon", "balon"] },
  { code: "2b50", label: "Bintang", aliases: ["star", "bintang"] },
  { code: "1f381", label: "Kotak kado", aliases: ["gift", "kado", "hadiah"] },
  { code: "1f3b5", label: "Nada musik", aliases: ["music", "musik", "lagu"] },
  { code: "1f4a1", label: "Lampu energi listrik", aliases: ["bulb", "lamp", "lampu", "energi", "listrik"] },
  // Tempat, transportasi & budaya
  { code: "1f3e0", label: "Rumah", aliases: ["house", "home", "rumah"] },
  { code: "1f3eb", label: "Sekolah", aliases: ["school", "sekolah", "kelas"] },
  { code: "1f697", label: "Mobil", aliases: ["car", "mobil"] },
  { code: "1f68c", label: "Bus", aliases: ["bus", "bis"] },
  { code: "1f6b2", label: "Sepeda", aliases: ["bicycle", "bike", "sepeda"] },
  { code: "1f682", label: "Kereta api", aliases: ["train", "kereta"] },
  { code: "2708", label: "Pesawat", aliases: ["airplane", "plane", "pesawat"] },
  { code: "1f6a2", label: "Kapal laut", aliases: ["ship", "boat", "kapal", "perahu"] },
  { code: "1f46a", label: "Keluarga", aliases: ["family", "keluarga", "orang tua", "kakak", "adik"] },
  { code: "1f1ee-1f1e9", label: "Bendera Indonesia", aliases: ["flag_id", "indonesia", "bendera", "pancasila"] },
  { code: "1f91d", label: "Kerja sama dan gotong royong", aliases: ["handshake", "gotong royong", "rukun", "kerja sama"] },
];

const BLOCKED_MEDIA_TERMS = [
  "nude",
  "naked",
  "nsfw",
  "porn",
  "sex",
  "blood",
  "gore",
  "corpse",
  "weapon",
  "gun",
  "rifle",
  "alcohol",
  "beer",
  "cigarette",
  "smoking",
  "war",
];

function matchCuratedIcon(query: string): IconEntry | null {
  const lower = query.toLowerCase().trim();
  if (!lower) return null;

  // Cek kecocokan persis dulu
  for (const entry of CURATED_ICONS) {
    if (entry.aliases.some((alias) => lower === alias)) {
      return entry;
    }
  }
  // Cek kecocokan substring kata kunci
  for (const entry of CURATED_ICONS) {
    if (entry.aliases.some((alias) => lower.includes(alias))) {
      return entry;
    }
  }
  return null;
}

// ============================================================================
// TRACK 1: GENERATOR GEOMETRI SVG DETERMINISTIK (0ms, 100% AKURAT)
// ============================================================================
function renderFractionCircleSvg(totalRaw: number, shadedRaw: number): string {
  const total = Math.min(Math.max(Math.round(totalRaw || 4), 2), 12);
  const shaded = Math.min(Math.max(Math.round(shadedRaw || 1), 0), total);
  const cx = 120;
  const cy = 80;
  const r = 56;

  const slices: string[] = [];
  for (let i = 0; i < total; i += 1) {
    const startAngle = (i * 2 * Math.PI) / total - Math.PI / 2;
    const endAngle = ((i + 1) * 2 * Math.PI) / total - Math.PI / 2;
    const x1 = (cx + r * Math.cos(startAngle)).toFixed(2);
    const y1 = (cy + r * Math.sin(startAngle)).toFixed(2);
    const x2 = (cx + r * Math.cos(endAngle)).toFixed(2);
    const y2 = (cy + r * Math.sin(endAngle)).toFixed(2);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    const fill = i < shaded ? "#0284C7" : "#FFFFFF";
    slices.push(
      `<path d="M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${fill}" stroke="#1E293B" stroke-width="2" />`
    );
  }

  return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="224" height="144" rx="14" fill="#EBF7FF" />
    ${slices.join("")}
    <circle cx="${cx}" cy="${cy}" r="3.5" fill="#1E293B" />
  </svg>`;
}

function renderFractionBarSvg(totalRaw: number, shadedRaw: number): string {
  const total = Math.min(Math.max(Math.round(totalRaw || 4), 2), 12);
  const shaded = Math.min(Math.max(Math.round(shadedRaw || 1), 0), total);
  const barX = 24;
  const barY = 52;
  const barW = 192;
  const barH = 56;
  const segW = barW / total;

  const rects: string[] = [];
  for (let i = 0; i < total; i += 1) {
    const x = (barX + i * segW).toFixed(2);
    const fill = i < shaded ? "#047857" : "#FFFFFF";
    rects.push(
      `<rect x="${x}" y="${barY}" width="${segW.toFixed(2)}" height="${barH}" fill="${fill}" stroke="#1E293B" stroke-width="2" />`
    );
  }

  return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="224" height="144" rx="14" fill="#E9FBF3" />
    ${rects.join("")}
  </svg>`;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderShapeSvg(spec: VisualSpec): string {
  const shape = spec.shapeType || "rectangle";
  const wLabel = escapeXml(spec.widthLabel || "");
  const hLabel = escapeXml(spec.heightLabel || "");

  if (shape === "square") {
    return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="224" height="144" rx="14" fill="#E9FBF3" />
      <rect x="76" y="42" width="88" height="88" rx="4" fill="#34D399" stroke="#1E293B" stroke-width="2.5" />
      ${wLabel ? `<text x="120" y="32" text-anchor="middle" font-size="14" font-weight="bold" fill="#0F172A">${wLabel}</text>` : ""}
    </svg>`;
  }

  if (shape === "triangle") {
    return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="224" height="144" rx="14" fill="#FFF7D6" />
      <polygon points="120,30 58,124 182,124" fill="#FBBF24" stroke="#1E293B" stroke-width="2.5" />
      ${wLabel ? `<text x="120" y="143" text-anchor="middle" font-size="13" font-weight="bold" fill="#0F172A">${wLabel}</text>` : ""}
      ${hLabel ? `<text x="196" y="84" text-anchor="middle" font-size="13" font-weight="bold" fill="#0F172A">${hLabel}</text>` : ""}
    </svg>`;
  }

  if (shape === "circle") {
    return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="224" height="144" rx="14" fill="#EBF7FF" />
      <circle cx="120" cy="80" r="52" fill="#38BDF8" stroke="#1E293B" stroke-width="2.5" />
      <line x1="120" y1="80" x2="172" y2="80" stroke="#1E293B" stroke-width="2" stroke-dasharray="4 3" />
      <circle cx="120" cy="80" r="3" fill="#1E293B" />
      ${wLabel ? `<text x="146" y="73" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">${wLabel}</text>` : ""}
    </svg>`;
  }

  // rectangle default
  return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="224" height="144" rx="14" fill="#E9FBF3" />
    <rect x="46" y="44" width="136" height="76" rx="4" fill="#34D399" stroke="#1E293B" stroke-width="2.5" />
    ${wLabel ? `<text x="114" y="34" text-anchor="middle" font-size="14" font-weight="bold" fill="#0F172A">${wLabel}</text>` : ""}
    ${hLabel ? `<text x="206" y="86" text-anchor="middle" font-size="13" font-weight="bold" fill="#0F172A">${hLabel}</text>` : ""}
  </svg>`;
}

function renderAnalogClockSvg(hourRaw: number, minuteRaw: number): string {
  const hour = ((Math.round(hourRaw || 3) % 12) + 12) % 12;
  const minute = Math.min(Math.max(Math.round(minuteRaw || 0), 0), 59);
  const cx = 120;
  const cy = 80;
  const r = 56;

  const minuteAngle = (minute * 6 - 90) * (Math.PI / 180);
  const hourAngle = ((hour * 30 + minute * 0.5) - 90) * (Math.PI / 180);

  const mx = (cx + 42 * Math.cos(minuteAngle)).toFixed(1);
  const my = (cy + 42 * Math.sin(minuteAngle)).toFixed(1);
  const hx = (cx + 28 * Math.cos(hourAngle)).toFixed(1);
  const hy = (cy + 28 * Math.sin(hourAngle)).toFixed(1);

  const ticks: string[] = [];
  for (let i = 0; i < 12; i += 1) {
    const a = (i * 30 - 90) * (Math.PI / 180);
    const x1 = (cx + 48 * Math.cos(a)).toFixed(1);
    const y1 = (cy + 48 * Math.sin(a)).toFixed(1);
    const x2 = (cx + 54 * Math.cos(a)).toFixed(1);
    const y2 = (cy + 54 * Math.sin(a)).toFixed(1);
    ticks.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#334155" stroke-width="2" />`);
  }

  return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="224" height="144" rx="14" fill="#EBF7FF" />
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="#1E293B" stroke-width="3" />
    ${ticks.join("")}
    <text x="120" y="42" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">12</text>
    <text x="162" y="84" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">3</text>
    <text x="120" y="124" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">6</text>
    <text x="78" y="84" text-anchor="middle" font-size="12" font-weight="bold" fill="#0F172A">9</text>
    <line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#0F172A" stroke-width="4.5" stroke-linecap="round" />
    <line x1="${cx}" y1="${cy}" x2="${mx}" y2="${my}" stroke="#0369A1" stroke-width="3" stroke-linecap="round" />
    <circle cx="${cx}" cy="${cy}" r="4.5" fill="#0F172A" />
  </svg>`;
}

// ============================================================================
// TRACK 3: WIKIMEDIA COMMONS SAFE EDU-PHOTO SEARCH (GRATIS, TANPA API KEY)
// ============================================================================
interface WikimediaPage {
  title?: string;
  imageinfo?: {
    thumburl?: string;
    url?: string;
    mime?: string;
    extmetadata?: {
      Artist?: { value?: string };
      LicenseShortName?: { value?: string };
    };
  }[];
}

function stripHtml(raw: string): string {
  return raw.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

async function searchWikimediaCommons(
  query: string
): Promise<{ imageUrl: string; attribution: string } | null> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    const url = new URL("https://commons.wikimedia.org/w/api.php");
    url.searchParams.set("action", "query");
    url.searchParams.set("generator", "search");
    url.searchParams.set("gsrnamespace", "6");
    url.searchParams.set("gsrlimit", "6");
    url.searchParams.set("gsrsearch", cleanQuery);
    url.searchParams.set("prop", "imageinfo");
    url.searchParams.set("iiprop", "url|mime|extmetadata");
    url.searchParams.set("iiurlwidth", "440");
    url.searchParams.set("format", "json");

    const res = await fetch(url.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent": "CerdasSD-EdTech/1.0 (Educational Quiz App for Elementary Students)",
      },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      query?: { pages?: Record<string, WikimediaPage> };
    };
    const pages = Object.values(data.query?.pages ?? {});

    for (const page of pages) {
      const titleLower = (page.title || "").toLowerCase();
      if (BLOCKED_MEDIA_TERMS.some((term) => titleLower.includes(term))) {
        continue;
      }
      const info = page.imageinfo?.[0];
      if (!info) continue;

      const mime = info.mime || "";
      if (
        mime !== "image/jpeg" &&
        mime !== "image/png" &&
        mime !== "image/svg+xml"
      ) {
        continue;
      }

      const imageUrl = info.thumburl || info.url;
      if (!imageUrl || !imageUrl.startsWith("https://")) continue;

      const license = stripHtml(info.extmetadata?.LicenseShortName?.value || "CC");
      return {
        imageUrl,
        attribution: `Sumber: Wikimedia Commons (${license})`,
      };
    }

    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// ============================================================================
// AGENT 5 HYBRID RESOLVER UTAMA
// ============================================================================
export async function resolveHybridVisual(
  question: GeneratedQuestion
): Promise<VisualIllustration | null> {
  if (!question.needsVisual) return null;

  const spec = question.visualSpec;
  const fallbackText = [
    spec?.iconKey,
    spec?.searchQuery,
    question.visualPrompt,
    question.prompt,
  ]
    .filter(Boolean)
    .join(" ");

  const defaultCaption =
    spec?.caption?.trim() || "Amati gambar berikut untuk membantu menjawab soal.";

  // 1. Track Geometri Deterministik (0ms, tanpa LLM)
  if (spec?.kind === "fraction_circle") {
    const svg = sanitizeInlineSvg(
      renderFractionCircleSvg(spec.totalParts ?? 4, spec.shadedParts ?? 1)
    );
    if (!svg) return null;
    return {
      questionId: question.id,
      sourceType: "geometry_svg",
      svgCode: svg,
      altText: "Diagram lingkaran pecahan dengan sebagian daerah diwarnai",
      caption: defaultCaption,
    };
  }

  if (spec?.kind === "fraction_bar") {
    const svg = sanitizeInlineSvg(
      renderFractionBarSvg(spec.totalParts ?? 4, spec.shadedParts ?? 1)
    );
    if (!svg) return null;
    return {
      questionId: question.id,
      sourceType: "geometry_svg",
      svgCode: svg,
      altText: "Diagram batang pecahan dengan beberapa bagian diwarnai",
      caption: defaultCaption,
    };
  }

  if (spec?.kind === "shape") {
    const svg = sanitizeInlineSvg(renderShapeSvg(spec));
    if (!svg) return null;
    return {
      questionId: question.id,
      sourceType: "geometry_svg",
      svgCode: svg,
      altText: `Gambar bangun datar ${spec.shapeType || "persegi panjang"}`,
      caption: defaultCaption,
    };
  }

  if (spec?.kind === "analog_clock") {
    const svg = sanitizeInlineSvg(
      renderAnalogClockSvg(spec.hour ?? 3, spec.minute ?? 0)
    );
    if (!svg) return null;
    return {
      questionId: question.id,
      sourceType: "geometry_svg",
      svgCode: svg,
      altText: "Gambar jam analog dengan jarum jam dan jarum menit",
      caption: defaultCaption,
    };
  }

  // 2. Track Ilustrasi Objek / Hitung Benda Terkurasi (Twemoji SVG, 0ms)
  if (spec?.kind === "counting_grid") {
    const icon = matchCuratedIcon(spec.iconKey || fallbackText) || CURATED_ICONS[0];
    const count = Math.min(Math.max(Math.round(spec.count ?? 4), 1), 12);
    return {
      questionId: question.id,
      sourceType: "twemoji_grid",
      imageUrl: `${TWEMOJI_BASE}/${icon.code}.svg`,
      gridCount: count,
      altText: `Gambar ${icon.label} berjajar untuk dihitung`,
      caption: spec.caption?.trim() || `Hitung jumlah gambar ${icon.label.toLowerCase()} di atas!`,
    };
  }

  if (spec?.kind === "icon_illustration") {
    const icon = matchCuratedIcon(spec.iconKey || fallbackText);
    if (icon) {
      return {
        questionId: question.id,
        sourceType: "twemoji_icon",
        imageUrl: `${TWEMOJI_BASE}/${icon.code}.svg`,
        altText: `Ilustrasi ${icon.label}`,
        caption: defaultCaption,
      };
    }
  }

  // 3. Track Foto Edukatif Nyata (Wikimedia Commons API, gratis & tersaring aman)
  if (spec?.kind === "wikimedia_photo" || question.visualPrompt) {
    const searchTerm = spec?.searchQuery?.trim() || question.visualPrompt?.trim() || "";
    if (searchTerm) {
      const photo = await searchWikimediaCommons(searchTerm);
      if (photo) {
        return {
          questionId: question.id,
          sourceType: "wikimedia_photo",
          imageUrl: photo.imageUrl,
          altText: question.visualPrompt || `Foto ilustrasi ${searchTerm}`,
          caption: defaultCaption,
          attribution: photo.attribution,
        };
      }
    }
  }

  // 4. Fallback cerdas ke pustaka ikon terkurasi agar tidak pernah menampilkan gambar abstrak
  const fallbackIcon = matchCuratedIcon(fallbackText);
  if (fallbackIcon) {
    return {
      questionId: question.id,
      sourceType: "twemoji_icon",
      imageUrl: `${TWEMOJI_BASE}/${fallbackIcon.code}.svg`,
      altText: `Ilustrasi ${fallbackIcon.label}`,
      caption: defaultCaption,
    };
  }

  return null;
}
