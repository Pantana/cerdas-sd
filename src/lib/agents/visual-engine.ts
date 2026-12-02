import { hasGeminiApiKey, runStructuredAgent } from "@/lib/gemini";
import { getSubjectMeta } from "@/lib/curriculum-catalog";
import { AGENT_5_ILLUSTRATOR_PROMPT } from "@/lib/agents/prompts";
import { visualIllustratorSchema } from "@/lib/agents/schemas";
import { sanitizeInlineSvg } from "@/lib/svg-sanitizer";
import type {
  GeneratedQuestion,
  GradeLevel,
  SchoolTrack,
  SubjectName,
  VisualIllustration,
  VisualSpec,
} from "@/types/agents";

const TWEMOJI_BASE = "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg";

interface IconEntry {
  code: string;
  label: string;
  aliases: string[];
}

const CURATED_ICONS: IconEntry[] = [
  // Buah & makanan
  { code: "1f34e", label: "Apel merah", aliases: ["apple", "apples", "apel"] },
  { code: "1f34c", label: "Pisang", aliases: ["banana", "bananas", "pisang"] },
  { code: "1f34a", label: "Jeruk", aliases: ["orange", "oranges", "jeruk"] },
  { code: "1f353", label: "Stroberi", aliases: ["strawberry", "strawberries", "stroberi"] },
  { code: "1f349", label: "Semangka", aliases: ["watermelon", "semangka"] },
  { code: "1f347", label: "Anggur", aliases: ["grapes", "grape", "anggur"] },
  { code: "1f370", label: "Potongan kue", aliases: ["cake", "kue", "roti tart"] },
  { code: "1f35e", label: "Roti", aliases: ["bread", "roti"] },
  { code: "1f35a", label: "Nasi", aliases: ["rice", "nasi"] },
  { code: "1f95b", label: "Segelas susu", aliases: ["milk", "susu"] },
  { code: "1f355", label: "Pizza", aliases: ["pizza", "martabak"] },
  { code: "1f36c", label: "Permen", aliases: ["candy", "candies", "permen"] },
  { code: "1f95a", label: "Telur", aliases: ["egg", "eggs", "telur"] },
  // Hewan
  { code: "1f431", label: "Kucing", aliases: ["cat", "cats", "kucing"] },
  { code: "1f436", label: "Anjing", aliases: ["dog", "dogs", "anjing"] },
  { code: "1f426", label: "Burung", aliases: ["bird", "birds", "burung"] },
  { code: "1f41f", label: "Ikan", aliases: ["fish", "ikan"] },
  { code: "1f98b", label: "Kupu-kupu", aliases: ["butterfly", "butterflies", "kupu-kupu", "kupu"] },
  { code: "1f414", label: "Ayam", aliases: ["chicken", "ayam"] },
  { code: "1f42e", label: "Sapi", aliases: ["cow", "sapi"] },
  { code: "1f418", label: "Gajah", aliases: ["elephant", "gajah"] },
  { code: "1f430", label: "Kelinci", aliases: ["rabbit", "bunny", "kelinci"] },
  { code: "1f422", label: "Kura-kura", aliases: ["turtle", "kura-kura", "kura"] },
  { code: "1f438", label: "Katak", aliases: ["frog", "katak", "kodok"] },
  { code: "1f41d", label: "Lebah", aliases: ["bee", "lebah"] },
  { code: "1f986", label: "Bebek", aliases: ["duck", "bebek", "itik"] },
  { code: "1f981", label: "Singa", aliases: ["lion", "singa"] },
  // Tumbuhan & alam
  { code: "1f33b", label: "Bunga matahari", aliases: ["sunflower", "bunga matahari"] },
  { code: "1f33a", label: "Bunga", aliases: ["flower", "flowers", "bunga"] },
  { code: "1f333", label: "Pohon rindang", aliases: ["tree", "trees", "pohon"] },
  { code: "1f33f", label: "Daun hijau", aliases: ["leaf", "leaves", "daun"] },
  { code: "1f331", label: "Tumbuhan muda", aliases: ["plant", "seedling", "tumbuhan", "tanaman", "kecambah"] },
  { code: "2600", label: "Matahari", aliases: ["sun", "matahari"] },
  { code: "2601", label: "Awan", aliases: ["cloud", "clouds", "awan"] },
  { code: "1f327", label: "Hujan", aliases: ["rain", "hujan"] },
  { code: "1f308", label: "Pelangi", aliases: ["rainbow", "pelangi"] },
  { code: "1f4a7", label: "Tetes air", aliases: ["water", "water_drop", "tetes air"] },
  { code: "26f0", label: "Gunung", aliases: ["mountain", "gunung"] },
  { code: "1f30f", label: "Bumi", aliases: ["earth", "globe", "bumi"] },
  // Benda sekolah & harian
  { code: "1f4da", label: "Buku", aliases: ["book", "books", "buku"] },
  { code: "270f", label: "Pensil", aliases: ["pencil", "pencils", "pensil"] },
  { code: "1f4cf", label: "Penggaris", aliases: ["ruler", "penggaris"] },
  { code: "1f392", label: "Tas sekolah", aliases: ["bag", "backpack", "tas"] },
  { code: "26bd", label: "Bola", aliases: ["ball", "balls", "soccer", "bola"] },
  { code: "1f388", label: "Balon", aliases: ["balloon", "balloons", "balon"] },
  { code: "2b50", label: "Bintang", aliases: ["star", "stars", "bintang"] },
  { code: "1f381", label: "Kotak kado", aliases: ["gift", "kado", "hadiah"] },
  { code: "1f3b5", label: "Nada musik", aliases: ["music", "musik", "lagu"] },
  { code: "1f4a1", label: "Bohlam lampu", aliases: ["bulb", "lamp", "lampu", "bohlam"] },
  // Tempat & transportasi
  { code: "1f3e0", label: "Rumah", aliases: ["house", "home", "rumah"] },
  { code: "1f3eb", label: "Sekolah", aliases: ["school", "sekolah"] },
  { code: "1f697", label: "Mobil", aliases: ["car", "cars", "mobil"] },
  { code: "1f68c", label: "Bus", aliases: ["bus", "bis"] },
  { code: "1f6b2", label: "Sepeda", aliases: ["bicycle", "bike", "sepeda"] },
  { code: "1f682", label: "Kereta api", aliases: ["train", "kereta"] },
  { code: "2708", label: "Pesawat", aliases: ["airplane", "plane", "pesawat"] },
  { code: "1f6a2", label: "Kapal laut", aliases: ["ship", "boat", "kapal", "perahu"] },
  { code: "1f46a", label: "Keluarga", aliases: ["family", "keluarga", "usrah"] },
  { code: "1f1ee-1f1e9", label: "Bendera Indonesia", aliases: ["flag_id", "bendera indonesia"] },
  { code: "1f91d", label: "Kerja sama", aliases: ["handshake", "gotong royong", "kerja sama"] },
  // PJOK, Kesenian, dan Benda Bahasa Arab / MI
  { code: "1f3c0", label: "Bola basket", aliases: ["basketball", "bola basket", "basket"] },
  { code: "1f3d0", label: "Bola voli", aliases: ["volleyball", "bola voli", "voli"] },
  { code: "1f3f8", label: "Bulu tangkis", aliases: ["badminton", "bulu tangkis", "raket"] },
  { code: "1f3c3", label: "Berlari", aliases: ["running", "run", "lari", "berlari", "olahraga"] },
  { code: "1f3a8", label: "Palet warna", aliases: ["palette", "paint", "palet", "melukis", "warna"] },
  { code: "1f58c", label: "Kuas lukis", aliases: ["brush", "paintbrush", "kuas"] },
  { code: "1f3b8", label: "Gitar", aliases: ["guitar", "gitar"] },
  { code: "1f941", label: "Gendang / drum", aliases: ["drum", "gendang", "kendang"] },
  { code: "1f3b9", label: "Pianika / piano", aliases: ["piano", "keyboard", "pianika"] },
  { code: "1f3ad", label: "Topeng teater", aliases: ["theater", "theatre", "teater", "drama", "topeng"] },
  { code: "1f54c", label: "Masjid", aliases: ["mosque", "masjid", "masjidun"] },
  { code: "1fa91", label: "Kursi", aliases: ["chair", "kursi", "kursiyyun"] },
  { code: "1f58a", label: "Pena", aliases: ["pen", "pulpen", "qalam", "qalamun"] },
  { code: "1f552", label: "Jam", aliases: ["clock", "jam", "saah"] },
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

const NON_PHOTO_JUNK_TERMS = [
  "djvu",
  ".pdf",
  "scan",
  "book_page",
  "signature",
  "autograph",
  "logo",
  "wikisource",
  "screenshot",
  "banner",
  "coat_of_arms",
];

const WIKI_STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "photo",
  "image",
  "picture",
  "real",
  "diagram",
  "illustration",
  "indonesia",
  "indonesian",
]);

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function matchCuratedIconExact(iconKey?: string): IconEntry | null {
  const lower = iconKey?.toLowerCase().trim() ?? "";
  if (!lower) return null;

  for (const entry of CURATED_ICONS) {
    if (entry.aliases.some((alias) => lower === alias)) {
      return entry;
    }
  }
  // Hanya cocokkan kata utuh untuk key multi-kata seperti "red apple" atau "buah apel"
  const words = lower.split(/[\s_-]+/).filter(Boolean);
  for (const entry of CURATED_ICONS) {
    if (entry.aliases.some((alias) => words.includes(alias))) {
      return entry;
    }
  }
  return null;
}

// ============================================================================
// TRACK 1: GENERATOR DIAGRAM & GEOMETRI SVG DETERMINISTIK (0ms, 100% AKURAT)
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
  const r = 62;

  const minuteAngle = (minute * 6 - 90) * (Math.PI / 180);
  const hourAngle = (hour * 30 + minute * 0.5 - 90) * (Math.PI / 180);

  const mx = (cx + 42 * Math.cos(minuteAngle)).toFixed(1);
  const my = (cy + 42 * Math.sin(minuteAngle)).toFixed(1);
  const hx = (cx + 28 * Math.cos(hourAngle)).toFixed(1);
  const hy = (cy + 28 * Math.sin(hourAngle)).toFixed(1);

  const numbers: string[] = [];
  for (let i = 1; i <= 12; i += 1) {
    const a = (i * 30 - 90) * (Math.PI / 180);
    const nx = (cx + 49 * Math.cos(a)).toFixed(1);
    const ny = (cy + 49 * Math.sin(a) + 4).toFixed(1);
    numbers.push(
      `<text x="${nx}" y="${ny}" text-anchor="middle" font-size="10.5" font-weight="bold" font-family="sans-serif" fill="#0F172A">${i}</text>`
    );
  }

  return `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="224" height="144" rx="14" fill="#EBF7FF" />
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="#1E293B" stroke-width="3" />
    ${numbers.join("")}
    <line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#0F172A" stroke-width="4.5" stroke-linecap="round" />
    <line x1="${cx}" y1="${cy}" x2="${mx}" y2="${my}" stroke="#0369A1" stroke-width="3" stroke-linecap="round" />
    <circle cx="${cx}" cy="${cy}" r="4.5" fill="#0F172A" />
  </svg>`;
}

// ============================================================================
// TRACK 1B: DIAGRAM RANGKAIAN LISTRIK SERI, PARALEL & CAMPURAN (0ms)
// ============================================================================
function drawCircuitBattery(x: number, cy: number): string {
  return `<g>
    <rect x="${x - 16}" y="${cy - 24}" width="32" height="48" rx="6" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" />
    <rect x="${x - 8}" y="${cy - 29}" width="16" height="5" rx="2" fill="#1E293B" />
    <rect x="${x - 13}" y="${cy - 20}" width="26" height="18" rx="3" fill="#0284C7" />
    <rect x="${x - 13}" y="${cy - 2}" width="26" height="22" rx="3" fill="#F59E0B" />
    <text x="${x}" y="${cy - 7}" text-anchor="middle" font-size="13" font-weight="bold" font-family="sans-serif" fill="#FFFFFF">+</text>
    <text x="${x}" y="${cy + 14}" text-anchor="middle" font-size="14" font-weight="bold" font-family="sans-serif" fill="#0F172A">-</text>
    <text x="${x}" y="${cy + 39}" text-anchor="middle" font-size="10.5" font-weight="bold" font-family="sans-serif" fill="#0F172A">Baterai</text>
  </g>`;
}

function drawCircuitBulb(
  cx: number,
  cy: number,
  label: string,
  state: "lit" | "off" | "neutral"
): string {
  const fill = state === "lit" ? "#FDE047" : state === "off" ? "#E2E8F0" : "#FFFFFF";
  const rays =
    state === "lit"
      ? `<line x1="${cx}" y1="${cy - 24}" x2="${cx}" y2="${cy - 19}" stroke="#D97706" stroke-width="2.2" stroke-linecap="round" />
         <line x1="${cx - 17}" y1="${cy - 16}" x2="${cx - 13}" y2="${cy - 12}" stroke="#D97706" stroke-width="2.2" stroke-linecap="round" />
         <line x1="${cx + 17}" y1="${cy - 16}" x2="${cx + 13}" y2="${cy - 12}" stroke="#D97706" stroke-width="2.2" stroke-linecap="round" />`
      : "";

  return `<g>
    ${rays}
    <circle cx="${cx}" cy="${cy}" r="14" fill="${fill}" stroke="#1E293B" stroke-width="2.2" />
    <path d="M${cx - 5} ${cy + 5} L${cx - 3} ${cy - 3} L${cx} ${cy + 1} L${cx + 3} ${cy - 3} L${cx + 5} ${cy + 5}" fill="none" stroke="#92400E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
    <rect x="${cx - 6}" y="${cy + 12}" width="12" height="7" rx="2" fill="#64748B" stroke="#1E293B" stroke-width="1.5" />
    <text x="${cx}" y="${cy + 31}" text-anchor="middle" font-size="11.5" font-weight="bold" font-family="sans-serif" fill="#0F172A">${label}</text>
  </g>`;
}

function drawCircuitSwitch(
  x1: number,
  y: number,
  x2: number,
  label: string,
  isOpen: boolean,
  labelOffsetY = -12
): string {
  const midX = (x1 + x2) / 2;
  const lever = isOpen
    ? `<line x1="${x1}" y1="${y}" x2="${x2 - 4}" y2="${y - 14}" stroke="#DC2626" stroke-width="3" stroke-linecap="round" />`
    : `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#0F172A" stroke-width="3" stroke-linecap="round" />`;
  const statusText = isOpen ? `${label} (buka)` : label;
  const textColor = isOpen ? "#B91C1C" : "#0F172A";

  return `<g>
    <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#F8FAFC" stroke-width="5" />
    ${lever}
    <circle cx="${x1}" cy="${y}" r="3.5" fill="#1E293B" />
    <circle cx="${x2}" cy="${y}" r="3.5" fill="#1E293B" />
    <text x="${midX}" y="${y + labelOffsetY}" text-anchor="middle" font-size="10.5" font-weight="bold" font-family="sans-serif" fill="${textColor}">${statusText}</text>
  </g>`;
}

export function renderElectricCircuitSvg(spec: VisualSpec): string {
  const circuitType = spec.circuitType || "series";
  const bulbCount = spec.bulbCount === 3 ? 3 : 2;
  const switchState = spec.switchState || "all_closed";
  const showPower = spec.showPowerState === true;

  const bulbState = (isPowered: boolean): "lit" | "off" | "neutral" => {
    if (!showPower) return "neutral";
    return isPowered ? "lit" : "off";
  };

  if (circuitType === "parallel") {
    const mainOpen = switchState === "main_open";
    const s1Open = switchState === "s1_open";
    const s2Open = switchState === "s2_open";
    const yTop = bulbCount === 3 ? 38 : 48;
    const yMid = 94;
    const yBot = bulbCount === 3 ? 148 : 118;
    const yReturn = 176;

    const l1Powered = !mainOpen && !s1Open;
    const l2Powered = !mainOpen && !s2Open;
    const l3Powered = !mainOpen;

    return `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="6" width="308" height="188" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2" />
      <!-- Jalur positif dari kutub + baterai ke rel cabang kiri (x=98) tanpa korsleting -->
      <path d="M48 74 L48 ${yTop} L98 ${yTop} L98 ${yBot}" fill="none" stroke="#1E293B" stroke-width="3" stroke-linejoin="round" />
      <!-- Cabang paralel independen (masing-masing melewati saklar + lampu menuju rel kanan x=268) -->
      <line x1="98" y1="${yTop}" x2="268" y2="${yTop}" stroke="#1E293B" stroke-width="3" />
      ${bulbCount === 3 ? `<line x1="98" y1="${yMid}" x2="268" y2="${yMid}" stroke="#1E293B" stroke-width="3" />` : ""}
      <line x1="98" y1="${yBot}" x2="268" y2="${yBot}" stroke="#1E293B" stroke-width="3" />
      <!-- Jalur balik negatif dari rel kanan (x=268) ke bawah lalu kembali ke kutub - baterai -->
      <path d="M268 ${yTop} L268 ${yReturn} L48 ${yReturn} L48 122" fill="none" stroke="#1E293B" stroke-width="3" stroke-linejoin="round" />
      <!-- Titik simpul percabangan -->
      <circle cx="98" cy="${yTop}" r="3.5" fill="#1E293B" />
      <circle cx="98" cy="${yBot}" r="3.5" fill="#1E293B" />
      <circle cx="268" cy="${yTop}" r="3.5" fill="#1E293B" />
      <circle cx="268" cy="${yBot}" r="3.5" fill="#1E293B" />
      ${bulbCount === 3 ? `<circle cx="98" cy="${yMid}" r="3.5" fill="#1E293B" /><circle cx="268" cy="${yMid}" r="3.5" fill="#1E293B" />` : ""}
      ${drawCircuitBattery(48, 98)}
      ${drawCircuitSwitch(122, yTop, 154, "S1", s1Open, -14)}
      ${drawCircuitBulb(214, yTop, "L1", bulbState(l1Powered))}
      ${bulbCount === 3 ? drawCircuitBulb(214, yMid, "L3", bulbState(l3Powered)) : ""}
      ${drawCircuitSwitch(122, yBot, 154, "S2", s2Open, -14)}
      ${drawCircuitBulb(214, yBot, "L2", bulbState(l2Powered))}
      ${mainOpen ? drawCircuitSwitch(138, yReturn, 178, "S", true, -14) : ""}
    </svg>`;
  }

  if (circuitType === "mixed") {
    const mainOpen = switchState === "main_open";
    const s1Open = switchState === "s1_open";
    const s2Open = switchState === "s2_open";
    const l2Powered = !mainOpen && !s1Open;
    const l3Powered = !mainOpen && !s2Open;
    const l1Powered = l2Powered || l3Powered;

    return `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="6" width="308" height="188" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2" />
      <!-- Jalur seri utama (Baterai + -> L1 -> simpul x=142) -->
      <path d="M44 74 L44 48 L142 48 L142 118" fill="none" stroke="#1E293B" stroke-width="3" stroke-linejoin="round" />
      <!-- Dua cabang paralel (L2 di atas, L3 di bawah) -->
      <line x1="142" y1="48" x2="276" y2="48" stroke="#1E293B" stroke-width="3" />
      <line x1="142" y1="118" x2="276" y2="118" stroke="#1E293B" stroke-width="3" />
      <!-- Jalur balik negatif menuju kutub - baterai -->
      <path d="M276 48 L276 174 L44 174 L44 122" fill="none" stroke="#1E293B" stroke-width="3" stroke-linejoin="round" />
      <circle cx="142" cy="48" r="3.5" fill="#1E293B" />
      <circle cx="142" cy="118" r="3.5" fill="#1E293B" />
      <circle cx="276" cy="48" r="3.5" fill="#1E293B" />
      <circle cx="276" cy="118" r="3.5" fill="#1E293B" />
      ${drawCircuitBattery(44, 98)}
      ${drawCircuitBulb(92, 48, "L1", bulbState(l1Powered))}
      ${drawCircuitSwitch(162, 48, 192, "S1", s1Open, -14)}
      ${drawCircuitBulb(236, 48, "L2", bulbState(l2Powered))}
      ${drawCircuitSwitch(162, 118, 192, "S2", s2Open, -14)}
      ${drawCircuitBulb(236, 118, "L3", bulbState(l3Powered))}
      ${mainOpen ? drawCircuitSwitch(138, 174, 178, "S", true, -14) : ""}
    </svg>`;
  }

  // Default: Rangkaian Seri (1 lintasan tunggal)
  const isOpen = switchState === "s1_open" || switchState === "main_open";
  const lit = !isOpen;
  const bulbs =
    bulbCount === 3
      ? `${drawCircuitBulb(124, 54, "L1", bulbState(lit))}
         ${drawCircuitBulb(190, 54, "L2", bulbState(lit))}
         ${drawCircuitBulb(254, 54, "L3", bulbState(lit))}`
      : `${drawCircuitBulb(146, 54, "L1", bulbState(lit))}
         ${drawCircuitBulb(232, 54, "L2", bulbState(lit))}`;

  return `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="6" width="308" height="188" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2" />
    <rect x="54" y="54" width="232" height="96" rx="10" fill="none" stroke="#1E293B" stroke-width="3" />
    ${drawCircuitBattery(54, 100)}
    ${bulbs}
    ${drawCircuitSwitch(164, 150, 206, "S1", isOpen, 18)}
  </svg>`;
}

// ============================================================================
// TRACK 1B-2: DIAGRAM BAGIAN TUMBUHAN DETERMINISTIK (0ms, TANPA BENTROK A/B/C/D)
// Urutan nomor tetap: 1 = Bunga, 2 = Daun, 3 = Batang, 4 = Akar.
// Atau panah tunggal bertanda '?' ke satu bagian spesifik (highlightPart).
// ============================================================================
export function renderPlantPartsSvg(spec: VisualSpec): string {
  const mode = spec.highlightPart || "all";

  const drawCallout = (
    targetX: number,
    targetY: number,
    badgeX: number,
    badgeY: number,
    label: string,
    accent = "#0369A1"
  ) => `<g>
    <line x1="${badgeX}" y1="${badgeY}" x2="${targetX}" y2="${targetY}" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" />
    <circle cx="${targetX}" cy="${targetY}" r="3.5" fill="${accent}" stroke="#FFFFFF" stroke-width="1.2" />
    <circle cx="${badgeX}" cy="${badgeY}" r="13" fill="${accent}" stroke="#FFFFFF" stroke-width="2" />
    <text x="${badgeX}" y="${badgeY + 4.5}" text-anchor="middle" font-size="13" font-weight="bold" font-family="sans-serif" fill="#FFFFFF">${label}</text>
  </g>`;

  let callouts = "";
  if (mode === "bunga") {
    callouts = drawCallout(170, 44, 246, 44, "?", "#BE123C");
  } else if (mode === "daun") {
    callouts = drawCallout(110, 96, 56, 78, "?", "#BE123C");
  } else if (mode === "batang") {
    callouts = drawCallout(156, 118, 246, 118, "?", "#BE123C");
  } else if (mode === "akar") {
    callouts = drawCallout(166, 166, 246, 166, "?", "#BE123C");
  } else {
    callouts = [
      drawCallout(170, 44, 248, 42, "1", "#0369A1"),
      drawCallout(110, 96, 56, 78, "2", "#047857"),
      drawCallout(156, 118, 248, 114, "3", "#B45309"),
      drawCallout(166, 166, 248, 166, "4", "#334155"),
    ].join("");
  }

  return `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="6" width="308" height="188" rx="14" fill="#EBF7FF" stroke="#CBD5E1" stroke-width="2" />
    <!-- Lapisan tanah -->
    <path d="M8 140 Q160 132 312 140 L312 182 Q312 192 300 192 L20 192 Q8 192 8 182 Z" fill="#FDE68A" />
    <path d="M8 140 Q160 132 312 140" fill="none" stroke="#92400E" stroke-width="2.5" />
    <!-- Akar bercabang -->
    <g stroke="#78350F" stroke-width="3" stroke-linecap="round" fill="none">
      <path d="M150 138 Q148 162 150 184" />
      <path d="M150 148 Q134 158 118 174" />
      <path d="M150 154 Q168 162 184 176" />
      <path d="M142 162 Q132 172 128 184" stroke-width="2.2" />
      <path d="M158 162 Q166 172 172 184" stroke-width="2.2" />
    </g>
    <!-- Batang tegak -->
    <rect x="145" y="62" width="10" height="78" rx="4" fill="#16A34A" stroke="#14532D" stroke-width="2" />
    <!-- Daun kiri & kanan -->
    <path d="M145 102 Q112 76 96 98 Q116 120 145 108 Z" fill="#22C55E" stroke="#14532D" stroke-width="2" />
    <line x1="143" y1="104" x2="106" y2="98" stroke="#14532D" stroke-width="1.6" />
    <path d="M155 96 Q188 70 204 92 Q184 114 155 102 Z" fill="#22C55E" stroke="#14532D" stroke-width="2" />
    <line x1="157" y1="98" x2="194" y2="92" stroke="#14532D" stroke-width="1.6" />
    <!-- Bunga di puncak -->
    <g>
      <circle cx="150" cy="30" r="10.5" fill="#FB7185" stroke="#9F1239" stroke-width="1.8" />
      <circle cx="164" cy="40" r="10.5" fill="#FB7185" stroke="#9F1239" stroke-width="1.8" />
      <circle cx="159" cy="56" r="10.5" fill="#FB7185" stroke="#9F1239" stroke-width="1.8" />
      <circle cx="141" cy="56" r="10.5" fill="#FB7185" stroke="#9F1239" stroke-width="1.8" />
      <circle cx="136" cy="40" r="10.5" fill="#FB7185" stroke="#9F1239" stroke-width="1.8" />
      <circle cx="150" cy="45" r="9.5" fill="#FACC15" stroke="#92400E" stroke-width="1.8" />
    </g>
    ${callouts}
  </svg>`;
}

// ============================================================================
// TRACK 1C: PUSTAKA IKON VEKTOR INLINE SVG (0ms, TANPA CDN EKSTERNAL)
// Digunakan untuk visual_arithmetic dan counting_grid agar gambar tidak pernah
// hilang/gagal muat di jaringan HP dan 100% langsung dikenali anak SD.
// ============================================================================
interface VectorItemInfo {
  key: string;
  label: string;
  aliases: string[];
}

const INLINE_VECTOR_ITEMS: VectorItemInfo[] = [
  { key: "apple", label: "apel", aliases: ["apple", "apples", "apel"] },
  { key: "flower", label: "bunga", aliases: ["flower", "flowers", "bunga", "mawar", "melati", "tulip", "rose", "daisy"] },
  { key: "sunflower", label: "bunga matahari", aliases: ["sunflower", "bunga matahari"] },
  { key: "ball", label: "bola", aliases: ["ball", "balls", "soccer", "bola", "kelereng"] },
  { key: "star", label: "bintang", aliases: ["star", "stars", "bintang"] },
  { key: "pencil", label: "pensil", aliases: ["pencil", "pencils", "pensil"] },
  { key: "book", label: "buku", aliases: ["book", "books", "buku"] },
  { key: "fish", label: "ikan", aliases: ["fish", "ikan"] },
  { key: "banana", label: "pisang", aliases: ["banana", "bananas", "pisang"] },
  { key: "orange", label: "jeruk", aliases: ["orange", "oranges", "jeruk"] },
  { key: "balloon", label: "balon", aliases: ["balloon", "balloons", "balon"] },
  { key: "tree", label: "pohon", aliases: ["tree", "trees", "pohon"] },
  { key: "leaf", label: "daun", aliases: ["leaf", "leaves", "daun"] },
  { key: "butterfly", label: "kupu-kupu", aliases: ["butterfly", "butterflies", "kupu-kupu", "kupu"] },
  { key: "cat", label: "kucing", aliases: ["cat", "cats", "kucing"] },
  { key: "house", label: "rumah", aliases: ["house", "home", "rumah"] },
  { key: "car", label: "mobil", aliases: ["car", "cars", "mobil"] },
  { key: "cake", label: "kue", aliases: ["cake", "cupcake", "kue"] },
  { key: "candy", label: "permen", aliases: ["candy", "candies", "permen"] },
  { key: "heart", label: "hati", aliases: ["heart", "hearts", "hati"] },
  { key: "sun", label: "matahari", aliases: ["sun", "matahari"] },
];

function resolveInlineVectorItem(iconKey?: string): VectorItemInfo | null {
  const lower = iconKey?.toLowerCase().trim() ?? "";
  if (!lower) return null;
  for (const item of INLINE_VECTOR_ITEMS) {
    if (item.aliases.some((alias) => lower === alias || lower.includes(alias))) {
      return item;
    }
  }
  return null;
}

function drawMiniVectorObject(iconKey: string, cx: number, cy: number): string {
  const resolved = resolveInlineVectorItem(iconKey)?.key ?? "apple";

  if (resolved === "sunflower") {
    return `<g>
      <circle cx="${cx}" cy="${cy - 8}" r="4.5" fill="#FACC15" stroke="#92400E" stroke-width="1" />
      <circle cx="${cx + 7}" cy="${cy - 4}" r="4.5" fill="#FACC15" stroke="#92400E" stroke-width="1" />
      <circle cx="${cx + 7}" cy="${cy + 4}" r="4.5" fill="#FACC15" stroke="#92400E" stroke-width="1" />
      <circle cx="${cx}" cy="${cy + 8}" r="4.5" fill="#FACC15" stroke="#92400E" stroke-width="1" />
      <circle cx="${cx - 7}" cy="${cy + 4}" r="4.5" fill="#FACC15" stroke="#92400E" stroke-width="1" />
      <circle cx="${cx - 7}" cy="${cy - 4}" r="4.5" fill="#FACC15" stroke="#92400E" stroke-width="1" />
      <circle cx="${cx}" cy="${cy}" r="5.5" fill="#78350F" stroke="#451A03" stroke-width="1.2" />
    </g>`;
  }
  if (resolved === "flower") {
    return `<g>
      <line x1="${cx}" y1="${cy + 4}" x2="${cx}" y2="${cy + 14}" stroke="#15803D" stroke-width="2.2" stroke-linecap="round" />
      <ellipse cx="${cx + 4}" cy="${cy + 11}" rx="3.8" ry="2" transform="rotate(-25 ${cx + 4} ${cy + 11})" fill="#22C55E" />
      <circle cx="${cx}" cy="${cy - 7}" r="4.8" fill="#FB7185" stroke="#9F1239" stroke-width="1.1" />
      <circle cx="${cx + 6.5}" cy="${cy - 2}" r="4.8" fill="#FB7185" stroke="#9F1239" stroke-width="1.1" />
      <circle cx="${cx + 4}" cy="${cy + 5.5}" r="4.8" fill="#FB7185" stroke="#9F1239" stroke-width="1.1" />
      <circle cx="${cx - 4}" cy="${cy + 5.5}" r="4.8" fill="#FB7185" stroke="#9F1239" stroke-width="1.1" />
      <circle cx="${cx - 6.5}" cy="${cy - 2}" r="4.8" fill="#FB7185" stroke="#9F1239" stroke-width="1.1" />
      <circle cx="${cx}" cy="${cy}" r="4.4" fill="#FBBF24" stroke="#92400E" stroke-width="1.2" />
    </g>`;
  }
  if (resolved === "star") {
    return `<polygon points="${cx},${cy - 11.5} ${cx + 3.4},${cy - 3.6} ${cx + 11.5},${cy - 3.2} ${cx + 5.2},${cy + 2.3} ${cx + 7.1},${cy + 10.5} ${cx},${cy + 5.8} ${cx - 7.1},${cy + 10.5} ${cx - 5.2},${cy + 2.3} ${cx - 11.5},${cy - 3.2} ${cx - 3.4},${cy - 3.6}" fill="#FBBF24" stroke="#92400E" stroke-width="1.6" />`;
  }
  if (resolved === "ball") {
    return `<g>
      <circle cx="${cx}" cy="${cy}" r="11" fill="#38BDF8" stroke="#0F172A" stroke-width="1.8" />
      <path d="M${cx - 8.5} ${cy - 4} Q${cx} ${cy + 2} ${cx + 8.5} ${cy - 4}" fill="none" stroke="#FFFFFF" stroke-width="2.2" />
      <path d="M${cx - 8.5} ${cy + 4} Q${cx} ${cy - 2} ${cx + 8.5} ${cy + 4}" fill="none" stroke="#FFFFFF" stroke-width="2.2" />
    </g>`;
  }
  if (resolved === "pencil") {
    return `<g transform="rotate(-35 ${cx} ${cy})">
      <rect x="${cx - 10}" y="${cy - 3.8}" width="15" height="7.6" rx="1" fill="#FBBF24" stroke="#1E293B" stroke-width="1.4" />
      <polygon points="${cx + 5},${cy - 3.8} ${cx + 12.5},${cy} ${cx + 5},${cy + 3.8}" fill="#FDE68A" stroke="#1E293B" stroke-width="1.4" />
      <rect x="${cx - 13}" y="${cy - 3.8}" width="3.5" height="7.6" fill="#FB7185" stroke="#1E293B" stroke-width="1.2" />
    </g>`;
  }
  if (resolved === "book") {
    return `<g>
      <rect x="${cx - 10}" y="${cy - 9}" width="20" height="18" rx="2.5" fill="#0284C7" stroke="#0F172A" stroke-width="1.6" />
      <rect x="${cx - 7}" y="${cy - 6}" width="14" height="12" rx="1" fill="#E0F2FE" />
      <line x1="${cx - 4}" y1="${cy - 2}" x2="${cx + 4}" y2="${cy - 2}" stroke="#0369A1" stroke-width="1.5" />
      <line x1="${cx - 4}" y1="${cy + 2}" x2="${cx + 3}" y2="${cy + 2}" stroke="#0369A1" stroke-width="1.5" />
    </g>`;
  }
  if (resolved === "fish") {
    return `<g>
      <ellipse cx="${cx - 1.5}" cy="${cy}" rx="9.5" ry="6.5" fill="#38BDF8" stroke="#0F172A" stroke-width="1.6" />
      <polygon points="${cx + 6.5},${cy} ${cx + 13},${cy - 5.5} ${cx + 13},${cy + 5.5}" fill="#0284C7" stroke="#0F172A" stroke-width="1.4" />
      <circle cx="${cx - 5.5}" cy="${cy - 1.5}" r="1.6" fill="#0F172A" />
    </g>`;
  }
  if (resolved === "banana") {
    return `<path d="M${cx - 10} ${cy + 6} Q${cx + 1} ${cy + 9} ${cx + 10} ${cy - 7} Q${cx + 1} ${cy - 1} ${cx - 10} ${cy + 2} Z" fill="#FDE047" stroke="#92400E" stroke-width="1.6" />`;
  }
  if (resolved === "orange") {
    return `<g>
      <circle cx="${cx}" cy="${cy + 1.5}" r="10" fill="#FB923C" stroke="#9A3412" stroke-width="1.6" />
      <ellipse cx="${cx + 3.5}" cy="${cy - 9}" rx="4.2" ry="2.2" transform="rotate(-18 ${cx + 3.5} ${cy - 9})" fill="#22C55E" stroke="#14532D" stroke-width="1.1" />
    </g>`;
  }
  if (resolved === "balloon") {
    return `<g>
      <ellipse cx="${cx}" cy="${cy - 3}" rx="8.5" ry="10" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.5" />
      <path d="M${cx} ${cy + 7} Q${cx + 3} ${cy + 11} ${cx - 1} ${cy + 15}" fill="none" stroke="#334155" stroke-width="1.6" />
    </g>`;
  }
  if (resolved === "tree") {
    return `<g>
      <rect x="${cx - 3}" y="${cy + 3}" width="6" height="10" rx="1" fill="#92400E" stroke="#451A03" stroke-width="1.3" />
      <circle cx="${cx}" cy="${cy - 4}" r="9" fill="#22C55E" stroke="#14532D" stroke-width="1.6" />
    </g>`;
  }
  if (resolved === "leaf") {
    return `<g>
      <path d="M${cx - 9} ${cy + 7} Q${cx - 8} ${cy - 9} ${cx + 9} ${cy - 8} Q${cx + 8} ${cy + 8} ${cx - 9} ${cy + 7} Z" fill="#22C55E" stroke="#14532D" stroke-width="1.6" />
      <line x1="${cx - 7}" y1="${cy + 5}" x2="${cx + 6}" y2="${cy - 5}" stroke="#14532D" stroke-width="1.4" />
    </g>`;
  }
  if (resolved === "butterfly") {
    return `<g>
      <ellipse cx="${cx - 6}" cy="${cy - 3}" rx="5.5" ry="4.5" fill="#A78BFA" stroke="#4C1D95" stroke-width="1.3" />
      <ellipse cx="${cx + 6}" cy="${cy - 3}" rx="5.5" ry="4.5" fill="#A78BFA" stroke="#4C1D95" stroke-width="1.3" />
      <ellipse cx="${cx - 5}" cy="${cy + 4.5}" rx="4.2" ry="3.5" fill="#F472B6" stroke="#831843" stroke-width="1.2" />
      <ellipse cx="${cx + 5}" cy="${cy + 4.5}" rx="4.2" ry="3.5" fill="#F472B6" stroke="#831843" stroke-width="1.2" />
      <rect x="${cx - 1.5}" y="${cy - 6}" width="3" height="13" rx="1.5" fill="#1E293B" />
    </g>`;
  }
  if (resolved === "cat") {
    return `<g>
      <polygon points="${cx - 8},${cy - 4} ${cx - 5},${cy - 12} ${cx - 1},${cy - 6}" fill="#FDBA74" stroke="#7C2D12" stroke-width="1.4" />
      <polygon points="${cx + 8},${cy - 4} ${cx + 5},${cy - 12} ${cx + 1},${cy - 6}" fill="#FDBA74" stroke="#7C2D12" stroke-width="1.4" />
      <circle cx="${cx}" cy="${cy + 1}" r="8.5" fill="#FDBA74" stroke="#7C2D12" stroke-width="1.5" />
      <circle cx="${cx - 3}" cy="${cy}" r="1.4" fill="#0F172A" />
      <circle cx="${cx + 3}" cy="${cy}" r="1.4" fill="#0F172A" />
      <polygon points="${cx},${cy + 2} ${cx - 1.8},${cy + 4} ${cx + 1.8},${cy + 4}" fill="#FB7185" />
    </g>`;
  }
  if (resolved === "house") {
    return `<g>
      <polygon points="${cx},${cy - 11} ${cx - 11},${cy - 1} ${cx + 11},${cy - 1}" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.5" />
      <rect x="${cx - 8.5}" y="${cy - 1}" width="17" height="12" fill="#FEF3C7" stroke="#78350F" stroke-width="1.5" />
      <rect x="${cx - 2.5}" y="${cy + 4}" width="5" height="7" fill="#92400E" />
    </g>`;
  }
  if (resolved === "car") {
    return `<g>
      <rect x="${cx - 11}" y="${cy - 1}" width="22" height="8" rx="3" fill="#0284C7" stroke="#0F172A" stroke-width="1.5" />
      <path d="M${cx - 6} ${cy - 1} L${cx - 4} ${cy - 7} L${cx + 4} ${cy - 7} L${cx + 7} ${cy - 1} Z" fill="#7DD3FC" stroke="#0F172A" stroke-width="1.4" />
      <circle cx="${cx - 6}" cy="${cy + 7.5}" r="3.2" fill="#1E293B" />
      <circle cx="${cx + 6}" cy="${cy + 7.5}" r="3.2" fill="#1E293B" />
    </g>`;
  }
  if (resolved === "cake") {
    return `<g>
      <path d="M${cx - 8} ${cy + 1} L${cx - 6} ${cy + 10} L${cx + 6} ${cy + 10} L${cx + 8} ${cy + 1} Z" fill="#F59E0B" stroke="#78350F" stroke-width="1.4" />
      <path d="M${cx - 9} ${cy + 1} Q${cx} ${cy - 10} ${cx + 9} ${cy + 1} Z" fill="#FBCFE8" stroke="#9D174D" stroke-width="1.4" />
      <circle cx="${cx}" cy="${cy - 7}" r="2.5" fill="#EF4444" />
    </g>`;
  }
  if (resolved === "candy") {
    return `<g>
      <polygon points="${cx - 12},${cy - 4} ${cx - 7},${cy} ${cx - 12},${cy + 4}" fill="#F472B6" stroke="#831843" stroke-width="1.2" />
      <polygon points="${cx + 12},${cy - 4} ${cx + 7},${cy} ${cx + 12},${cy + 4}" fill="#F472B6" stroke="#831843" stroke-width="1.2" />
      <ellipse cx="${cx}" cy="${cy}" rx="7.5" ry="5.5" fill="#FB7185" stroke="#831843" stroke-width="1.4" />
    </g>`;
  }
  if (resolved === "heart") {
    return `<path d="M${cx} ${cy + 10} C${cx - 12} ${cy + 2} ${cx - 12} ${cy - 8} ${cx - 5} ${cy - 8} C${cx - 2} ${cy - 8} ${cx} ${cy - 5} ${cx} ${cy - 4} C${cx} ${cy - 5} ${cx + 2} ${cy - 8} ${cx + 5} ${cy - 8} C${cx + 12} ${cy - 8} ${cx + 12} ${cy + 2} ${cx} ${cy + 10} Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.5" />`;
  }
  if (resolved === "sun") {
    return `<g>
      <circle cx="${cx}" cy="${cy}" r="7.5" fill="#FACC15" stroke="#B45309" stroke-width="1.6" />
      <line x1="${cx}" y1="${cy - 12}" x2="${cx}" y2="${cy - 9.5}" stroke="#D97706" stroke-width="2" stroke-linecap="round" />
      <line x1="${cx}" y1="${cy + 9.5}" x2="${cx}" y2="${cy + 12}" stroke="#D97706" stroke-width="2" stroke-linecap="round" />
      <line x1="${cx - 12}" y1="${cy}" x2="${cx - 9.5}" y2="${cy}" stroke="#D97706" stroke-width="2" stroke-linecap="round" />
      <line x1="${cx + 9.5}" y1="${cy}" x2="${cx + 12}" y2="${cy}" stroke="#D97706" stroke-width="2" stroke-linecap="round" />
    </g>`;
  }

  // Default: apel merah dengan daun hijau
  return `<g>
    <circle cx="${cx}" cy="${cy + 2}" r="9.5" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.6" />
    <line x1="${cx}" y1="${cy - 7}" x2="${cx}" y2="${cy - 11.5}" stroke="#78350F" stroke-width="2" stroke-linecap="round" />
    <ellipse cx="${cx + 4.5}" cy="${cy - 9}" rx="4" ry="2.2" transform="rotate(-20 ${cx + 4.5} ${cy - 9})" fill="#22C55E" stroke="#14532D" stroke-width="1.1" />
  </g>`;
}

export function renderCountingGridSvg(iconKey: string, countRaw: number): string {
  const count = Math.min(Math.max(Math.round(countRaw), 1), 12);
  const rows = count <= 5 ? 1 : count <= 10 ? 2 : 3;
  const perRow = Math.ceil(count / rows);
  const items: string[] = [];

  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const rowCount = row === rows - 1 ? count - row * perRow : perRow;
    const spacingX = rowCount >= 6 ? 42 : rowCount === 5 ? 48 : 54;
    const startX = 160 - ((rowCount - 1) * spacingX) / 2;
    const spacingY = rows === 3 ? 46 : 56;
    const startY = 92 - ((rows - 1) * spacingY) / 2;
    items.push(drawMiniVectorObject(iconKey, startX + col * spacingX, startY + row * spacingY));
  }

  return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="6" width="308" height="168" rx="14" fill="#FFF7D6" stroke="#F59E0B" stroke-width="2" />
    <rect x="18" y="20" width="284" height="140" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" />
    ${items.join("")}
  </svg>`;
}

export function renderVisualArithmeticSvg(spec: VisualSpec): string {
  const operator = spec.operator === "-" ? "-" : "+";
  const iconKey = spec.iconKey || "apple";
  const leftCount = Math.min(Math.max(Math.round(spec.leftCount ?? 3), 1), 10);
  const rightCount = Math.min(Math.max(Math.round(spec.rightCount ?? 2), 1), operator === "-" ? leftCount : 10);

  if (operator === "-") {
    const cols = Math.min(leftCount, 5);
    const rows = Math.ceil(leftCount / 5);
    const items: string[] = [];
    for (let i = 0; i < leftCount; i += 1) {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const rowCount = row === rows - 1 ? leftCount - row * 5 : 5;
      const startX = 160 - ((rowCount - 1) * 44) / 2;
      const cx = startX + col * 44;
      const cy = rows === 1 ? 92 : 66 + row * 52;
      const isCrossed = i >= leftCount - rightCount;
      items.push(drawMiniVectorObject(iconKey, cx, cy));
      if (isCrossed) {
        items.push(
          `<line x1="${cx - 12}" y1="${cy - 12}" x2="${cx + 12}" y2="${cy + 12}" stroke="#DC2626" stroke-width="3.2" stroke-linecap="round" />`,
          `<line x1="${cx + 12}" y1="${cy - 12}" x2="${cx - 12}" y2="${cy + 12}" stroke="#DC2626" stroke-width="3.2" stroke-linecap="round" />`
        );
      }
    }

    return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="6" width="308" height="168" rx="14" fill="#FFF7D6" stroke="#F59E0B" stroke-width="2" />
      <rect x="22" y="24" width="276" height="${cols > 0 ? 132 : 120}" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" />
      ${items.join("")}
    </svg>`;
  }

  const renderBoxItems = (count: number, boxX: number, boxW: number): string => {
    const rows = count > 4 ? (count > 8 ? 3 : 2) : count > 2 ? 2 : 1;
    const perRow = Math.ceil(count / rows);
    const out: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const itemsInRow = row === rows - 1 ? count - row * perRow : perRow;
      const spacingX = itemsInRow >= 4 ? 26 : 32;
      const startX = boxX + boxW / 2 - ((itemsInRow - 1) * spacingX) / 2;
      const spacingY = rows === 3 ? 34 : 44;
      const startY = 92 - ((rows - 1) * spacingY) / 2;
      out.push(drawMiniVectorObject(iconKey, startX + col * spacingX, startY + row * spacingY));
    }
    return out.join("");
  };

  return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="6" width="308" height="168" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2" />
    <rect x="18" y="26" width="118" height="128" rx="12" fill="#EBF7FF" stroke="#7DD3FC" stroke-width="2" />
    <rect x="184" y="26" width="118" height="128" rx="12" fill="#E9FBF3" stroke="#6EE7B7" stroke-width="2" />
    ${renderBoxItems(leftCount, 18, 118)}
    <text x="160" y="102" text-anchor="middle" font-size="32" font-weight="bold" font-family="sans-serif" fill="#0F172A">+</text>
    ${renderBoxItems(rightCount, 184, 118)}
  </svg>`;
}

// ============================================================================
// TRACK 1D: DIAGRAM BATANG SEDERHANA (0ms)
// ============================================================================
const BAR_COLORS = ["#0284C7", "#059669", "#D97706", "#7C3AED", "#E11D48"];

function renderBarChartSvg(spec: VisualSpec): string | null {
  const items = (spec.chartItems ?? [])
    .filter((item) => item?.label?.trim() && Number.isFinite(item.value) && item.value >= 0)
    .slice(0, 5);
  if (items.length < 2) return null;

  const maxVal = Math.max(...items.map((item) => item.value), 1);
  const chartLeft = 36;
  const chartRight = 296;
  const chartTop = 44;
  const chartBottom = 156;
  const chartH = chartBottom - chartTop;
  const slotW = (chartRight - chartLeft) / items.length;
  const barW = Math.min(38, slotW * 0.56);

  const bars = items.map((item, idx) => {
    const h = Math.max(8, (item.value / maxVal) * (chartH - 14));
    const x = chartLeft + idx * slotW + (slotW - barW) / 2;
    const y = chartBottom - h;
    const color = BAR_COLORS[idx % BAR_COLORS.length];
    const cleanLabel = escapeXml(item.label.trim().slice(0, 10));

    return `<g>
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="${color}" stroke="#1E293B" stroke-width="1.5" />
      <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="bold" font-family="sans-serif" fill="#0F172A">${item.value}</text>
      <text x="${(x + barW / 2).toFixed(1)}" y="${chartBottom + 16}" text-anchor="middle" font-size="10.5" font-weight="bold" font-family="sans-serif" fill="#0F172A">${cleanLabel}</text>
    </g>`;
  });

  const title = spec.chartTitle?.trim()
    ? `<text x="160" y="25" text-anchor="middle" font-size="12.5" font-weight="bold" font-family="sans-serif" fill="#0F172A">${escapeXml(spec.chartTitle.trim().slice(0, 38))}</text>`
    : "";

  return `<svg viewBox="0 0 320 192" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="6" width="308" height="180" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2" />
    ${title}
    <line x1="${chartLeft}" y1="${chartTop}" x2="${chartLeft}" y2="${chartBottom}" stroke="#334155" stroke-width="2" />
    <line x1="${chartLeft}" y1="${chartBottom}" x2="${chartRight}" y2="${chartBottom}" stroke="#334155" stroke-width="2" />
    ${bars.join("")}
  </svg>`;
}

// ============================================================================
// TRACK 2: WIKIMEDIA COMMONS SAFE EDU-PHOTO SEARCH (FILTER RELEVANSI KETAT)
// ============================================================================
interface WikimediaPage {
  title?: string;
  imageinfo?: {
    thumburl?: string;
    url?: string;
    mime?: string;
    extmetadata?: {
      ImageDescription?: { value?: string };
      Artist?: { value?: string };
      LicenseShortName?: { value?: string };
    };
  }[];
}

function stripHtml(raw: string): string {
  return raw.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

async function searchWikimediaCommonsStrict(
  query: string
): Promise<{ imageUrl: string; attribution: string } | null> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return null;

  const queryTokens = cleanQuery
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !WIKI_STOP_WORDS.has(token));

  if (queryTokens.length === 0) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4200);

  try {
    const url = new URL("https://commons.wikimedia.org/w/api.php");
    url.searchParams.set("action", "query");
    url.searchParams.set("generator", "search");
    url.searchParams.set("gsrnamespace", "6");
    url.searchParams.set("gsrlimit", "8");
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

    let best: { score: number; imageUrl: string; attribution: string } | null = null;

    for (const page of pages) {
      const titleLower = (page.title || "").toLowerCase();
      if (
        BLOCKED_MEDIA_TERMS.some((term) => titleLower.includes(term)) ||
        NON_PHOTO_JUNK_TERMS.some((term) => titleLower.includes(term))
      ) {
        continue;
      }

      const info = page.imageinfo?.[0];
      if (!info) continue;

      const mime = info.mime || "";
      if (mime !== "image/jpeg" && mime !== "image/png") {
        continue;
      }

      const imageUrl = info.thumburl || info.url;
      if (!imageUrl || !imageUrl.startsWith("https://")) continue;

      const descLower = stripHtml(info.extmetadata?.ImageDescription?.value || "").toLowerCase();
      const haystack = `${titleLower} ${descLower}`;

      let matchedTokens = 0;
      for (const token of queryTokens) {
        if (titleLower.includes(token)) {
          matchedTokens += 2;
        } else if (haystack.includes(token)) {
          matchedTokens += 1;
        }
      }

      const minRequiredScore = queryTokens.length === 1 ? 2 : Math.max(2, queryTokens.length);
      if (matchedTokens < minRequiredScore) {
        continue;
      }

      const license = stripHtml(info.extmetadata?.LicenseShortName?.value || "CC");
      if (!best || matchedTokens > best.score) {
        best = {
          score: matchedTokens,
          imageUrl,
          attribution: `Sumber: Wikimedia Commons (${license})`,
        };
      }
    }

    return best ? { imageUrl: best.imageUrl, attribution: best.attribution } : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// ============================================================================
// TRACK 3: AGENT 5 CUSTOM SVG ILLUSTRATOR (GEMINI LLM, KONTEKSTUAL & RAMAH SD)
// ============================================================================
function hasVisibleSvgArtwork(svg: string): boolean {
  const shapes = svg.match(/<(circle|ellipse|path|polygon|polyline|line)\b/gi)?.length ?? 0;
  const rects = svg.match(/<rect\b/gi)?.length ?? 0;
  return shapes >= 2 || rects >= 3 || (shapes >= 1 && rects >= 2);
}

interface CustomSvgAgentOutput {
  questionId: string;
  svgCode: string;
  altText: string;
  caption: string;
}

async function generateCustomSvgWithAgent5(params: {
  grade?: GradeLevel;
  subject?: SubjectName;
  question: GeneratedQuestion;
}): Promise<VisualIllustration | null> {
  if (!hasGeminiApiKey()) return null;

  const { grade, subject, question } = params;
  const spec = question.visualSpec;

  const agent5Input = JSON.stringify({
    questionId: question.id,
    grade: grade ?? 4,
    subject: subject ?? "IPAS",
    questionPrompt: question.prompt,
    storyContext: question.storyContext ?? null,
    visualPrompt: question.visualPrompt ?? spec?.searchQuery ?? null,
    suggestedCaption: spec?.caption ?? null,
    options: question.options ?? null,
    secretCorrectAnswerDoNotLeakInImage: question.correctAnswer,
  });

  try {
    const raw = await runStructuredAgent<CustomSvgAgentOutput>({
      systemInstruction: AGENT_5_ILLUSTRATOR_PROMPT,
      userPrompt: `Buat ilustrasi edukatif SVG yang sangat jelas, rapi, mudah dikenali anak SD, dan 100% sesuai konteks soal berikut TANPA membocorkan kunci jawaban:\n${agent5Input}`,
      responseSchema: visualIllustratorSchema,
      temperature: 0.35,
      timeoutMs: 18_000,
    });

    const cleanSvg = sanitizeInlineSvg(raw.svgCode);
    if (!cleanSvg || !hasVisibleSvgArtwork(cleanSvg)) {
      return null;
    }

    return {
      questionId: question.id,
      sourceType: "custom_svg",
      svgCode: cleanSvg,
      altText: raw.altText?.trim() || question.visualPrompt || "Ilustrasi edukatif soal",
      caption:
        raw.caption?.trim() ||
        spec?.caption?.trim() ||
        "Amati ilustrasi berikut untuk membantu menjawab soal.",
    };
  } catch {
    return null;
  }
}

function inferCircuitSpecFromText(question: GeneratedQuestion): VisualSpec | null {
  const text = `${question.visualPrompt || ""} ${question.prompt}`.toLowerCase();
  if (!text.includes("rangkaian")) return null;
  const isParallel = text.includes("paralel");
  const isMixed = text.includes("campuran");
  const isSeries = text.includes("seri");
  if (!isParallel && !isMixed && !isSeries) return null;

  const circuitType: "series" | "parallel" | "mixed" = isMixed
    ? "mixed"
    : isParallel && !isSeries
      ? "parallel"
      : isParallel && text.includes("cabang")
        ? "parallel"
        : "series";

  const switchState: VisualSpec["switchState"] = text.includes("s2 dibuka") || text.includes("s2 terbuka")
    ? "s2_open"
    : text.includes("s1 dibuka") || text.includes("s1 terbuka") || text.includes("saklar dibuka") || text.includes("diputus")
      ? "s1_open"
      : "all_closed";

  const asksPrediction =
    text.includes("apa yang terjadi") ||
    text.includes("lampu mana") ||
    text.includes("tetap menyala") ||
    text.includes("ikut padam");

  return {
    kind: "electric_circuit",
    circuitType,
    bulbCount: text.includes("l3") || text.includes("3 lampu") || text.includes("tiga lampu") ? 3 : 2,
    switchState,
    showPowerState: !asksPrediction,
    caption: question.visualSpec?.caption || "Amati diagram rangkaian listrik berikut.",
  };
}

// ============================================================================
// AGENT 5 HYBRID RESOLVER UTAMA
// ============================================================================
const SENSITIVE_RELIGIOUS_VISUAL_REGEX =
  /\b(allah|tuhan|nabi|rasul|malaikat|yesus|jesus|buddha|siddhartha|dewa|bunda maria|kongzi|wajah suci|sosok suci|figur suci)\b/i;

export interface VisualResolveContext {
  schoolTrack?: SchoolTrack;
  grade?: GradeLevel;
  subject?: SubjectName;
  allowCustomSvgFallback?: boolean;
}

export async function resolveHybridVisual(
  question: GeneratedQuestion,
  context: VisualResolveContext = {}
): Promise<VisualIllustration | null> {
  if (!question.needsVisual) return null;

  const subjectMeta = context.subject ? getSubjectMeta(context.subject) : undefined;
  const isStrictReligious = Boolean(subjectMeta?.strictVisualSensitivity);
  const visualCombinedText = `${question.visualPrompt ?? ""} ${question.visualSpec?.caption ?? ""} ${question.visualSpec?.searchQuery ?? ""}`;

  // Guardrail sensitivitas agama SD & MI: cegah penggambaran figur suci atau foto keagamaan acak
  if (isStrictReligious) {
    if (SENSITIVE_RELIGIOUS_VISUAL_REGEX.test(visualCombinedText)) {
      return null;
    }
    if (question.visualSpec?.kind === "wikimedia_photo") {
      return null;
    }
  }

  const spec = question.visualSpec;
  const defaultCaption =
    spec?.caption?.trim() || "Amati gambar berikut untuk membantu menjawab soal.";

  // 1. Track Geometri & Diagram Sains Deterministik (0ms, 100% akurat)
  if (spec?.kind === "electric_circuit") {
    const svg = sanitizeInlineSvg(renderElectricCircuitSvg(spec));
    if (svg) {
      return {
        questionId: question.id,
        sourceType: "geometry_svg",
        svgCode: svg,
        altText: `Diagram rangkaian listrik ${spec.circuitType || "seri"} dengan baterai, saklar, dan lampu`,
        caption: defaultCaption,
      };
    }
  }

  // Guard otomatis: jika soal jelas membahas rangkaian listrik seri/paralel namun kind bukan electric_circuit
  if (spec?.kind !== "electric_circuit") {
    const inferredCircuit = inferCircuitSpecFromText(question);
    if (inferredCircuit) {
      const svg = sanitizeInlineSvg(renderElectricCircuitSvg(inferredCircuit));
      if (svg) {
        return {
          questionId: question.id,
          sourceType: "geometry_svg",
          svgCode: svg,
          altText: `Diagram rangkaian listrik ${inferredCircuit.circuitType || "seri"}`,
          caption: inferredCircuit.caption || defaultCaption,
        };
      }
    }
  }

  if (spec?.kind === "plant_parts") {
    const svg = sanitizeInlineSvg(renderPlantPartsSvg(spec));
    if (svg) {
      return {
        questionId: question.id,
        sourceType: "geometry_svg",
        svgCode: svg,
        altText:
          spec.highlightPart && spec.highlightPart !== "all"
            ? "Diagram bagian tumbuhan dengan satu panah bertanda tanya"
            : "Diagram bagian tumbuhan bernomor 1, 2, 3, dan 4",
        caption: defaultCaption,
      };
    }
  }

  if (spec?.kind === "visual_arithmetic") {
    const svg = sanitizeInlineSvg(renderVisualArithmeticSvg(spec));
    if (svg) {
      return {
        questionId: question.id,
        sourceType: "geometry_svg",
        svgCode: svg,
        altText: "Gambar benda untuk membantu berhitung penjumlahan atau pengurangan",
        caption: defaultCaption,
      };
    }
  }

  if (spec?.kind === "bar_chart") {
    const rawChart = renderBarChartSvg(spec);
    const svg = rawChart ? sanitizeInlineSvg(rawChart) : null;
    if (svg) {
      return {
        questionId: question.id,
        sourceType: "geometry_svg",
        svgCode: svg,
        altText: spec.chartTitle ? `Diagram batang ${spec.chartTitle}` : "Diagram batang data",
        caption: defaultCaption,
      };
    }
  }

  if (spec?.kind === "fraction_circle") {
    const svg = sanitizeInlineSvg(
      renderFractionCircleSvg(spec.totalParts ?? 4, spec.shadedParts ?? 1)
    );
    if (svg) {
      return {
        questionId: question.id,
        sourceType: "geometry_svg",
        svgCode: svg,
        altText: "Diagram lingkaran pecahan dengan sebagian daerah diwarnai",
        caption: defaultCaption,
      };
    }
  }

  if (spec?.kind === "fraction_bar") {
    const svg = sanitizeInlineSvg(
      renderFractionBarSvg(spec.totalParts ?? 4, spec.shadedParts ?? 1)
    );
    if (svg) {
      return {
        questionId: question.id,
        sourceType: "geometry_svg",
        svgCode: svg,
        altText: "Diagram batang pecahan dengan beberapa bagian diwarnai",
        caption: defaultCaption,
      };
    }
  }

  if (spec?.kind === "shape") {
    const svg = sanitizeInlineSvg(renderShapeSvg(spec));
    if (svg) {
      return {
        questionId: question.id,
        sourceType: "geometry_svg",
        svgCode: svg,
        altText: `Gambar bangun datar ${spec.shapeType || "persegi panjang"}`,
        caption: defaultCaption,
      };
    }
  }

  if (spec?.kind === "analog_clock") {
    const svg = sanitizeInlineSvg(
      renderAnalogClockSvg(spec.hour ?? 3, spec.minute ?? 0)
    );
    if (svg) {
      return {
        questionId: question.id,
        sourceType: "geometry_svg",
        svgCode: svg,
        altText: "Gambar jam analog dengan angka 1 sampai 12, jarum jam, dan jarum menit",
        caption: defaultCaption,
      };
    }
  }

  // 2. Track Hitung Benda Inline SVG (0ms, anti gagal jaringan) -> fallback Twemoji hanya jika objek di luar pustaka inline
  if (spec?.kind === "counting_grid" && typeof spec.count === "number" && spec.count >= 1) {
    const count = Math.min(Math.max(Math.round(spec.count), 1), 12);
    const inlineItem = resolveInlineVectorItem(spec.iconKey || question.visualPrompt || question.prompt);
    if (inlineItem) {
      const svg = sanitizeInlineSvg(renderCountingGridSvg(inlineItem.key, count));
      if (svg) {
        return {
          questionId: question.id,
          sourceType: "geometry_svg",
          svgCode: svg,
          altText: `Gambar ${inlineItem.label} berjajar untuk dihitung`,
          caption: spec.caption?.trim() || `Hitung jumlah gambar ${inlineItem.label} di atas!`,
        };
      }
    }

    const icon = matchCuratedIconExact(spec.iconKey);
    if (icon) {
      return {
        questionId: question.id,
        sourceType: "twemoji_grid",
        imageUrl: `${TWEMOJI_BASE}/${icon.code}.svg`,
        gridCount: count,
        altText: `Gambar ${icon.label} berjajar untuk dihitung`,
        caption: spec.caption?.trim() || `Hitung jumlah gambar ${icon.label.toLowerCase()} di atas!`,
      };
    }
  }

  if (spec?.kind === "icon_illustration") {
    const inlineItem = resolveInlineVectorItem(spec.iconKey);
    if (inlineItem) {
      const svg = sanitizeInlineSvg(renderCountingGridSvg(inlineItem.key, 1));
      if (svg) {
        return {
          questionId: question.id,
          sourceType: "geometry_svg",
          svgCode: svg,
          altText: `Ilustrasi ${inlineItem.label}`,
          caption: defaultCaption,
        };
      }
    }
    const icon = matchCuratedIconExact(spec.iconKey);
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

  // 3. Track Foto Edukatif Wikimedia Commons (dengan filter relevansi ketat)
  if (spec?.kind === "wikimedia_photo") {
    const searchTerm = spec.searchQuery?.trim() || "";
    if (searchTerm) {
      const photo = await searchWikimediaCommonsStrict(searchTerm);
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

  // 4. Track Agent 5 Custom SVG Illustrator (jika diminta custom_svg atau foto/ikon tidak relevan)
  if (context.allowCustomSvgFallback !== false) {
    const customIllustration = await generateCustomSvgWithAgent5({
      grade: context.grade,
      subject: context.subject,
      question,
    });
    if (customIllustration) {
      return customIllustration;
    }
  }

  // Lebih baik tidak menampilkan gambar daripada menampilkan gambar yang tidak relevan
  return null;
}
