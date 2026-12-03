import { runStructuredAgent } from "@/lib/gemini";
import { getSupabaseServerClient } from "@/lib/supabase";
import { sanitizeInlineSvg } from "@/lib/svg-sanitizer";
import { normalizeSvgSlug } from "@/lib/svg-bank";
import {
  buildScopeKey,
  getRegulationLabel,
  getSubjectMeta,
  getTrackDisplayLabel,
} from "@/lib/curriculum-catalog";
import {
  getAvailableObjectives,
  getCachedSyllabus,
  matchObjectivesByTopicHint,
} from "@/lib/curriculum-cache";
import { resolveHybridVisual } from "@/lib/agents/visual-engine";
import { verifyAndReconcileVisualQuestion } from "@/lib/agents/visual-verifier";
import {
  AGENT_1_SYLLABUS_PROMPT,
  AGENT_2_MATERIAL_PROMPT,
  AGENT_3_QUESTION_PROMPT,
  buildAgent4EvaluatorPrompt,
  buildAgent6AuditorPrompt,
  getDomainIsolationGuidance,
  getGradeCognitiveProfile,
} from "@/lib/agents/prompts";
import {
  auditorAgentSchema,
  evaluatorAgentSchema,
  materialAgentSchema,
  questionGeneratorSchema,
  syllabusAgentSchema,
} from "@/lib/agents/schemas";
import type {
  AdaptiveFeedbackBundle,
  DeterministicGradeItem,
  EvaluationReportOutput,
  GeneratedQuestion,
  GradeLevel,
  MaterialOutput,
  QuestionAuditItem,
  QuestionAuditOutput,
  QuestionBankOutput,
  QuizQuestionWithVisual,
  QuizSessionPayload,
  SchoolTrack,
  SubjectName,
  SyllabusOutput,
  VisualIllustration,
} from "@/types/agents";

function resolveScopedFeedback(
  previousFeedback: AdaptiveFeedbackBundle | undefined,
  schoolTrack: SchoolTrack,
  grade: GradeLevel,
  subject: SubjectName
): AdaptiveFeedbackBundle | undefined {
  if (!previousFeedback) return undefined;
  const activeScopeKey = buildScopeKey(schoolTrack, grade, subject);
  if (previousFeedback.scopeKey && previousFeedback.scopeKey !== activeScopeKey) {
    return undefined;
  }
  return previousFeedback;
}

// ============================================================================
// AGENT 1: SYLLABUS COLLECTOR
// ============================================================================
export async function runAgent1Syllabus(params: {
  schoolTrack?: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  topicHint?: string;
  selectedTpCodes?: string[];
  sessionNumber: number;
  previousFeedback?: AdaptiveFeedbackBundle;
}): Promise<SyllabusOutput> {
  const { grade, subject, topicHint, selectedTpCodes, sessionNumber } = params;
  const schoolTrack: SchoolTrack = params.schoolTrack ?? "SD";
  const previousFeedback = resolveScopedFeedback(
    params.previousFeedback,
    schoolTrack,
    grade,
    subject
  );
  const cleanTpCodes = Array.isArray(selectedTpCodes)
    ? selectedTpCodes.map((c) => c.trim()).filter(Boolean)
    : [];

  // Gunakan peta Kurikulum Merdeka SD/MI lokal (0ms) untuk sesi standar atau TP spesifik terpilih tanpa topik bebas.
  if (!topicHint?.trim() && !previousFeedback) {
    return getCachedSyllabus(grade, subject, cleanTpCodes, schoolTrack);
  }

  const cognitiveProfile = getGradeCognitiveProfile(grade, schoolTrack);
  const domainIsolationGuidance = getDomainIsolationGuidance({
    schoolTrack,
    grade,
    subject,
  });
  const selectedPreset =
    cleanTpCodes.length > 0
      ? getCachedSyllabus(grade, subject, cleanTpCodes, schoolTrack)
      : null;
  const matchedByHint =
    cleanTpCodes.length === 0 && topicHint?.trim()
      ? matchObjectivesByTopicHint(grade, subject, topicHint)
      : [];
  const referenceObjectives =
    selectedPreset?.learningObjectives ??
    (matchedByHint.length > 0 ? matchedByHint : getAvailableObjectives(grade, subject));

  const agent1Prompt = JSON.stringify({
    schoolTrack,
    trackLabel: getTrackDisplayLabel(schoolTrack),
    regulation: getRegulationLabel(schoolTrack, subject),
    grade,
    subject,
    topicHint:
      topicHint?.trim() ||
      selectedPreset?.mainTopic ||
      "Topik inti semester berjalan yang paling relevan",
    selectedLearningObjectives:
      selectedPreset?.learningObjectives ?? (matchedByHint.length > 0 ? matchedByHint : null),
    phaseReferenceObjectives: referenceObjectives,
    sessionNumber,
    cognitiveProfile,
    domainIsolationGuidance,
    adaptiveContextFromAgent4: previousFeedback
      ? {
          mode: previousFeedback.feedbackForAgent2.mode,
          focusSubtopics: previousFeedback.feedbackForAgent2.focusSubtopics,
          targetCompetencies: previousFeedback.feedbackForAgent3.targetCompetencies,
        }
      : null,
  });

  const result = await runStructuredAgent<SyllabusOutput>({
    systemInstruction: AGENT_1_SYLLABUS_PROMPT,
    userPrompt: `Petakan silabus ${getRegulationLabel(schoolTrack, subject)}:\n${agent1Prompt}`,
    responseSchema: syllabusAgentSchema,
    temperature: 0.3,
    timeoutMs: 22_000,
  });

  return {
    ...result,
    schoolTrack,
    grade,
    subject,
  };
}

// ============================================================================
// AGENT 2: MATERIAL RESEARCHER (MENERIMA FEEDBACK AGENT 4)
// ============================================================================
export async function runAgent2Material(params: {
  schoolTrack?: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  syllabus: SyllabusOutput;
  previousFeedback?: AdaptiveFeedbackBundle;
}): Promise<MaterialOutput> {
  const { grade, subject, syllabus } = params;
  const schoolTrack: SchoolTrack = params.schoolTrack ?? syllabus.schoolTrack ?? "SD";
  const previousFeedback = resolveScopedFeedback(
    params.previousFeedback,
    schoolTrack,
    grade,
    subject
  );
  const cognitiveProfile = getGradeCognitiveProfile(grade, schoolTrack);
  const domainIsolationGuidance = getDomainIsolationGuidance({
    schoolTrack,
    grade,
    subject,
  });

  const agent2Prompt = JSON.stringify({
    schoolTrack,
    trackLabel: getTrackDisplayLabel(schoolTrack),
    grade,
    subject,
    cognitiveProfile,
    domainIsolationGuidance,
    syllabusFromAgent1: syllabus,
    feedbackFromAgent4: previousFeedback?.feedbackForAgent2 ?? null,
  });

  return runStructuredAgent<MaterialOutput>({
    systemInstruction: AGENT_2_MATERIAL_PROMPT,
    userPrompt: `Susun rangkuman materi ringkas ramah anak (maksimal 3 poin):\n${agent2Prompt}`,
    responseSchema: materialAgentSchema,
    temperature: 0.45,
    timeoutMs: 22_000,
  });
}

function stripOptionLetterPrefix(text: string): string {
  return text.replace(/^\s*[A-E][.)]\s+/i, "").trim();
}

function normalizeSingleQuestion(q: GeneratedQuestion, grade: GradeLevel): GeneratedQuestion {
  const rawCleanOptions = Array.isArray(q.options)
    ? Array.from(
        new Set(
          q.options
            .map((o) => (typeof o === "string" ? o.trim() : ""))
            .filter(Boolean)
        )
      )
    : [];
  const allHaveLetterPrefix =
    rawCleanOptions.length >= 2 &&
    rawCleanOptions.every((o) => /^\s*[A-E][.)]\s+/i.test(o));
  const cleanOptions = allHaveLetterPrefix
    ? Array.from(new Set(rawCleanOptions.map(stripOptionLetterPrefix).filter(Boolean)))
    : rawCleanOptions;

  if (q.format === "true_false") {
    return {
      ...q,
      options: ["Benar", "Salah"],
      correctAnswer:
        q.correctAnswer?.trim().toLowerCase() === "salah" ? "Salah" : "Benar",
    };
  }

  if (q.format === "multiple_choice" || q.format === "story_problem") {
    if (cleanOptions.length >= 2) {
      const rawAnswerTrimmed = q.correctAnswer?.trim() || cleanOptions[0];
      const answerTrimmed = allHaveLetterPrefix
        ? stripOptionLetterPrefix(rawAnswerTrimmed)
        : rawAnswerTrimmed;
      const existsInOptions = cleanOptions.some(
        (opt) => opt.toLowerCase() === answerTrimmed.toLowerCase()
      );
      const finalOptions = existsInOptions
        ? cleanOptions
        : [...cleanOptions.slice(0, grade <= 2 ? 2 : 3), answerTrimmed];
      const matchedExact =
        finalOptions.find(
          (opt) => opt.toLowerCase() === answerTrimmed.toLowerCase()
        ) ?? answerTrimmed;

      return {
        ...q,
        options: finalOptions,
        correctAnswer: matchedExact,
      };
    }
    return {
      ...q,
      options: undefined,
    };
  }

  if (q.format === "matching") {
    const cleanPairs = Array.isArray(q.matchingPairs)
      ? q.matchingPairs.filter((p) => p?.left?.trim() && p?.right?.trim())
      : [];
    if (cleanPairs.length < 2) {
      return {
        ...q,
        format: "short_answer",
        matchingPairs: undefined,
      };
    }
    return {
      ...q,
      matchingPairs: cleanPairs,
      correctAnswer: "MATCHED",
    };
  }

  return q;
}

// ============================================================================
// AGENT 3: QUESTION GENERATOR (MENERIMA FEEDBACK AGENT 4 + ROTASI VARIASI ALAMI)
// ============================================================================
function getSubjectScenarioThemes(subject: SubjectName): string[] {
  if (subject === "IPAS") {
    return [
      "Pengamatan Ekosistem Sawah & Perairan Desa",
      "Eksplorasi Kebun Buah & Pekarangan Sekolah",
      "Percobaan Sains Sederhana di Rumah & Kelas",
      "Pengamatan Hutan Kecil, Taman Kota, & Kolam Ikan",
      "Pengamatan Pesisir Pantai, Cuaca, & Alam Sekitar",
      "Kunjungan Edukatif ke Kebun Raya & Cagar Alam",
    ];
  }
  if (subject === "Matematika") {
    return [
      "Belanja Hemat di Koperasi & Kantin Sekolah",
      "Menghitung Buah & Jajanan di Pasar Tradisional",
      "Membuat Kue & Mengukur Bahan di Dapur Keluarga",
      "Jadwal Perjalanan Kereta Api & Liburan Sekolah",
      "Panen Sayur & Buah di Kebun Kakek",
      "Persiapan Lomba & Menghias Kelas",
    ];
  }
  if (subject === "PJOK") {
    return [
      "Latihan Pemanasan & Lari di Lapangan Sekolah",
      "Senam Pagi & Kebugaran Jasmani Bersama",
      "Permainan Bola & Olahraga Tradisional di Halaman",
      "Pekan Olahraga Sekolah & Sportivitas Tim",
    ];
  }
  if (
    subject === "Seni Rupa" ||
    subject === "Seni Musik" ||
    subject === "Seni Tari" ||
    subject === "Seni Teater"
  ) {
    return [
      "Persiapan Pentas Seni & Pameran Karya Sekolah",
      "Latihan di Sanggar Seni & Ruang Kelas Kreatif",
      "Festival Budaya Nusantara di Lingkungan Sekolah",
    ];
  }
  if (RELIGION_TEXT_HEAVY_SUBJECTS.has(subject) || subject === "Bahasa Arab") {
    return [
      "Kegiatan Belajar & Ibadah Sehari-hari di Rumah dan Sekolah",
      "Kebiasaan Santun Bersama Keluarga, Guru, dan Teman",
      "Diskusi Kelompok & Belajar di Ruang Kelas / Perpustakaan",
    ];
  }
  return [
    "Kegiatan Belajar di Kelas & Perpustakaan Sekolah",
    "Kerja Bakti & Gotong Royong di Lingkungan RT",
    "Liburan Keluarga & Mengenal Budaya Nusantara",
    "Persiapan Lomba Hari Kemerdekaan di Sekolah",
    "Klub Baca & Persahabatan di Sekolah",
  ];
}

const QUESTION_ANGLE_SETS = [
  [
    "prediksi sebab-akibat ('apa yang terjadi jika...')",
    "detektif cilik (temukan kesalahan jawaban teman)",
    "perbandingan dua situasi konkret",
    "membaca diagram/ilustrasi langsung",
  ],
  [
    "tebak konsep dari 2-3 petunjuk ciri ('Aku adalah...')",
    "aplikasi kehidupan sehari-hari anak Indonesia",
    "urutan langkah/proses logis",
    "pernyataan jebakan miskonsepsi ringan (Benar/Salah)",
  ],
  [
    "memilih strategi/solusi paling tepat di situasi nyata",
    "menghubungkan benda/konsep dengan fungsinya (menjodohkan)",
    "analisis pola/data sederhana dari gambar atau tabel",
    "studi kasus singkat dengan angka/nama baru",
  ],
];

const RELIGION_TEXT_HEAVY_SUBJECTS = new Set<SubjectName>([
  "Pendidikan Agama Islam",
  "Pendidikan Agama Kristen",
  "Pendidikan Agama Katolik",
  "Pendidikan Agama Hindu",
  "Pendidikan Agama Buddha",
  "Pendidikan Agama Khonghucu",
  "Al-Qur'an Hadis",
  "Akidah Akhlak",
  "Fikih",
  "SKI",
]);

function computeTargetVisualCount(
  subject: SubjectName,
  grade: GradeLevel,
  questionCount: number
): number {
  if (RELIGION_TEXT_HEAVY_SUBJECTS.has(subject)) {
    return Math.min(2, Math.max(1, Math.floor(questionCount * 0.25)));
  }
  if (subject === "Bahasa Indonesia" || subject === "Pendidikan Pancasila") {
    return Math.min(questionCount, Math.max(2, Math.ceil(questionCount * 0.45)));
  }
  if (grade <= 2 && subject === "Matematika") {
    return Math.min(questionCount, Math.max(3, Math.ceil(questionCount * 0.75)));
  }
  return Math.min(questionCount, Math.max(3, Math.ceil(questionCount * 0.65)));
}

export async function runAgent3Questions(params: {
  schoolTrack?: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  questionCount: number;
  sessionNumber: number;
  syllabus: SyllabusOutput;
  material: MaterialOutput;
  previousFeedback?: AdaptiveFeedbackBundle;
  recentQuestionPrompts?: string[];
  variationSeed?: number;
}): Promise<QuestionBankOutput> {
  const {
    grade,
    subject,
    questionCount,
    sessionNumber,
    syllabus,
    material,
    recentQuestionPrompts = [],
    variationSeed,
  } = params;
  const schoolTrack: SchoolTrack = params.schoolTrack ?? syllabus.schoolTrack ?? "SD";
  const previousFeedback = resolveScopedFeedback(
    params.previousFeedback,
    schoolTrack,
    grade,
    subject
  );
  const cognitiveProfile = getGradeCognitiveProfile(grade, schoolTrack);
  const domainIsolationGuidance = getDomainIsolationGuidance({
    schoolTrack,
    grade,
    subject,
  });
  const subjectMeta = getSubjectMeta(subject);
  const clampedCount = Math.min(Math.max(questionCount, 4), 10);

  const seed = Number.isFinite(variationSeed)
    ? Math.abs(Math.floor(variationSeed!))
    : Date.now();
  const subjectThemes = getSubjectScenarioThemes(subject);
  const themeIndex = (seed + sessionNumber * 7) % subjectThemes.length;
  const angleIndex = (seed + sessionNumber) % QUESTION_ANGLE_SETS.length;
  const freshScenarioTheme = subjectThemes[themeIndex];
  const recommendedAngles = QUESTION_ANGLE_SETS[angleIndex];
  const targetVisualCount = computeTargetVisualCount(subject, grade, clampedCount);
  const avoidList = recentQuestionPrompts
    .map((p) => String(p).trim().slice(0, 140))
    .filter(Boolean)
    .slice(0, 16);

  const agent3Prompt = JSON.stringify({
    schoolTrack,
    trackLabel: getTrackDisplayLabel(schoolTrack),
    grade,
    subject,
    requestedQuestionCount: clampedCount,
    sessionNumber,
    variationNonce: `${seed % 100000}-S${sessionNumber}`,
    freshScenarioTheme,
    recommendedQuestionAngles: recommendedAngles,
    targetVisualQuestionCount: targetVisualCount,
    avoidRepeatingQuestions: avoidList,
    cognitiveProfile,
    domainIsolationGuidance,
    syllabusFromAgent1: syllabus,
    materialFromAgent2: material,
    feedbackFromAgent4: previousFeedback?.feedbackForAgent3 ?? null,
  });

  const arabicRuleNote = subjectMeta?.forbidArabicShortAnswer
    ? " WAJIB: untuk soal berbahasa Arab/Al-Qur'an, JANGAN meminta siswa mengetik huruf Arab pada short_answer (pakai multiple_choice/matching untuk teks Arab, atau short_answer khusus arti Indonesia/transliterasi Latin)."
    : "";

  const visualQuotaNote = ` WAJIB: buat sekitar ${targetVisualCount} dari ${clampedCount} soal memiliki needsVisual = true dengan visualSpec yang akurat dan menyenangkan agar anak tidak bosan.`;
  const sanityNote =
    " WAJIB AKAL SEHAT DUNIA NYATA: setiap latar cerita harus 100% alami sesuai habitat/konteks aslinya (contoh: rantai makanan/ekosistem HARUS di sawah, kebun, hutan, kolam, atau laut; DILARANG menaruh ekosistem alami di lapak pasar atau toko buah!). Pakai freshScenarioTheme hanya bila benar-benar nyambung dengan topiknya.";
  const antiRepeatNote =
    avoidList.length > 0
      ? ` WAJIB ANTI-PENGULANGAN: sudah ada ${avoidList.length} soal sebelumnya di avoidRepeatingQuestions; buat angka, nama tokoh, skenario, pasangan menjodohkan, dan sudut pandang yang BENAR-BENAR BARU (inspirasi latar: "${freshScenarioTheme}").`
      : ` Gunakan variasi sudut pandang segar (inspirasi latar alami: "${freshScenarioTheme}") dan nama tokoh anak Indonesia yang beragam.`;

  const formatInstruction =
    grade === 1
      ? `Buat tepat ${clampedCount} soal SANGAT SEDERHANA khusus anak Kelas 1 ${schoolTrack} (kalimat 5-8 kata, tanpa soal cerita panjang, opsi singkat 1-3 kata). Gunakan banyak gambar konkret (visual_arithmetic, counting_grid, shape, icon_illustration) agar anak senang belajar. Pilih 2-3 format paling ramah pemula (multiple_choice tepat 3 opsi, true_false, matching tepat 3 pasang singkat, atau short_answer angka/1 kata sederhana).${visualQuotaNote}${sanityNote}${antiRepeatNote}${arabicRuleNote}`
      : `Buat tepat ${clampedCount} soal interaktif yang luwes, bervariasi, dan tidak monoton sesuai profil ${schoolTrack} Kelas ${grade}, aturan isolasi domain, dan feedback Agent 4 (kombinasikan 3-4 format alami serta ragam sudut pandang dari recommendedQuestionAngles). PASTIKAN semua soal multiple_choice dan story_problem memiliki array options berisi ${grade <= 2 ? 3 : 4} pilihan jawaban yang tidak kosong.${visualQuotaNote}${sanityNote}${antiRepeatNote}${arabicRuleNote}`;

  const rawBank = await runStructuredAgent<QuestionBankOutput>({
    systemInstruction: AGENT_3_QUESTION_PROMPT,
    userPrompt: `${formatInstruction}\n${agent3Prompt}`,
    responseSchema: questionGeneratorSchema,
    temperature: 0.72,
    timeoutMs: clampedCount >= 8 ? 38_000 : 28_000,
  });

  const normalizedQuestions: GeneratedQuestion[] = rawBank.questions.map((q) =>
    normalizeSingleQuestion(q, grade)
  );

  const verifiedQuestions = normalizedQuestions.map((q) =>
    verifyAndReconcileVisualQuestion(q, grade)
  );

  return {
    ...rawBank,
    questions: verifiedQuestions,
  };
}

// ============================================================================
// AGENT 6: QUESTION QUALITY, LOGIC & CURRICULUM AUDITOR
// Memeriksa logika, isolasi jalur SD/MI, kejelasan, sensitivitas visual, dan
// relevansi draf soal Agent 3 sebelum disajikan ke siswa dan sebelum Agent 5.
// ============================================================================
export function applyAgent6AuditRevisions(
  questions: GeneratedQuestion[],
  auditItems: QuestionAuditItem[],
  grade: GradeLevel
): { questions: GeneratedQuestion[]; revisedCount: number } {
  const revisionMap = new Map<string, QuestionAuditItem>();
  for (const item of auditItems) {
    if (item?.id_soal && item.status === "REVISI" && item.perbaikan_soal) {
      revisionMap.set(item.id_soal.trim(), item);
    }
  }

  let revisedCount = 0;
  const audited = questions.map((original) => {
    const rev = revisionMap.get(original.id);
    if (!rev?.perbaikan_soal) {
      return verifyAndReconcileVisualQuestion(normalizeSingleQuestion(original, grade), grade);
    }

    const patch = rev.perbaikan_soal;
    const merged: GeneratedQuestion = {
      ...original,
      prompt: patch.prompt?.trim() ? patch.prompt.trim() : original.prompt,
      storyContext:
        patch.storyContext !== undefined ? patch.storyContext : original.storyContext,
      options:
        Array.isArray(patch.options) && patch.options.length >= 2
          ? patch.options
          : original.options,
      correctAnswer: patch.correctAnswer?.trim()
        ? patch.correctAnswer.trim()
        : original.correctAnswer,
      acceptedAnswers:
        Array.isArray(patch.acceptedAnswers) && patch.acceptedAnswers.length > 0
          ? patch.acceptedAnswers
          : original.acceptedAnswers,
      matchingPairs:
        Array.isArray(patch.matchingPairs) && patch.matchingPairs.length >= 2
          ? patch.matchingPairs
          : original.matchingPairs,
      hint: patch.hint?.trim() ? patch.hint.trim() : original.hint,
      explanation: patch.explanation?.trim()
        ? patch.explanation.trim()
        : original.explanation,
      needsVisual:
        typeof patch.needsVisual === "boolean" ? patch.needsVisual : original.needsVisual,
      visualPrompt:
        patch.visualPrompt !== undefined ? patch.visualPrompt : original.visualPrompt,
      visualSpec: patch.visualSpec ? patch.visualSpec : original.visualSpec,
    };

    revisedCount += 1;
    return verifyAndReconcileVisualQuestion(normalizeSingleQuestion(merged, grade), grade);
  });

  return { questions: audited, revisedCount };
}

export async function runAgent6QualityAuditor(params: {
  schoolTrack?: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  syllabus: SyllabusOutput;
  questions: GeneratedQuestion[];
}): Promise<{
  questions: GeneratedQuestion[];
  auditItems: QuestionAuditItem[];
  revisedCount: number;
}> {
  const { grade, subject, syllabus, questions } = params;
  const schoolTrack: SchoolTrack = params.schoolTrack ?? syllabus.schoolTrack ?? "SD";
  if (!Array.isArray(questions) || questions.length === 0) {
    return { questions: [], auditItems: [], revisedCount: 0 };
  }

  const activeFormats = Array.from(new Set(questions.map((q) => q.format)));
  const systemInstruction = buildAgent6AuditorPrompt({
    schoolTrack,
    grade,
    subject,
    formats: activeFormats,
  });

  const auditPayload = JSON.stringify({
    schoolTrack,
    grade,
    subject,
    mainTopic: syllabus.mainTopic,
    learningObjectives: syllabus.learningObjectives,
    draftQuestions: questions,
  });

  const rawAudit = await runStructuredAgent<QuestionAuditOutput>({
    systemInstruction,
    userPrompt: `Audit seluruh draf soal berikut secara tegas, akurat, dan ringkas (cek juga isolasi jalur ${schoolTrack}, sub-mapel ${subject}, sensitivitas visual, dan ramah keyboard HP Android). Beri status LOLOS atau REVISI per id_soal, dan isi perbaikan_soal secara lengkap untuk setiap soal yang REVISI:\n${auditPayload}`,
    responseSchema: auditorAgentSchema,
    temperature: 0.2,
    timeoutMs: 28_000,
  });

  const auditItems = Array.isArray(rawAudit.auditItems) ? rawAudit.auditItems : [];
  const { questions: auditedQuestions, revisedCount } = applyAgent6AuditRevisions(
    questions,
    auditItems,
    grade
  );

  return {
    questions: auditedQuestions,
    auditItems,
    revisedCount,
  };
}

// ============================================================================
// AGENT 5: HYBRID VISUAL ILLUSTRATOR
// ============================================================================
const DETERMINISTIC_VISUAL_KINDS = new Set([
  "electric_circuit",
  "plant_parts",
  "visual_arithmetic",
  "counting_grid",
  "icon_illustration",
  "bar_chart",
  "fraction_circle",
  "fraction_bar",
  "shape",
  "analog_clock",
]);

async function persistGeneratedSvgsToSupabase(params: {
  visuals: VisualIllustration[];
  questions: GeneratedQuestion[];
  subject: SubjectName;
  grade: GradeLevel;
}): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return;

  const questionMap = new Map(params.questions.map((q) => [q.id, q]));
  const rows: {
    slug: string;
    title: string;
    subject: string;
    grade: number;
    tags: string[];
    svg_code: string;
    updated_at: string;
  }[] = [];
  const seenSlugs = new Set<string>();

  for (const vis of params.visuals) {
    if (!vis.svgCode) continue;
    const cleanSvg = sanitizeInlineSvg(vis.svgCode);
    if (!cleanSvg) continue;

    const q = questionMap.get(vis.questionId);
    const kind = q?.visualSpec?.kind || vis.sourceType;
    const rawTitle = (
      vis.caption?.trim() ||
      q?.visualSpec?.caption?.trim() ||
      q?.competencyName?.trim() ||
      `Ilustrasi ${params.subject} Kelas ${params.grade}`
    ).slice(0, 90);

    const baseSlug = normalizeSvgSlug(
      `${params.subject}-k${params.grade}-${kind}-${rawTitle}`
    ).slice(0, 64);
    if (!baseSlug || baseSlug.length < 4 || seenSlugs.has(baseSlug)) continue;
    seenSlugs.add(baseSlug);

    const tags = Array.from(
      new Set(
        [
          normalizeSvgSlug(params.subject),
          `kelas-${params.grade}`,
          normalizeSvgSlug(kind),
          vis.sourceType === "custom_svg" ? "ai-svg" : "diagram-svg",
          ...(q?.competencyName
            ? normalizeSvgSlug(q.competencyName)
                .split("-")
                .filter((t) => t.length >= 4)
                .slice(0, 3)
            : []),
        ].filter(Boolean)
      )
    );

    rows.push({
      slug: baseSlug,
      title: rawTitle,
      subject: params.subject,
      grade: params.grade,
      tags,
      svg_code: cleanSvg,
      updated_at: new Date().toISOString(),
    });
  }

  if (rows.length === 0) return;

  try {
    await Promise.race([
      supabase.from("svg_illustrations").upsert(rows, { onConflict: "slug" }),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]);
  } catch {
    // Jangan pernah gagalkan penampilan gambar siswa jika arsip Supabase sedang sibuk
  }
}

export async function runAgent5Visuals(params: {
  schoolTrack?: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  questions: GeneratedQuestion[];
}): Promise<VisualIllustration[]> {
  const { grade, subject, questions } = params;
  const schoolTrack: SchoolTrack = params.schoolTrack ?? "SD";

  const reconciled = questions.map((q) => verifyAndReconcileVisualQuestion(q, grade));
  const targets = reconciled.filter(
    (q) =>
      q.needsVisual === true &&
      (Boolean(q.visualSpec) || Boolean(q.visualPrompt?.trim()))
  );

  if (targets.length === 0) return [];

  let customSvgBudget = 5;
  const visualResults = await Promise.allSettled(
    targets.map((q) => {
      const kind = q.visualSpec?.kind;
      const isDeterministic = kind ? DETERMINISTIC_VISUAL_KINDS.has(kind) : false;
      const allowCustomSvgFallback = isDeterministic ? true : customSvgBudget > 0;
      if (!isDeterministic && customSvgBudget > 0) {
        customSvgBudget -= 1;
      }
      return resolveHybridVisual(q, {
        schoolTrack,
        grade,
        subject,
        allowCustomSvgFallback,
      });
    })
  );

  const visuals: VisualIllustration[] = [];
  for (const settled of visualResults) {
    if (settled.status === "fulfilled" && settled.value) {
      visuals.push(settled.value);
    }
  }

  // Simpan otomatis ilustrasi SVG yang baru dibuat ke tabel svg_illustrations Supabase
  await persistGeneratedSvgsToSupabase({
    visuals,
    questions: reconciled,
    subject,
    grade,
  });

  return visuals;
}

// ============================================================================
// FULL PIPELINE HELPER (UNTUK ENDPOINT TUNGGAL /api/quiz/generate)
// ============================================================================
interface OrchestrateQuizParams {
  schoolTrack?: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  topicHint?: string;
  selectedTpCodes?: string[];
  questionCount: number;
  sessionNumber: number;
  previousFeedback?: AdaptiveFeedbackBundle;
}

export async function orchestrateQuizGeneration(
  params: OrchestrateQuizParams
): Promise<QuizSessionPayload> {
  const startTime = Date.now();
  const {
    grade,
    subject,
    topicHint,
    selectedTpCodes,
    questionCount,
    sessionNumber,
  } = params;
  const schoolTrack: SchoolTrack = params.schoolTrack ?? "SD";
  const scopeKey = buildScopeKey(schoolTrack, grade, subject);
  const previousFeedback = resolveScopedFeedback(
    params.previousFeedback,
    schoolTrack,
    grade,
    subject
  );

  const syllabus = await runAgent1Syllabus({
    schoolTrack,
    grade,
    subject,
    topicHint,
    selectedTpCodes,
    sessionNumber,
    previousFeedback,
  });

  const material = await runAgent2Material({
    schoolTrack,
    grade,
    subject,
    syllabus,
    previousFeedback,
  });

  const questionBank = await runAgent3Questions({
    schoolTrack,
    grade,
    subject,
    questionCount,
    sessionNumber,
    syllabus,
    material,
    previousFeedback,
  });

  let auditedQuestions = questionBank.questions;
  let auditedCount = 0;
  let revisedCount = 0;
  try {
    const auditResult = await runAgent6QualityAuditor({
      schoolTrack,
      grade,
      subject,
      syllabus,
      questions: questionBank.questions,
    });
    auditedQuestions = auditResult.questions;
    auditedCount = auditResult.auditItems.length;
    revisedCount = auditResult.revisedCount;
  } catch (auditErr) {
    console.warn("[Agent 6] Audit dilewati karena error sementara:", auditErr);
  }

  const questionsNeedingVisual = auditedQuestions.filter(
    (q) =>
      q.needsVisual === true &&
      (Boolean(q.visualSpec) || Boolean(q.visualPrompt?.trim()))
  );

  const visuals = await runAgent5Visuals({
    schoolTrack,
    grade,
    subject,
    questions: auditedQuestions,
  });
  const visualMap = new Map(visuals.map((v) => [v.questionId, v]));

  const enrichedQuestions: QuizQuestionWithVisual[] = auditedQuestions.map((q) => {
    const illustration = visualMap.get(q.id);
    return illustration
      ? { ...q, illustration }
      : { ...q, needsVisual: false, illustration: undefined };
  });

  return {
    sessionId: `sesi-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sessionNumber,
    schoolTrack,
    grade,
    subject,
    scopeKey,
    isDemoMode: false,
    syllabus,
    material,
    adaptiveStrategyUsed: questionBank.adaptiveStrategyUsed,
    questions: enrichedQuestions,
    telemetry: {
      visualsRequested: questionsNeedingVisual.length,
      visualsGenerated: visuals.length,
      generationTimeMs: Date.now() - startTime,
      auditedCount,
      revisedCount,
    },
  };
}

// ============================================================================
// AGENT 4: EVALUATOR & LEARNING ANALYST (MENGHASILKAN FEEDBACK LOOP)
// ============================================================================
interface OrchestrateEvaluationParams {
  schoolTrack?: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  sessionNumber: number;
  syllabus: SyllabusOutput;
  questions: GeneratedQuestion[];
  deterministicGrades: DeterministicGradeItem[];
  score: number;
  correctCount: number;
}

export async function orchestrateEvaluation(
  params: OrchestrateEvaluationParams
): Promise<EvaluationReportOutput> {
  const {
    grade,
    subject,
    sessionNumber,
    syllabus,
    deterministicGrades,
    score,
    correctCount,
  } = params;
  const schoolTrack: SchoolTrack = params.schoolTrack ?? syllabus.schoolTrack ?? "SD";

  const cognitiveProfile = getGradeCognitiveProfile(grade, schoolTrack);

  // Jangan kirim isCorrect=false ataupun angka heuristik kasar ke Agent 4 untuk soal terbuka,
  // agar Agent 4 tidak ikut-ikutan memberi 0% sebelum membaca makna jawaban siswa secara adil.
  const objectiveItems = deterministicGrades.filter((item) => !item.needsSemanticEvaluation);
  const pendingSemanticCount = deterministicGrades.length - objectiveItems.length;
  const objectiveOnlyCorrectCount = objectiveItems.filter(
    (item) => item.creditPercent === 100
  ).length;

  const gradedAnswersForAgent4 = deterministicGrades.map((item) =>
    item.needsSemanticEvaluation
      ? {
          ...item,
          isCorrect: null,
          creditPercent: null,
          status: "pending_semantic_evaluation",
        }
      : item
  );

  const agent4Prompt = JSON.stringify({
    schoolTrack,
    trackLabel: getTrackDisplayLabel(schoolTrack),
    grade,
    subject,
    sessionNumber,
    cognitiveProfile,
    syllabusSummary: {
      mainTopic: syllabus.mainTopic,
      learningObjectives: syllabus.learningObjectives,
    },
    objectiveScoreSummary: {
      objectiveEvaluatedCount: objectiveItems.length,
      objectiveCorrectCount: objectiveOnlyCorrectCount,
      pendingSemanticEvaluationCount: pendingSemanticCount,
      totalQuestions: deterministicGrades.length,
      note:
        pendingSemanticCount > 0
          ? "Soal berstatus pending_semantic_evaluation belum dinilai; nilai secara independen berdasarkan makna jawaban siswa."
          : `Skor objektif awal ${score} (${correctCount}/${deterministicGrades.length}).`,
    },
    gradedAnswers: gradedAnswersForAgent4,
  });

  const rawReport = await runStructuredAgent<EvaluationReportOutput>({
    systemInstruction: buildAgent4EvaluatorPrompt({ schoolTrack, grade, subject }),
    userPrompt: `Baca setiap jawaban siswa secara utuh terlebih dahulu, nilai berbasis pemahaman konsep (beri 100 penuh jika inti konsep benar atau hanya berbeda ejaan transliterasi/penulisan singkat), susun analisis kemampuan per topik sesuai jalur ${schoolTrack} mapel ${subject}, serta rumuskan umpan balik untuk Agen 2 dan Agen 3:\n${agent4Prompt}`,
    responseSchema: evaluatorAgentSchema,
    temperature: 0.25,
    timeoutMs: 36_000,
  });

  // Guardrail server: gabungkan nilai deterministik + nilai semantik Agent 4 secara adil
  const reviewMap = new Map(rawReport.questionReviews.map((r) => [r.questionId, r]));

  const reconciledReviews = deterministicGrades.map((det) => {
    const aiReview = reviewMap.get(det.questionId);
    const rawCredit = det.needsSemanticEvaluation
      ? Math.min(Math.max(Math.round(aiReview?.creditPercent ?? det.creditPercent), 0), 100)
      : det.creditPercent;

    const status: "correct" | "partial" | "incorrect" =
      rawCredit >= 90 ? "correct" : rawCredit > 0 ? "partial" : "incorrect";
    const isCorrect = status === "correct";
    // Konsep yang dinilai benar (>= 90%) selalu dibulatkan penuh menjadi 100% agar adil bagi anak SD/MI
    const creditPercent = isCorrect ? 100 : rawCredit;

    const fallbackFeedback =
      status === "correct"
        ? "Tepat sekali! Jawabanmu sudah benar."
        : status === "partial"
          ? `Bagus, jawabanmu sudah benar sebagian (${creditPercent}%)! ${det.explanation}`
          : `Belum tepat. Yuk perhatikan penjelasannya: ${det.explanation}`;

    return {
      questionId: det.questionId,
      isCorrect,
      status,
      creditPercent,
      partialCreditReason:
        status === "partial"
          ? aiReview?.partialCreditReason ||
            (det.format === "matching"
              ? `Sebagian pasangan sudah kamu jodohkan dengan tepat (${creditPercent}%).`
              : `Sebagian konsep dalam jawabanmu sudah mendekati kunci (${creditPercent}%).`)
          : undefined,
      studentAnswerDisplay: det.studentAnswerDisplay,
      correctAnswerDisplay: det.correctAnswerDisplay,
      friendlyFeedback: aiReview?.friendlyFeedback?.trim() || fallbackFeedback,
      studyTip: aiReview?.studyTip?.trim() || det.explanation,
    };
  });

  const totalQuestions = reconciledReviews.length;
  const finalScore =
    totalQuestions > 0
      ? Math.round(
          reconciledReviews.reduce((sum, r) => sum + r.creditPercent, 0) / totalQuestions
        )
      : 0;
  const finalCorrectCount = reconciledReviews.filter((r) => r.status === "correct").length;
  const finalPartialCount = reconciledReviews.filter((r) => r.status === "partial").length;
  const strictExactOnlyScore =
    totalQuestions > 0
      ? Math.round((deterministicGrades.filter((d) => d.creditPercent === 100).length / totalQuestions) * 100)
      : 0;
  const partialBonusPoints = Math.max(0, finalScore - strictExactOnlyScore);
  const starRating: 1 | 2 | 3 = finalScore >= 85 ? 3 : finalScore >= 60 ? 2 : 1;

  return {
    ...rawReport,
    score: finalScore,
    exactScore: strictExactOnlyScore,
    partialBonusPoints,
    correctCount: finalCorrectCount,
    partialCount: finalPartialCount,
    totalQuestions,
    starRating,
    questionReviews: reconciledReviews,
  };
}
