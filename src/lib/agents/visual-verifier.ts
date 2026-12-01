import type { GeneratedQuestion, VisualSpec } from "@/types/agents";

const VISUAL_REF_REGEX =
  /\b(pada gambar|di gambar|gambar di atas|lihat gambar|amati gambar|perhatikan gambar|diagram di atas|pada diagram|ilustrasi di atas|bagian yang diwarnai|bagian yang diarsir|benda pada gambar|buah pada gambar)\b/i;

const NUMBER_WORDS_ID: Record<string, number> = {
  nol: 0,
  satu: 1,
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
  "dua belas": 12,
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
};

const NUMBER_TO_WORD_ID: Record<number, string> = {
  0: "nol",
  1: "satu",
  2: "dua",
  3: "tiga",
  4: "empat",
  5: "lima",
  6: "enam",
  7: "tujuh",
  8: "delapan",
  9: "sembilan",
  10: "sepuluh",
  11: "sebelas",
  12: "dua belas",
  13: "tiga belas",
  14: "empat belas",
  15: "lima belas",
  16: "enam belas",
  17: "tujuh belas",
  18: "delapan belas",
  19: "sembilan belas",
  20: "dua puluh",
};

const OBJECT_KEYWORD_MAP: { keywords: string[]; iconKey: string; labelId: string }[] = [
  { keywords: ["bunga matahari", "sunflower"], iconKey: "sunflower", labelId: "bunga matahari" },
  { keywords: ["bunga", "mawar", "melati", "tulip", "flower", "flowers"], iconKey: "flower", labelId: "bunga" },
  { keywords: ["apel", "apple", "apples"], iconKey: "apple", labelId: "apel" },
  { keywords: ["pisang", "banana", "bananas"], iconKey: "banana", labelId: "pisang" },
  { keywords: ["jeruk", "orange", "oranges"], iconKey: "orange", labelId: "jeruk" },
  { keywords: ["bola", "kelereng", "ball", "balls", "soccer"], iconKey: "ball", labelId: "bola" },
  { keywords: ["bintang", "star", "stars"], iconKey: "star", labelId: "bintang" },
  { keywords: ["pensil", "pencil", "pencils"], iconKey: "pencil", labelId: "pensil" },
  { keywords: ["buku", "book", "books"], iconKey: "book", labelId: "buku" },
  { keywords: ["ikan", "fish"], iconKey: "fish", labelId: "ikan" },
  { keywords: ["balon", "balloon", "balloons"], iconKey: "balloon", labelId: "balon" },
  { keywords: ["pohon", "tree", "trees"], iconKey: "tree", labelId: "pohon" },
  { keywords: ["daun", "leaf", "leaves"], iconKey: "leaf", labelId: "daun" },
  { keywords: ["kupu-kupu", "kupu", "butterfly", "butterflies"], iconKey: "butterfly", labelId: "kupu-kupu" },
  { keywords: ["kucing", "cat", "cats"], iconKey: "cat", labelId: "kucing" },
  { keywords: ["rumah", "house", "home"], iconKey: "house", labelId: "rumah" },
  { keywords: ["mobil", "car", "cars"], iconKey: "car", labelId: "mobil" },
  { keywords: ["kue", "cupcake", "cake"], iconKey: "cake", labelId: "kue" },
  { keywords: ["permen", "candy", "candies"], iconKey: "candy", labelId: "permen" },
  { keywords: ["hati", "heart", "hearts"], iconKey: "heart", labelId: "hati" },
  { keywords: ["matahari", "sun"], iconKey: "sun", labelId: "matahari" },
];

export function questionReferencesVisual(q: GeneratedQuestion): boolean {
  const text = `${q.storyContext ?? ""} ${q.prompt ?? ""}`;
  return VISUAL_REF_REGEX.test(text);
}

function extractInteger(text?: string): number | null {
  if (!text) return null;
  const digitMatch = text.match(/\b(\d{1,2})\b/);
  if (digitMatch) {
    return Number(digitMatch[1]);
  }
  const lower = text.toLowerCase();
  for (const [word, num] of Object.entries(NUMBER_WORDS_ID)) {
    const regex = new RegExp(`\\b${word}\\b`, "i");
    if (regex.test(lower)) return num;
  }
  return null;
}

function extractFraction(text?: string): { num: number; den: number } | null {
  if (!text) return null;
  const match = text.match(/\b(\d{1,2})\s*\/\s*(\d{1,2})\b/);
  if (!match) return null;
  const num = Number(match[1]);
  const den = Number(match[2]);
  if (den <= 0 || num < 0 || num > den) return null;
  return { num, den };
}

function extractClockTime(text?: string): { hour: number; minute: number } | null {
  if (!text) return null;
  const colonMatch = text.match(/\b(1[0-2]|0?[1-9])[:.]([0-5]\d)\b/);
  if (colonMatch) {
    return { hour: Number(colonMatch[1]), minute: Number(colonMatch[2]) };
  }
  const halfMatch = text.match(/\bsetengah\s+(1[0-2]|[1-9])\b/i);
  if (halfMatch) {
    const nextHour = Number(halfMatch[1]);
    const hour = nextHour === 1 ? 12 : nextHour - 1;
    return { hour, minute: 30 };
  }
  const hourOnly = text.match(/\b(?:pukul|jam)\s+(1[0-2]|0?[1-9])\b/i);
  if (hourOnly) {
    return { hour: Number(hourOnly[1]), minute: 0 };
  }
  return null;
}

function detectObjectFromText(text: string): { iconKey: string; labelId: string } | null {
  const lower = text.toLowerCase();
  for (const item of OBJECT_KEYWORD_MAP) {
    if (item.keywords.some((kw) => lower.includes(kw))) {
      return { iconKey: item.iconKey, labelId: item.labelId };
    }
  }
  return null;
}

function formatNumericAnswerLikeTemplate(num: number, template?: string): string {
  if (!template) return String(num);
  const trimmed = template.trim();
  if (/^\d+$/.test(trimmed)) return String(num);
  if (/\d+/.test(trimmed)) {
    return trimmed.replace(/\d+/, String(num));
  }
  return String(num);
}

function ensureCorrectOptionInList(
  options: string[] | undefined,
  newCorrect: string,
  targetNum: number,
  expectedCount: number
): string[] | undefined {
  if (!options || options.length === 0) return options;
  const hasMatch = options.some(
    (opt) => opt.trim().toLowerCase() === newCorrect.trim().toLowerCase()
  );
  if (hasMatch) return options;

  const updated = [...options];
  updated[0] = newCorrect;

  // Pastikan tidak ada opsi angka duplikat
  const seen = new Set<string>();
  const deduped: string[] = [];
  for (const opt of updated) {
    const key = opt.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(opt);
    }
  }

  let offset = 1;
  while (deduped.length < Math.min(expectedCount, Math.max(options.length, 3))) {
    const candidateNum = targetNum + offset > 0 ? targetNum + offset : targetNum + Math.abs(offset) + 1;
    const candidate = formatNumericAnswerLikeTemplate(candidateNum, newCorrect);
    const key = candidate.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(candidate);
    }
    offset = offset > 0 ? -offset : -offset + 1;
  }

  return deduped;
}

function buildShortAcceptedAnswers(num: number, existing?: string[], unit?: string): string[] {
  const set = new Set<string>([String(num)]);
  if (NUMBER_TO_WORD_ID[num]) {
    set.add(NUMBER_TO_WORD_ID[num]);
  }
  if (unit) {
    set.add(`${num} ${unit}`);
  }
  for (const item of existing ?? []) {
    const parsed = extractInteger(item);
    if (parsed === null || parsed === num) {
      set.add(item.trim());
    }
  }
  return Array.from(set).filter(Boolean);
}

function inferMissingVisualSpec(q: GeneratedQuestion): VisualSpec | null {
  const combined = `${q.visualPrompt ?? ""} ${q.storyContext ?? ""} ${q.prompt}`;
  const lower = combined.toLowerCase();

  if (lower.includes("rangkaian")) {
    const circuitType: VisualSpec["circuitType"] = lower.includes("campuran")
      ? "mixed"
      : lower.includes("paralel")
        ? "parallel"
        : "series";
    const switchState: VisualSpec["switchState"] =
      lower.includes("s2 dibuka") || lower.includes("s2 terbuka")
        ? "s2_open"
        : lower.includes("s1 dibuka") || lower.includes("s1 terbuka") || lower.includes("saklar dibuka")
          ? "s1_open"
          : "all_closed";
    const asksPrediction =
      lower.includes("apa yang terjadi") ||
      lower.includes("lampu mana") ||
      lower.includes("tetap menyala") ||
      lower.includes("ikut padam");
    return {
      kind: "electric_circuit",
      circuitType,
      bulbCount: lower.includes("l3") || lower.includes("3 lampu") ? 3 : 2,
      switchState,
      showPowerState: !asksPrediction,
      caption: "Amati diagram rangkaian listrik berikut.",
    };
  }

  const frac = extractFraction(q.correctAnswer) ?? extractFraction(combined);
  if (
    frac &&
    (lower.includes("pecahan") || lower.includes("diwarnai") || lower.includes("diarsir")) &&
    frac.den >= 2 &&
    frac.den <= 12
  ) {
    return {
      kind: lower.includes("batang") || lower.includes("persegi") ? "fraction_bar" : "fraction_circle",
      totalParts: frac.den,
      shadedParts: frac.num,
      caption: "Amati bagian yang diwarnai pada gambar.",
    };
  }

  const clock = extractClockTime(q.correctAnswer) ?? extractClockTime(combined);
  if (clock && (lower.includes("jam") || lower.includes("pukul"))) {
    return {
      kind: "analog_clock",
      hour: clock.hour,
      minute: clock.minute,
      caption: "Amati arah jarum jam pada gambar.",
    };
  }

  const detectedObj = detectObjectFromText(combined);
  const countFromAnswer =
    q.format === "true_false"
      ? extractInteger(q.visualPrompt) ?? extractInteger(q.prompt)
      : extractInteger(q.correctAnswer) ?? extractInteger(q.visualPrompt);

  if (
    detectedObj &&
    countFromAnswer !== null &&
    countFromAnswer >= 1 &&
    countFromAnswer <= 12 &&
    (lower.includes("berapa") || lower.includes("jumlah") || lower.includes("hitung") || q.format === "true_false")
  ) {
    return {
      kind: "counting_grid",
      iconKey: detectedObj.iconKey,
      count: countFromAnswer,
      caption: `Hitung jumlah ${detectedObj.labelId} pada gambar!`,
    };
  }

  return {
    kind: "custom_svg",
    caption: "Amati gambar berikut untuk membantu menjawab soal.",
  };
}

const PLANT_PART_NUMBERS: Record<"bunga" | "daun" | "batang" | "akar", string> = {
  bunga: "1",
  daun: "2",
  batang: "3",
  akar: "4",
};

function detectPlantPart(text: string): "bunga" | "daun" | "batang" | "akar" | null {
  const lower = text.toLowerCase();
  if (/\bbunga\b/.test(lower)) return "bunga";
  if (/\bdaun\b/.test(lower)) return "daun";
  if (/\bbatang\b/.test(lower)) return "batang";
  if (/\bakar\b/.test(lower)) return "akar";
  return null;
}

function isPlantPartsVisualQuestion(q: GeneratedQuestion): boolean {
  const text = `${q.prompt} ${q.visualPrompt ?? ""} ${(q.options ?? []).join(" ")}`.toLowerCase();
  const mentionsPlant = text.includes("tumbuhan") || text.includes("tanaman");
  const partCount = ["akar", "batang", "daun", "bunga"].filter((p) =>
    new RegExp(`\\b${p}\\b`).test(text)
  ).length;
  return (mentionsPlant && partCount >= 2) || partCount >= 3 || q.visualSpec?.kind === "plant_parts";
}

function reconcilePlantPartsQuestion(q: GeneratedQuestion): GeneratedQuestion {
  const options = q.options ?? [];
  const optionsAreNumbers =
    options.length >= 2 &&
    options.every((opt) => /^(?:nomor\s*)?[1-4]$/i.test(opt.trim()));

  // Pola 2: Opsi berupa angka 1, 2, 3, 4 -> urutan tetap 1=Bunga, 2=Daun, 3=Batang, 4=Akar
  if (optionsAreNumbers) {
    const targetPart =
      detectPlantPart(q.explanation) ??
      detectPlantPart(q.prompt) ??
      (q.visualSpec?.highlightPart && q.visualSpec.highlightPart !== "all"
        ? q.visualSpec.highlightPart
        : null);

    const spec: VisualSpec = {
      kind: "plant_parts",
      highlightPart: "all",
      caption: "Amati nomor 1, 2, 3, dan 4 pada gambar tumbuhan.",
    };

    if (targetPart) {
      const targetNum = PLANT_PART_NUMBERS[targetPart];
      const matchedOpt =
        options.find((opt) => opt.trim().endsWith(targetNum)) ?? targetNum;
      return {
        ...q,
        needsVisual: true,
        prompt: q.prompt.replace(/\bhuruf\s+[A-D]\b/gi, `nomor ${targetNum}`),
        correctAnswer: matchedOpt,
        visualSpec: spec,
      };
    }

    return {
      ...q,
      needsVisual: true,
      visualSpec: spec,
    };
  }

  // Pola 1: Opsi berupa nama bagian (Akar, Batang, Daun, Bunga) -> panah tunggal '?' agar TIDAK bentrok huruf A/B/C/D!
  const answerPart =
    detectPlantPart(q.correctAnswer) ??
    (q.visualSpec?.highlightPart && q.visualSpec.highlightPart !== "all"
      ? q.visualSpec.highlightPart
      : null) ??
    detectPlantPart(q.explanation);

  if (!answerPart) {
    return q;
  }

  const cleanPrompt = q.prompt
    .replace(/\b(?:huruf|label|bagian)\s+[A-D]\b/gi, "tanda ?")
    .replace(/\bditunjuk\s+(?:oleh\s+)?[A-D]\b/gi, "ditunjuk tanda ?");
  const cleanExplanation = q.explanation
    .replace(/\b(?:huruf|label|bagian)\s+[A-D]\b/gi, "tanda ?")
    .replace(/\bditunjuk\s+(?:oleh\s+)?[A-D]\b/gi, "ditunjuk tanda ?");

  return {
    ...q,
    needsVisual: true,
    prompt: cleanPrompt,
    explanation: cleanExplanation,
    visualSpec: {
      kind: "plant_parts",
      highlightPart: answerPart,
      caption: "Amati bagian tumbuhan yang ditunjuk tanda ?.",
    },
  };
}

/**
 * Verifikasi dan sinkronisasi deterministik antara visualSpec, prompt, options, dan correctAnswer.
 * Mencegah ketidaksesuaian jumlah benda gambar vs kunci jawaban, bentrok huruf A/B/C/D gambar vs opsi,
 * atau soal "pada gambar" tanpa visual.
 */
export function verifyAndReconcileVisualQuestion(
  question: GeneratedQuestion,
  grade: number
): GeneratedQuestion {
  let q: GeneratedQuestion = { ...question };
  const expectedOptionCount = grade <= 2 ? 3 : 4;

  // 1. Jika teks soal menyebut "pada gambar" / "di atas" namun needsVisual=false atau visualSpec kosong, perbaiki otomatis!
  if (questionReferencesVisual(q)) {
    if (!q.needsVisual || !q.visualSpec) {
      const inferred = inferMissingVisualSpec(q);
      if (inferred) {
        q = {
          ...q,
          needsVisual: true,
          visualSpec: q.visualSpec ?? inferred,
          visualPrompt: q.visualPrompt?.trim() || q.prompt,
        };
      }
    }
  }

  if (!q.needsVisual || !q.visualSpec) {
    return q;
  }

  // 1B. Guard khusus diagram bagian tumbuhan (cegah bentrok label A/B/C/D gambar vs pilihan ganda A/B/C/D)
  if (isPlantPartsVisualQuestion(q) && (q.format === "multiple_choice" || q.format === "story_problem" || q.format === "short_answer")) {
    return reconcilePlantPartsQuestion(q);
  }

  const spec: VisualSpec = { ...q.visualSpec };
  const combinedText = `${q.visualPrompt ?? ""} ${q.prompt}`;

  // 2. Sinkronisasi COUNTING_GRID (hitung benda)
  if (spec.kind === "counting_grid") {
    const detectedObj = detectObjectFromText(`${spec.iconKey ?? ""} ${combinedText}`);
    if (!spec.iconKey?.trim() && detectedObj) {
      spec.iconKey = detectedObj.iconKey;
    }
    const objLabel = detectedObj?.labelId ?? "benda";

    if (q.format === "true_false") {
      const specCount =
        typeof spec.count === "number" && Number.isFinite(spec.count) && spec.count >= 1
          ? Math.min(Math.round(spec.count), 12)
          : extractInteger(q.visualPrompt) ?? extractInteger(q.prompt);

      if (specCount !== null && specCount >= 1 && specCount <= 12) {
        spec.count = specCount;
        const claimedCount = extractInteger(q.prompt);
        if (claimedCount !== null) {
          const isActuallyTrue = claimedCount === specCount;
          const expectedAns = isActuallyTrue ? "Benar" : "Salah";
          q = {
            ...q,
            options: ["Benar", "Salah"],
            correctAnswer: expectedAns,
            explanation: isActuallyTrue
              ? `Benar! Jika dihitung satu per satu, pada gambar terdapat tepat ${specCount} ${objLabel}.`
              : `Salah. Jika dihitung satu per satu, pada gambar terdapat ${specCount} ${objLabel}, bukan ${claimedCount}.`,
          };
        }
      }
    } else if (
      q.format === "multiple_choice" ||
      q.format === "story_problem" ||
      q.format === "short_answer"
    ) {
      const answerNum = extractInteger(q.correctAnswer);
      const specCount =
        typeof spec.count === "number" && Number.isFinite(spec.count) && spec.count >= 1
          ? Math.min(Math.round(spec.count), 12)
          : null;

      // Utamakan menyamakan jumlah benda di gambar dengan kunci jawaban jika valid (1..12)
      if (answerNum !== null && answerNum >= 1 && answerNum <= 12) {
        spec.count = answerNum;
        if (q.format === "short_answer") {
          q = {
            ...q,
            acceptedAnswers: buildShortAcceptedAnswers(answerNum, q.acceptedAnswers, objLabel),
          };
        }
      } else if (specCount !== null) {
        const fixedCorrect = formatNumericAnswerLikeTemplate(specCount, q.correctAnswer);
        q = {
          ...q,
          correctAnswer: fixedCorrect,
          options:
            q.format === "multiple_choice" || q.format === "story_problem"
              ? ensureCorrectOptionInList(q.options, fixedCorrect, specCount, expectedOptionCount)
              : q.options,
          acceptedAnswers:
            q.format === "short_answer"
              ? buildShortAcceptedAnswers(specCount, q.acceptedAnswers, objLabel)
              : q.acceptedAnswers,
          explanation: `Jika dihitung satu per satu pada gambar, jumlahnya ada ${specCount} ${objLabel}.`,
        };
      }
    }

    return { ...q, visualSpec: spec };
  }

  // 3. Sinkronisasi VISUAL_ARITHMETIC (penjumlahan / pengurangan bergambar)
  if (spec.kind === "visual_arithmetic") {
    const detectedObj = detectObjectFromText(`${spec.iconKey ?? ""} ${combinedText}`);
    if (!spec.iconKey?.trim() && detectedObj) {
      spec.iconKey = detectedObj.iconKey;
    }
    const op = spec.operator === "-" ? "-" : "+";
    const left =
      typeof spec.leftCount === "number" && Number.isFinite(spec.leftCount)
        ? Math.min(Math.max(Math.round(spec.leftCount), 1), 10)
        : 3;
    const rawRight =
      typeof spec.rightCount === "number" && Number.isFinite(spec.rightCount)
        ? Math.min(Math.max(Math.round(spec.rightCount), 1), 10)
        : 2;
    const right = op === "-" ? Math.min(rawRight, left) : rawRight;
    const exactResult = op === "+" ? left + right : left - right;

    spec.operator = op;
    spec.leftCount = left;
    spec.rightCount = right;

    if (q.format === "true_false") {
      const eqMatch = q.prompt.match(/(?:=|adalah|hasilnya|berjumlah|ada|sisa)\s*(\d{1,2})\b/i);
      const claimed = eqMatch ? Number(eqMatch[1]) : null;
      if (claimed !== null) {
        const isTrue = claimed === exactResult;
        q = {
          ...q,
          options: ["Benar", "Salah"],
          correctAnswer: isTrue ? "Benar" : "Salah",
          explanation: isTrue
            ? `Benar! Sesuai gambar, ${left} ${op} ${right} = ${exactResult}.`
            : `Salah. Sesuai gambar, ${left} ${op} ${right} = ${exactResult}, bukan ${claimed}.`,
        };
      }
    } else if (
      q.format === "multiple_choice" ||
      q.format === "story_problem" ||
      q.format === "short_answer"
    ) {
      const answerNum = extractInteger(q.correctAnswer);
      if (answerNum !== exactResult) {
        const fixedCorrect = formatNumericAnswerLikeTemplate(exactResult, q.correctAnswer);
        q = {
          ...q,
          correctAnswer: fixedCorrect,
          options:
            q.format === "multiple_choice" || q.format === "story_problem"
              ? ensureCorrectOptionInList(q.options, fixedCorrect, exactResult, expectedOptionCount)
              : q.options,
          acceptedAnswers:
            q.format === "short_answer"
              ? buildShortAcceptedAnswers(exactResult, q.acceptedAnswers, detectedObj?.labelId)
              : q.acceptedAnswers,
          explanation: `Sesuai gambar, ${left} ${op} ${right} = ${exactResult}.`,
        };
      } else if (q.format === "short_answer") {
        q = {
          ...q,
          acceptedAnswers: buildShortAcceptedAnswers(exactResult, q.acceptedAnswers, detectedObj?.labelId),
        };
      }
    }

    return { ...q, visualSpec: spec };
  }

  // 4. Sinkronisasi FRACTION_CIRCLE & FRACTION_BAR
  if (spec.kind === "fraction_circle" || spec.kind === "fraction_bar") {
    const answerFrac = extractFraction(q.correctAnswer);
    const promptFrac = extractFraction(q.prompt);

    if (q.format === "true_false" && promptFrac) {
      const total =
        typeof spec.totalParts === "number" && spec.totalParts >= 2 && spec.totalParts <= 12
          ? Math.round(spec.totalParts)
          : promptFrac.den;
      const shaded =
        typeof spec.shadedParts === "number" && spec.shadedParts >= 0 && spec.shadedParts <= total
          ? Math.round(spec.shadedParts)
          : promptFrac.num;
      spec.totalParts = total;
      spec.shadedParts = shaded;
      const isEq = promptFrac.num * total === promptFrac.den * shaded;
      q = {
        ...q,
        options: ["Benar", "Salah"],
        correctAnswer: isEq ? "Benar" : "Salah",
        explanation: isEq
          ? `Benar! Gambar menunjukkan ${shaded} bagian diwarnai dari ${total} bagian sama besar (${shaded}/${total}).`
          : `Salah. Gambar menunjukkan ${shaded}/${total}, bukan ${promptFrac.num}/${promptFrac.den}.`,
      };
    } else if (answerFrac && answerFrac.den >= 2 && answerFrac.den <= 12) {
      const total =
        typeof spec.totalParts === "number" && spec.totalParts >= 2 && spec.totalParts <= 12
          ? Math.round(spec.totalParts)
          : null;
      const shaded =
        typeof spec.shadedParts === "number" && spec.shadedParts >= 0
          ? Math.round(spec.shadedParts)
          : null;

      if (total === null || shaded === null || answerFrac.num * total !== answerFrac.den * shaded) {
        spec.totalParts = answerFrac.den;
        spec.shadedParts = answerFrac.num;
      }
    }

    return { ...q, visualSpec: spec };
  }

  // 5. Sinkronisasi ANALOG_CLOCK
  if (spec.kind === "analog_clock") {
    const answerTime = extractClockTime(q.correctAnswer);
    const promptTime = extractClockTime(q.prompt);

    if (q.format === "true_false" && promptTime) {
      const hour =
        typeof spec.hour === "number" && spec.hour >= 1 && spec.hour <= 12
          ? Math.round(spec.hour)
          : promptTime.hour;
      const minute =
        typeof spec.minute === "number" && spec.minute >= 0 && spec.minute <= 59
          ? Math.round(spec.minute)
          : promptTime.minute;
      spec.hour = hour;
      spec.minute = minute;
      const isSame = hour % 12 === promptTime.hour % 12 && minute === promptTime.minute;
      const hh = String(hour).padStart(2, "0");
      const mm = String(minute).padStart(2, "0");
      q = {
        ...q,
        options: ["Benar", "Salah"],
        correctAnswer: isSame ? "Benar" : "Salah",
        explanation: isSame
          ? `Benar! Jarum jam pada gambar menunjukkan pukul ${hh}.${mm}.`
          : `Salah. Jarum jam pada gambar menunjukkan pukul ${hh}.${mm}.`,
      };
    } else if (answerTime) {
      if (
        typeof spec.hour !== "number" ||
        typeof spec.minute !== "number" ||
        spec.hour % 12 !== answerTime.hour % 12 ||
        spec.minute !== answerTime.minute
      ) {
        spec.hour = answerTime.hour;
        spec.minute = answerTime.minute;
      }
    }

    return { ...q, visualSpec: spec };
  }

  // 6. Sinkronisasi ELECTRIC_CIRCUIT
  if (spec.kind === "electric_circuit") {
    const promptLower = q.prompt.toLowerCase();
    const ansLower = q.correctAnswer.toLowerCase();

    if (promptLower.includes("jenis rangkaian")) {
      if (ansLower.includes("paralel")) spec.circuitType = "parallel";
      else if (ansLower.includes("campuran")) spec.circuitType = "mixed";
      else if (ansLower.includes("seri")) spec.circuitType = "series";
    }

    if (promptLower.includes("s2 dibuka") || promptLower.includes("s2 terbuka")) {
      spec.switchState = "s2_open";
    } else if (
      promptLower.includes("s1 dibuka") ||
      promptLower.includes("s1 terbuka") ||
      promptLower.includes("saklar dibuka") ||
      promptLower.includes("saklar terbuka")
    ) {
      spec.switchState = "s1_open";
    } else if (promptLower.includes("saklar utama dibuka") || promptLower.includes("saklar s dibuka")) {
      spec.switchState = "main_open";
    }

    if (
      promptLower.includes("lampu mana") ||
      promptLower.includes("apa yang terjadi") ||
      promptLower.includes("tetap menyala") ||
      promptLower.includes("ikut padam")
    ) {
      spec.showPowerState = false;
    }

    // Verifikasi fisika Benar/Salah untuk rangkaian seri & paralel
    if (q.format === "true_false") {
      const cType = spec.circuitType || "series";
      const sState = spec.switchState || "all_closed";

      if (cType === "series" && (sState === "s1_open" || sState === "main_open")) {
        if (
          promptLower.includes("semua lampu padam") ||
          promptLower.includes("kedua lampu") && promptLower.includes("padam") ||
          promptLower.includes("l1 dan l2") && promptLower.includes("padam")
        ) {
          q = { ...q, options: ["Benar", "Salah"], correctAnswer: "Benar" };
        } else if (promptLower.includes("tetap menyala") || promptLower.includes("masih menyala")) {
          q = {
            ...q,
            options: ["Benar", "Salah"],
            correctAnswer: "Salah",
            explanation:
              "Salah. Pada rangkaian seri hanya ada satu jalur arus, sehingga jika saklar dibuka maka semua lampu ikut padam.",
          };
        }
      } else if (cType === "parallel" && sState === "s1_open") {
        if (promptLower.includes("semua lampu padam") || promptLower.includes("semua lampu mati")) {
          q = {
            ...q,
            options: ["Benar", "Salah"],
            correctAnswer: "Salah",
            explanation:
              "Salah. Pada rangkaian paralel, membuka S1 hanya memutus cabang L1, sedangkan lampu L2 pada cabang lain tetap menyala.",
          };
        }
      }
    }

    return { ...q, visualSpec: spec };
  }

  return { ...q, visualSpec: spec };
}
