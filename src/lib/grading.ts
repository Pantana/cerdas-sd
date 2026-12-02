import type {
  AnswerGradeStatus,
  DeterministicGradeItem,
  GeneratedQuestion,
  StudentSubmissionItem,
} from "@/types/agents";

const FILLER_PREFIXES = [
  "jawabannya adalah",
  "jawaban yang benar adalah",
  "jawaban nya adalah",
  "jawabannya",
  "jawaban",
  "hasilnya adalah",
  "hasilnya",
  "yaitu",
  "adalah",
  "itu",
];

// Kata bantu hitung yang tidak mengubah nilai angka (misal "5 buah" setara "5").
const COUNT_CLASSIFIERS = new Set([
  "buah",
  "biji",
  "butir",
  "ekor",
  "orang",
  "anak",
  "siswa",
  "potong",
  "batang",
  "helai",
  "lembar",
  "pasang",
  "keping",
  "kotak",
  "bungkus",
  "botol",
  "gelas",
  "piring",
  "buku",
  "pensil",
  "apel",
  "jeruk",
  "kue",
  "permen",
  "bola",
  "bagian",
  "rupiah",
  "rp",
]);

const ID_UNITS: Record<string, number> = {
  nol: 0,
  kosong: 0,
  satu: 1,
  se: 1,
  dua: 2,
  tiga: 3,
  empat: 4,
  lima: 5,
  enam: 6,
  tujuh: 7,
  delapan: 8,
  sembilan: 9,
  sepuluh: 10,
  sebelas: 11,
};

const EN_UNITS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
};

const EN_TENS: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

const FRACTION_PHRASES: Record<string, number> = {
  setengah: 0.5,
  seperdua: 0.5,
  half: 0.5,
  "one half": 0.5,
  "a half": 0.5,
  sepertiga: 1 / 3,
  "one third": 1 / 3,
  seperempat: 0.25,
  quarter: 0.25,
  "one quarter": 0.25,
  "a quarter": 0.25,
  seperlima: 0.2,
  seperenam: 1 / 6,
  seperdelapan: 0.125,
  sepersepuluh: 0.1,
};

// Kata kategori/konteks yang sering sudah disebut di pertanyaan (misal "Rangkaian Seri" dijawab "seri").
const CONTEXT_HEAD_NOUNS = new Set([
  "rangkaian",
  "listrik",
  "gaya",
  "energi",
  "norma",
  "sudut",
  "bangun",
  "datar",
  "ruang",
  "majas",
  "metamorfosis",
  "sila",
  "kalimat",
  "perubahan",
  "wujud",
  "proses",
  "tahap",
  "fase",
  "hukum",
  "jenis",
  "sifat",
  "siklus",
  "sistem",
  "organ",
  "bagian",
  "tumbuhan",
  "tanaman",
  "hewan",
  "planet",
  "bilangan",
  "pecahan",
  "satuan",
  "kata",
  "teks",
  "surat",
  "pidato",
  "sumber",
  "alat",
  // Domain PJOK, Kesenian, Agama SD, dan Mapel Khas MI
  "gerak",
  "gerakan",
  "teknik",
  "olahraga",
  "seni",
  "warna",
  "nada",
  "irama",
  "tari",
  "pola",
  "lantai",
  "hukum",
  "bacaan",
  "tajwid",
  "surah",
  "ayat",
  "hadis",
  "rukun",
  "syarat",
  "ibadah",
  "salat",
  "shalat",
  "sholat",
  "nabi",
  "rasul",
  "malaikat",
  "kitab",
  "sifat",
  "akhlak",
  "adab",
  "bahasa",
  "arab",
  "arti",
]);

const NEGATION_WORDS = new Set(["tidak", "bukan", "belum", "tanpa", "jangan", "tak", "bkn", "tdk"]);

// Kata keterangan/penghubung umum pada jawaban kalimat anak yang tidak mengubah inti predikat/keadaan.
const OUTCOME_MODIFIER_WORDS = new Set([
  "akan",
  "ikut",
  "tetap",
  "masih",
  "menjadi",
  "jadi",
  "juga",
  "semua",
  "semuanya",
  "seluruh",
  "seluruhnya",
  "lain",
  "lainnya",
  "utama",
  "tersebut",
  "yang",
  "di",
  "ke",
  "pada",
  "nya",
  "pasti",
  "langsung",
  "segera",
  "otomatis",
  "total",
]);

const REASON_PROMPT_PATTERN = /\b(mengapa|kenapa|apa sebab|sebabnya|jelaskan alasan|alasannya|bagaimana cara kerja)\b/i;
const EXPLANATION_TAIL_PATTERN = /\b(karena|dikarenakan|sebab|sehingga|akibatnya|supaya|agar|oleh sebab itu|sebabnya)\b.*$/i;

// Pasangan keadaan biner yang sangat sering muncul pada soal IPA/IPAS SD (terutama rangkaian listrik).
const STATE_ON_PATTERN = /\b(menyala|nyala|hidup|terang)\b/;
const STATE_OFF_PATTERN = /\b(padam|mati|gelap|redup total|berhenti menyala|putus arus)\b/;
const MIXED_CONTRAST_PATTERN = /\b(sedangkan|sementara|namun|tetapi|tapi|hanya\s+lampu\s+\d|kecuali)\b/;

function stripExplanationTail(normText: string, questionPrompt: string): string {
  // Jika pertanyaan memang meminta alasan ("mengapa"/"kenapa"), jangan potong klausa "karena ...".
  if (REASON_PROMPT_PATTERN.test(questionPrompt)) {
    return normText;
  }
  const mainClause = normText.replace(EXPLANATION_TAIL_PATTERN, "").trim();
  return mainClause.length >= 2 ? mainClause : normText;
}

type BinaryLightState = "ON" | "OFF" | "MIXED" | "NONE";

function detectSingleBinaryLightState(normText: string): BinaryLightState {
  if (!normText) return "NONE";
  if (MIXED_CONTRAST_PATTERN.test(normText)) return "MIXED";

  // Cek bentuk negasi eksplisit terlebih dahulu ("tidak menyala" -> OFF, "tidak padam" -> ON)
  const negatedOn = /\b(tidak|tak|tdk|bukan|belum)\s+(lagi\s+|bisa\s+|dapat\s+|ikut\s+|akan\s+)?(menyala|nyala|hidup)\b/.test(
    normText
  );
  const negatedOff = /\b(tidak|tak|tdk|bukan|belum)\s+(ikut\s+|akan\s+)?(padam|mati)\b/.test(
    normText
  );

  // Hapus frasa negasi agar tidak terhitung dua kali
  const withoutNegated = normText
    .replace(
      /\b(tidak|tak|tdk|bukan|belum)\s+(lagi\s+|bisa\s+|dapat\s+|ikut\s+|akan\s+)?(menyala|nyala|hidup|padam|mati)\b/g,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();

  const hasPositiveOn = STATE_ON_PATTERN.test(withoutNegated) || negatedOff;
  const hasPositiveOff = STATE_OFF_PATTERN.test(withoutNegated) || negatedOn;

  if (hasPositiveOn && hasPositiveOff) return "MIXED";
  if (hasPositiveOn) return "ON";
  if (hasPositiveOff) return "OFF";
  return "NONE";
}

function isPureLightStateEquivalent(
  normStudent: string,
  normRefMain: string,
  questionPrompt: string
): boolean {
  // Jangan berlaku jika pertanyaan menanyakan alasan ("mengapa"/"kenapa")
  if (REASON_PROMPT_PATTERN.test(questionPrompt)) return false;

  const refState = detectSingleBinaryLightState(normRefMain);
  if (refState !== "ON" && refState !== "OFF") return false;

  const studentState = detectSingleBinaryLightState(normStudent);
  if (studentState !== refState) return false;

  // Guardrail: jika kunci menyebut angka lampu spesifik (misal "lampu 2 padam") dan siswa menyebut
  // angka lampu berbeda (misal "lampu 3 padam"), jangan langsung disamakan tanpa evaluasi Agent 4.
  const refBulbNums = Array.from(normRefMain.matchAll(/\b(?:lampu|l)\s*([1-9])\b/g)).map(
    (m) => m[1]
  );
  const studentBulbNums = Array.from(normStudent.matchAll(/\b(?:lampu|l)\s*([1-9])\b/g)).map(
    (m) => m[1]
  );
  if (
    refBulbNums.length > 0 &&
    studentBulbNums.length > 0 &&
    !studentBulbNums.every((n) => refBulbNums.includes(n))
  ) {
    return false;
  }

  return true;
}

function extractOutcomePredicate(normText: string, promptContextTokens: Set<string>): string {
  const tokens = normText.split(" ").filter(Boolean);
  if (tokens.length <= 1) return normText;

  const core = tokens.filter(
    (token) =>
      !CONTEXT_HEAD_NOUNS.has(token) &&
      !OUTCOME_MODIFIER_WORDS.has(token) &&
      !promptContextTokens.has(token)
  );
  return core.length >= 1 ? core.join(" ") : normText;
}

const TRANSLITERATION_ALIASES: [RegExp, string][] = [
  [/\bsholat\b/g, "salat"],
  [/\bshalat\b/g, "salat"],
  [/\bsolat\b/g, "salat"],
  [/\bwudhu\b/g, "wudu"],
  [/\bberwudhu\b/g, "berwudu"],
  [/\btayammum\b/g, "tayamum"],
  [/\bqolqolah\b/g, "qalqalah"],
  [/\bqalqolah\b/g, "qalqalah"],
  [/\bidghom\b/g, "idgham"],
  [/\bidgom\b/g, "idgham"],
  [/\bidzhar\b/g, "izhar"],
  [/\bizhar\b/g, "izhar"],
  [/\bikhfa\b/g, "ikhfa"],
  [/\bikfa\b/g, "ikhfa"],
  [/\bdzikir\b/g, "zikir"],
  [/\bdzhikir\b/g, "zikir"],
  [/\bsahadat\b/g, "syahadat"],
  [/\bal quran\b/g, "alquran"],
  [/\balquran\b/g, "alquran"],
  [/\bhadits\b/g, "hadis"],
  [/\bfiqih\b/g, "fikih"],
  [/\baqidah\b/g, "akidah"],
  [/\bakhlaq\b/g, "akhlak"],
  [/\bthaharah\b/g, "taharah"],
  [/\bthoharoh\b/g, "taharah"],
  [/\btaharoh\b/g, "taharah"],
  [/\bshadaqah\b/g, "sedekah"],
  [/\bshodaqoh\b/g, "sedekah"],
  [/\bsodaqoh\b/g, "sedekah"],
  [/\binfaq\b/g, "infak"],
  [/\bqurban\b/g, "kurban"],
  [/\bromadhon\b/g, "ramadan"],
  [/\bramadhan\b/g, "ramadan"],
  [/\bsubuh\b/g, "subuh"],
  [/\bshubuh\b/g, "subuh"],
  [/\bdzuhur\b/g, "zuhur"],
  [/\bzhuhur\b/g, "zuhur"],
  [/\bashar\b/g, "asar"],
  [/\bmaghrib\b/g, "magrib"],
  [/\bisya\b/g, "isya"],
  [/\bkhong hu cu\b/g, "khonghucu"],
  [/\bbudha\b/g, "buddha"],
];

function normalizeText(value: string): string {
  let out = value
    // Hapus harakat/diakritik Arab (tasykil) dan tatwil agar jawaban Arab berharakat/tanpa harakat tetap setara
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .toLowerCase()
    .trim()
    .replace(/['"`’‘]/g, "")
    .replace(/[-_]/g, " ")
    .replace(/[?!;:]/g, " ")
    // Pertahankan titik/koma di antara digit (desimal "0,5" / "0.5" atau ribuan "5.000"), hapus tanda baca kalimat.
    .replace(/(?<!\d)[.,](?!\d)/g, " ")
    .replace(/[.,](?=\s|$)/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  for (const [pattern, replacement] of TRANSLITERATION_ALIASES) {
    out = out.replace(pattern, replacement);
  }

  return out;
}

function hasNegation(normText: string): boolean {
  return normText.split(" ").some((token) => NEGATION_WORDS.has(token));
}

function extractCoreConcept(normText: string, promptContextTokens: Set<string>): string {
  const tokens = normText.split(" ").filter(Boolean);
  if (tokens.length <= 1) return normText;

  const core = tokens.filter(
    (token) => !CONTEXT_HEAD_NOUNS.has(token) && !promptContextTokens.has(token)
  );
  // Hanya reduksi jika masih tersisa minimal 1 kata inti bermakna
  return core.length >= 1 ? core.join(" ") : normText;
}

function stripFillerPrefixes(text: string): string {
  let cleaned = normalizeText(text);
  for (const prefix of FILLER_PREFIXES) {
    if (cleaned.startsWith(`${prefix} `)) {
      cleaned = cleaned.slice(prefix.length).trim();
    }
  }
  return cleaned;
}

function parseIndonesianIntegerWords(phrase: string): number | null {
  const cleaned = phrase.replace(/-/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return null;

  const tokens = cleaned.split(" ");
  let total = 0;
  let group = 0;
  let pending = 0;
  let matchedAny = false;

  for (const token of tokens) {
    if (token in ID_UNITS) {
      pending += ID_UNITS[token];
      matchedAny = true;
      continue;
    }

    if (token === "belas") {
      if (pending === 0 || pending > 9) return null;
      group += pending + 10;
      pending = 0;
      matchedAny = true;
      continue;
    }

    if (token === "puluh") {
      if (pending === 0) return null;
      group += pending * 10;
      pending = 0;
      matchedAny = true;
      continue;
    }

    if (token === "seratus") {
      group += 100;
      matchedAny = true;
      continue;
    }

    if (token === "ratus") {
      group += (pending === 0 ? 1 : pending) * 100;
      pending = 0;
      matchedAny = true;
      continue;
    }

    if (token === "seribu") {
      total += 1000;
      group = 0;
      pending = 0;
      matchedAny = true;
      continue;
    }

    if (token === "ribu") {
      const chunk = group + pending;
      total += (chunk === 0 ? 1 : chunk) * 1000;
      group = 0;
      pending = 0;
      matchedAny = true;
      continue;
    }

    if (token === "sejuta") {
      total += 1_000_000;
      group = 0;
      pending = 0;
      matchedAny = true;
      continue;
    }

    if (token === "juta") {
      const chunk = group + pending;
      total += (chunk === 0 ? 1 : chunk) * 1_000_000;
      group = 0;
      pending = 0;
      matchedAny = true;
      continue;
    }

    return null;
  }

  return matchedAny ? total + group + pending : null;
}

function parseEnglishIntegerWords(phrase: string): number | null {
  const cleaned = phrase.replace(/-/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return null;

  const tokens = cleaned.split(" ").filter((t) => t !== "and");
  let total = 0;
  let group = 0;
  let pending = 0;
  let matchedAny = false;

  for (const token of tokens) {
    if (token in EN_UNITS) {
      pending += EN_UNITS[token];
      matchedAny = true;
    } else if (token in EN_TENS) {
      group += EN_TENS[token];
      matchedAny = true;
    } else if (token === "hundred") {
      group += (pending === 0 ? 1 : pending) * 100;
      pending = 0;
      matchedAny = true;
    } else if (token === "thousand") {
      const chunk = group + pending;
      total += (chunk === 0 ? 1 : chunk) * 1000;
      group = 0;
      pending = 0;
      matchedAny = true;
    } else {
      return null;
    }
  }

  return matchedAny ? total + group + pending : null;
}

function parseWordNumber(phrase: string): number | null {
  const clean = phrase.replace(/-/g, " ").replace(/\s+/g, " ").trim();
  if (!clean) return null;

  if (clean in FRACTION_PHRASES) {
    return FRACTION_PHRASES[clean];
  }

  // Pola pecahan kata seperti "tiga per empat" atau "2 per 5".
  const perMatch = clean.match(/^(.+?)\s+per\s+(.+)$/);
  if (perMatch) {
    const num = parseNumericTokenOrWords(perMatch[1]);
    const den = parseNumericTokenOrWords(perMatch[2]);
    if (num !== null && den !== null && den !== 0) {
      return num / den;
    }
  }

  // Pola desimal kata seperti "nol koma lima" atau "dua koma lima".
  const komaMatch = clean.match(/^(.+?)\s+(?:koma|point)\s+(.+)$/);
  if (komaMatch) {
    const whole = parseNumericTokenOrWords(komaMatch[1]);
    const fracTokens = komaMatch[2].split(" ");
    const fracDigits = fracTokens.map((t) => {
      if (/^\d+$/.test(t)) return t;
      if (t in ID_UNITS && ID_UNITS[t] <= 9) return String(ID_UNITS[t]);
      if (t in EN_UNITS && EN_UNITS[t] <= 9) return String(EN_UNITS[t]);
      return null;
    });
    if (whole !== null && fracDigits.every((d) => d !== null)) {
      const parsed = Number(`${whole}.${fracDigits.join("")}`);
      return Number.isFinite(parsed) ? parsed : null;
    }
  }

  const idNum = parseIndonesianIntegerWords(clean);
  if (idNum !== null) return idNum;

  return parseEnglishIntegerWords(clean);
}

function parseNumericTokenOrWords(raw: string): number | null {
  const s = raw.trim();
  if (!s) return null;

  // Pecahan angka: "1/2", "3 / 4"
  const frac = s.match(/^(-?\d+(?:[.,]\d+)?)\s*\/\s*(-?\d+(?:[.,]\d+)?)$/);
  if (frac) {
    const a = Number(frac[1].replace(",", "."));
    const b = Number(frac[2].replace(",", "."));
    if (Number.isFinite(a) && Number.isFinite(b) && b !== 0) {
      return a / b;
    }
  }

  // Persen: "50%" -> 50 (dipakai langsung sebagai angka persen)
  const pct = s.match(/^(-?\d+(?:[.,]\d+)?)\s*%$/);
  if (pct) {
    const n = Number(pct[1].replace(",", "."));
    return Number.isFinite(n) ? n : null;
  }

  // Format ribuan Indonesia: "5.000", "12.500"
  if (/^-?\d{1,3}(?:\.\d{3})+$/.test(s)) {
    const n = Number(s.replace(/\./g, ""));
    return Number.isFinite(n) ? n : null;
  }

  // Angka desimal atau bulat standar: "5", "05", "5,5", "5.5"
  if (/^-?\d+(?:[.,]\d+)?$/.test(s)) {
    const n = Number(s.replace(",", "."));
    return Number.isFinite(n) ? n : null;
  }

  return parseWordNumber(s);
}

interface ParsedQuantity {
  value: number;
  unit: string | null;
}

/**
 * Mengekstrak nilai numerik dan satuan opsional dari jawaban angka maupun kata bilangan
 * (contoh: "5", "lima", "5 buah", "lima apel", "Rp 5.000", "setengah", "12 cm").
 */
export function parseFlexibleQuantity(raw: string): ParsedQuantity | null {
  const cleaned = stripFillerPrefixes(raw)
    .replace(/^rp\.?\s*/i, "")
    .replace(/,\s*00$/, "")
    .trim();
  if (!cleaned) return null;

  const direct = parseNumericTokenOrWords(cleaned);
  if (direct !== null) {
    return { value: direct, unit: null };
  }

  // Pola angka/pecahan diikuti kata satuan di belakang, misal "5 buah" atau "12 cm".
  const digitWithUnit = cleaned.match(
    /^(-?\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?|\d{1,3}(?:\.\d{3})+)\s+([a-z%²³]+(?:\s+[a-z]+)?)$/i
  );
  if (digitWithUnit) {
    const val = parseNumericTokenOrWords(digitWithUnit[1]);
    if (val !== null) {
      const unitCandidate = digitWithUnit[2].toLowerCase().trim();
      const unit = COUNT_CLASSIFIERS.has(unitCandidate) ? null : unitCandidate;
      return { value: val, unit };
    }
  }

  // Pola kata bilangan diikuti kata bantu/satuan, misal "lima buah" atau "dua belas cm".
  const tokens = cleaned.split(" ");
  for (let cut = tokens.length - 1; cut >= 1; cut -= 1) {
    const left = tokens.slice(0, cut).join(" ");
    const right = tokens.slice(cut).join(" ");
    const val = parseWordNumber(left);
    if (val !== null) {
      const unit = COUNT_CLASSIFIERS.has(right) ? null : right;
      return { value: val, unit };
    }
  }

  return null;
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const prev = Array.from({ length: n + 1 }, (_, j) => j);
  const curr = new Array<number>(n + 1);

  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j += 1) {
      prev[j] = curr[j];
    }
  }
  return prev[n];
}

/**
 * Memeriksa kesetaraan jawaban secara fleksibel (tidak kaku exact string):
 * - Setara nilai angka <-> kata bilangan Indonesia/Inggris & pecahan (misal "5" == "lima", "1/2" == "setengah" == "0,5")
 * - Mengabaikan awalan umum ("jawabannya ...", "yaitu ...") dan kata bantu hitung ("buah", "apel")
 * - Mengakui jawaban inti konsep tanpa mengulang kata konteks dari pertanyaan (misal kunci "Rangkaian Seri" dijawab "seri" = 100%)
 * - Toleransi salah ketik ringan untuk kata non-angka >= 5 huruf (termasuk setelah reduksi konteks, misal "pararel" == "rangkaian paralel")
 */
export function isFlexibleEquivalent(
  studentAnswer: string,
  correctAnswer: string,
  acceptedAnswers: string[] = [],
  questionPrompt = ""
): boolean {
  const normStudent = stripFillerPrefixes(studentAnswer);
  if (!normStudent) return false;

  const references = [correctAnswer, ...acceptedAnswers]
    .map(stripFillerPrefixes)
    .filter(Boolean);

  // 1. Cocok langsung setelah normalisasi tanda baca & awalan kalimat.
  for (const ref of references) {
    if (normStudent === ref) return true;
  }

  // 2. Kesetaraan kuantitas angka/kata bilangan/pecahan.
  const studentQty = parseFlexibleQuantity(studentAnswer);
  if (studentQty !== null) {
    for (const rawRef of [correctAnswer, ...acceptedAnswers]) {
      const refQty = parseFlexibleQuantity(rawRef);
      if (refQty === null) continue;

      const sameNumber = Math.abs(studentQty.value - refQty.value) <= 1e-6;
      const unitsCompatible =
        !studentQty.unit || !refQty.unit || studentQty.unit === refQty.unit;
      if (sameNumber && unitsCompatible) {
        return true;
      }
    }
    // Jika kedua sisi adalah bilangan tetapi nilainya berbeda (misal "enam" vs "5"), langsung tolak.
    const refHasNumber = [correctAnswer, ...acceptedAnswers].some(
      (r) => parseFlexibleQuantity(r) !== null
    );
    if (refHasNumber) return false;
  }

  // 3. Kesetaraan inti konsep (mengabaikan kata kategori/konteks yang sudah disebut di soal, misal "seri" == "rangkaian seri")
  const promptContextTokens = new Set(
    normalizeText(questionPrompt)
      .split(" ")
      .filter((t) => t.length >= 4 && !NEGATION_WORDS.has(t))
  );
  const studentNeg = hasNegation(normStudent);
  const studentCore = extractCoreConcept(normStudent, promptContextTokens);

  for (const ref of references) {
    const refMain = stripExplanationTail(ref, questionPrompt);

    // 3a. Kesetaraan keadaan biner tunggal (misal "tetap menyala" == "Lampu utama tetap menyala karena...",
    //     atau "lampu 1 akan padam" == "Semua lampu padam" / "tidak menyala").
    if (isPureLightStateEquivalent(normStudent, refMain, questionPrompt)) {
      return true;
    }

    if (studentNeg !== hasNegation(refMain)) continue;

    // 3b. Cocok langsung dengan klausa utama kunci (setelah menghapus ekor penjelasan "karena ...")
    if (normStudent === refMain) {
      return true;
    }

    const refCore = extractCoreConcept(refMain, promptContextTokens);
    if (studentCore && refCore && studentCore === refCore) {
      return true;
    }

    // 3c. Cocok pada predikat inti (mengabaikan kata bantu "akan/ikut/tetap/semua" & subjek yang sudah disebut di soal)
    //     Guardrail: jangan samakan jika kedua sisi mengandung angka berbeda (misal "lampu 1" vs "lampu 2").
    const studentPred = extractOutcomePredicate(normStudent, promptContextTokens);
    const refPred = extractOutcomePredicate(refMain, promptContextTokens);
    const hasConflictingDigits = /\d/.test(normStudent) && /\d/.test(refMain) &&
      (normStudent.match(/\d+/g) ?? []).join(",") !== (refMain.match(/\d+/g) ?? []).join(",");
    if (
      !hasConflictingDigits &&
      studentPred &&
      refPred &&
      studentPred.length >= 4 &&
      studentPred === refPred &&
      !REASON_PROMPT_PATTERN.test(questionPrompt)
    ) {
      return true;
    }

    // Toleransi salah ketik ringan untuk jawaban teks non-bilangan (baik bentuk penuh maupun bentuk inti konsep).
    if (!/\d/.test(refMain) && !/\d/.test(normStudent)) {
      if (refMain.length >= 5) {
        const maxEdits = refMain.length >= 9 ? 2 : 1;
        if (levenshteinDistance(normStudent, refMain) <= maxEdits) {
          return true;
        }
      }
      if (refCore.length >= 5 && studentCore.length >= 4) {
        const maxCoreEdits = refCore.length >= 9 ? 2 : 1;
        if (levenshteinDistance(studentCore, refCore) <= maxCoreEdits) {
          return true;
        }
      }
    }
  }

  return false;
}

/**
 * Heuristik persentase kemiripan kata sebagai acuan awal ketika jawaban uraian
 * belum setara penuh dan memerlukan evaluasi semantik oleh Agent 4.
 */
export function estimateTextOverlapPercent(
  studentAnswer: string,
  correctAnswer: string,
  acceptedAnswers: string[] = [],
  questionPrompt = ""
): number {
  const normStudent = stripFillerPrefixes(studentAnswer);
  if (!normStudent) return 0;

  if (isFlexibleEquivalent(studentAnswer, correctAnswer, acceptedAnswers, questionPrompt)) {
    return 100;
  }

  const references = [correctAnswer, ...acceptedAnswers]
    .map(stripFillerPrefixes)
    .filter(Boolean);

  let best = 0;
  for (const ref of references) {
    if (normStudent.includes(ref) || ref.includes(normStudent)) {
      const ratio =
        Math.min(normStudent.length, ref.length) /
        Math.max(normStudent.length, ref.length);
      best = Math.max(best, Math.round(Math.max(0.65, ratio) * 100));
      continue;
    }

    const refTokens = ref.split(" ").filter((t) => t.length >= 2);
    const studentTokens = new Set(normStudent.split(" ").filter((t) => t.length >= 2));
    if (refTokens.length === 0) continue;

    let hits = 0;
    for (const token of refTokens) {
      if (studentTokens.has(token)) {
        hits += 1;
      }
    }
    const tokenScore = Math.round((hits / refTokens.length) * 85);
    best = Math.max(best, tokenScore);
  }

  return Math.min(Math.max(best, 0), 95);
}

/**
 * Penilaian awal deterministik + fleksibel untuk 5 format soal sebelum analisis Agent 4:
 * - multiple_choice, true_false, story_problem (dengan opsi): 100% atau 0%.
 * - matching: nilai parsial sesuai proporsi pasangan yang benar.
 * - short_answer / uraian terbuka: kesetaraan fleksibel ("5" == "lima", "1/2" == "setengah", typo ringan) = 100%,
 *   kosong = 0%, selain itu ditandai needsSemanticEvaluation=true untuk penilaian semantik Agent 4.
 */
export function gradeStudentSubmission(
  questions: GeneratedQuestion[],
  submissions: StudentSubmissionItem[]
): {
  items: DeterministicGradeItem[];
  correctCount: number;
  partialCount: number;
  score: number;
  exactScore: number;
} {
  const answerMap = new Map(submissions.map((s) => [s.questionId, s.answer]));

  const items: DeterministicGradeItem[] = questions.map((q) => {
    const rawAnswer = answerMap.get(q.id);
    const qFormat = q.format ?? q.type ?? "multiple_choice";

    if (qFormat === "matching" && q.matchingPairs && q.matchingPairs.length > 0) {
      const mapping =
        rawAnswer && typeof rawAnswer === "object" && !Array.isArray(rawAnswer)
          ? rawAnswer
          : {};

      let matchedCount = 0;
      const studentPairsText: string[] = [];
      const correctPairsText: string[] = [];

      for (const pair of q.matchingPairs) {
        const chosenRight = mapping[pair.id] || "(Belum dipilih)";
        studentPairsText.push(`${pair.left} -> ${chosenRight}`);
        correctPairsText.push(`${pair.left} -> ${pair.right}`);
        if (normalizeText(chosenRight) === normalizeText(pair.right)) {
          matchedCount += 1;
        }
      }

      const creditPercent = Math.round((matchedCount / q.matchingPairs.length) * 100);
      const isCorrect = creditPercent === 100;
      const status: AnswerGradeStatus =
        creditPercent === 100
          ? "correct"
          : creditPercent > 0
            ? "partial"
            : "incorrect";

      return {
        questionId: q.id,
        format: qFormat,
        competencyCode: q.competencyCode,
        competencyName: q.competencyName,
        prompt: q.prompt,
        studentAnswerDisplay: studentPairsText.join(" | "),
        correctAnswerDisplay: correctPairsText.join(" | "),
        isCorrect,
        status,
        creditPercent,
        needsSemanticEvaluation: false,
        explanation: q.explanation,
      };
    }

    const answerStr = typeof rawAnswer === "string" ? rawAnswer.trim() : "";

    const isOpenText =
      qFormat === "short_answer" ||
      ((qFormat === "multiple_choice" || qFormat === "story_problem") &&
        (!Array.isArray(q.options) || q.options.length === 0));

    if (isOpenText) {
      const normalizedStudent = normalizeText(answerStr);

      if (!normalizedStudent) {
        return {
          questionId: q.id,
          format: qFormat,
          competencyCode: q.competencyCode,
          competencyName: q.competencyName,
          prompt: q.prompt,
          studentAnswerDisplay: "(Tidak dijawab)",
          correctAnswerDisplay: q.correctAnswer,
          isCorrect: false,
          status: "incorrect",
          creditPercent: 0,
          needsSemanticEvaluation: false,
          explanation: q.explanation,
        };
      }

      if (isFlexibleEquivalent(answerStr, q.correctAnswer, q.acceptedAnswers, q.prompt)) {
        return {
          questionId: q.id,
          format: qFormat,
          competencyCode: q.competencyCode,
          competencyName: q.competencyName,
          prompt: q.prompt,
          studentAnswerDisplay: answerStr,
          correctAnswerDisplay: q.correctAnswer,
          isCorrect: true,
          status: "correct",
          creditPercent: 100,
          needsSemanticEvaluation: false,
          explanation: q.explanation,
        };
      }

      const heuristicPercent = estimateTextOverlapPercent(
        answerStr,
        q.correctAnswer,
        q.acceptedAnswers,
        q.prompt
      );
      const status: AnswerGradeStatus =
        heuristicPercent >= 95
          ? "correct"
          : heuristicPercent > 0
            ? "partial"
            : "incorrect";

      return {
        questionId: q.id,
        format: qFormat,
        competencyCode: q.competencyCode,
        competencyName: q.competencyName,
        prompt: q.prompt,
        studentAnswerDisplay: answerStr,
        correctAnswerDisplay: q.correctAnswer,
        isCorrect: heuristicPercent >= 95,
        status,
        creditPercent: heuristicPercent,
        needsSemanticEvaluation: true,
        explanation: q.explanation,
      };
    }

    const isCorrect =
      answerStr.length > 0 &&
      normalizeText(answerStr) === normalizeText(q.correctAnswer);

    return {
      questionId: q.id,
      format: qFormat,
      competencyCode: q.competencyCode,
      competencyName: q.competencyName,
      prompt: q.prompt,
      studentAnswerDisplay: answerStr || "(Tidak dijawab)",
      correctAnswerDisplay: q.correctAnswer,
      isCorrect,
      status: isCorrect ? "correct" : "incorrect",
      creditPercent: isCorrect ? 100 : 0,
      needsSemanticEvaluation: false,
      explanation: q.explanation,
    };
  });

  const correctCount = items.filter((item) => item.creditPercent === 100).length;
  const partialCount = items.filter(
    (item) => item.creditPercent > 0 && item.creditPercent < 100
  ).length;
  const exactScore =
    items.length > 0 ? Math.round((correctCount / items.length) * 100) : 0;
  const score =
    items.length > 0
      ? Math.round(
          items.reduce((acc, item) => acc + item.creditPercent, 0) / items.length
        )
      : 0;

  return { items, correctCount, partialCount, score, exactScore };
}
