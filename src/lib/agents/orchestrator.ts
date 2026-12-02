import { runStructuredAgent } from "@/lib/gemini";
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
  SubjectName,
  SyllabusOutput,
  VisualIllustration,
} from "@/types/agents";

// ============================================================================
// AGENT 1: SYLLABUS COLLECTOR
// ============================================================================
export async function runAgent1Syllabus(params: {
  grade: GradeLevel;
  subject: SubjectName;
  topicHint?: string;
  selectedTpCodes?: string[];
  sessionNumber: number;
  previousFeedback?: AdaptiveFeedbackBundle;
}): Promise<SyllabusOutput> {
  const { grade, subject, topicHint, selectedTpCodes, sessionNumber, previousFeedback } = params;
  const cleanTpCodes = Array.isArray(selectedTpCodes)
    ? selectedTpCodes.map((c) => c.trim()).filter(Boolean)
    : [];

  // Gunakan peta Kurikulum Merdeka lokal (0ms) untuk sesi standar atau TP spesifik terpilih tanpa topik bebas.
  if (!topicHint?.trim() && !previousFeedback) {
    return getCachedSyllabus(grade, subject, cleanTpCodes);
  }

  const cognitiveProfile = getGradeCognitiveProfile(grade);
  const selectedPreset =
    cleanTpCodes.length > 0 ? getCachedSyllabus(grade, subject, cleanTpCodes) : null;
  const matchedByHint =
    cleanTpCodes.length === 0 && topicHint?.trim()
      ? matchObjectivesByTopicHint(grade, subject, topicHint)
      : [];
  const referenceObjectives =
    selectedPreset?.learningObjectives ??
    (matchedByHint.length > 0 ? matchedByHint : getAvailableObjectives(grade, subject));

  const agent1Prompt = JSON.stringify({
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
    adaptiveContextFromAgent4: previousFeedback
      ? {
          mode: previousFeedback.feedbackForAgent2.mode,
          focusSubtopics: previousFeedback.feedbackForAgent2.focusSubtopics,
          targetCompetencies: previousFeedback.feedbackForAgent3.targetCompetencies,
        }
      : null,
  });

  return runStructuredAgent<SyllabusOutput>({
    systemInstruction: AGENT_1_SYLLABUS_PROMPT,
    userPrompt: `Petakan silabus Kurikulum Merdeka SD:\n${agent1Prompt}`,
    responseSchema: syllabusAgentSchema,
    temperature: 0.3,
    timeoutMs: 22_000,
  });
}

// ============================================================================
// AGENT 2: MATERIAL RESEARCHER (MENERIMA FEEDBACK AGENT 4)
// ============================================================================
export async function runAgent2Material(params: {
  grade: GradeLevel;
  subject: SubjectName;
  syllabus: SyllabusOutput;
  previousFeedback?: AdaptiveFeedbackBundle;
}): Promise<MaterialOutput> {
  const { grade, subject, syllabus, previousFeedback } = params;
  const cognitiveProfile = getGradeCognitiveProfile(grade);

  const agent2Prompt = JSON.stringify({
    grade,
    subject,
    cognitiveProfile,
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
// AGENT 3: QUESTION GENERATOR (MENERIMA FEEDBACK AGENT 4)
// ============================================================================
export async function runAgent3Questions(params: {
  grade: GradeLevel;
  subject: SubjectName;
  questionCount: number;
  sessionNumber: number;
  syllabus: SyllabusOutput;
  material: MaterialOutput;
  previousFeedback?: AdaptiveFeedbackBundle;
}): Promise<QuestionBankOutput> {
  const {
    grade,
    subject,
    questionCount,
    sessionNumber,
    syllabus,
    material,
    previousFeedback,
  } = params;
  const cognitiveProfile = getGradeCognitiveProfile(grade);
  const clampedCount = Math.min(Math.max(questionCount, 4), 10);

  const agent3Prompt = JSON.stringify({
    grade,
    subject,
    requestedQuestionCount: clampedCount,
    sessionNumber,
    cognitiveProfile,
    syllabusFromAgent1: syllabus,
    materialFromAgent2: material,
    feedbackFromAgent4: previousFeedback?.feedbackForAgent3 ?? null,
  });

  const formatInstruction =
    grade === 1
      ? `Buat tepat ${clampedCount} soal SANGAT SEDERHANA khusus anak Kelas 1 SD (kalimat 5-8 kata, tanpa soal cerita panjang, opsi singkat 1-3 kata). Untuk Matematika Kelas 1, gunakan soal bergambar konkret (visual_arithmetic, counting_grid, shape) agar anak mudah berhitung tanpa membaca panjang. Pilih 2-3 format paling ramah pemula (multiple_choice tepat 3 opsi, true_false, matching tepat 3 pasang singkat, atau short_answer angka/1 kata).`
      : `Buat tepat ${clampedCount} soal interaktif yang luwes dan alami sesuai kecocokan topik, profil kelas, dan feedback Agent 4 (3-4 format alami; JANGAN memaksakan story_problem pada topik visual/diagram seperti rangkaian listrik, bangun datar, sudut, atau pecahan, melainkan jadikan soal bergambar dengan visualSpec yang akurat). PASTIKAN semua soal multiple_choice dan story_problem memiliki array options berisi ${grade <= 2 ? 3 : 4} pilihan jawaban yang tidak kosong.`;

  const rawBank = await runStructuredAgent<QuestionBankOutput>({
    systemInstruction: AGENT_3_QUESTION_PROMPT,
    userPrompt: `${formatInstruction}\n${agent3Prompt}`,
    responseSchema: questionGeneratorSchema,
    temperature: 0.55,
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
// Memeriksa logika, fisika/matematika, kejelasan, dan relevansi draf soal
// Agent 3 sebelum disajikan ke siswa dan sebelum Agent 5 merender gambar.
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
  if (!Array.isArray(questions) || questions.length === 0) {
    return { questions: [], auditItems: [], revisedCount: 0 };
  }

  const activeFormats = Array.from(new Set(questions.map((q) => q.format)));
  const systemInstruction = buildAgent6AuditorPrompt({
    grade,
    subject,
    formats: activeFormats,
  });

  const auditPayload = JSON.stringify({
    grade,
    subject,
    mainTopic: syllabus.mainTopic,
    learningObjectives: syllabus.learningObjectives,
    draftQuestions: questions,
  });

  const rawAudit = await runStructuredAgent<QuestionAuditOutput>({
    systemInstruction,
    userPrompt: `Audit seluruh draf soal berikut secara tegas, akurat, dan ringkas. Beri status LOLOS atau REVISI per id_soal, dan isi perbaikan_soal secara lengkap untuk setiap soal yang REVISI:\n${auditPayload}`,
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
// Track 1: Diagram & ikon inline SVG 0ms (listrik seri/paralel, pecahan, jam,
//          bangun, operasi bergambar, hitung benda, diagram batang)
// Track 2: Wikimedia Commons dengan filter relevansi ketat
// Track 3: Agent 5 Custom SVG Illustrator (Gemini) jika foto tidak sesuai atau
//          topik butuh diagram khusus yang mudah dikenali anak SD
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

export async function runAgent5Visuals(params: {
  grade: GradeLevel;
  subject: SubjectName;
  questions: GeneratedQuestion[];
}): Promise<VisualIllustration[]> {
  const { grade, subject, questions } = params;

  const reconciled = questions.map((q) => verifyAndReconcileVisualQuestion(q, grade));
  const targets = reconciled.filter(
    (q) =>
      q.needsVisual === true &&
      (Boolean(q.visualSpec) || Boolean(q.visualPrompt?.trim()))
  );

  if (targets.length === 0) return [];

  let customSvgBudget = 3;
  const visualResults = await Promise.allSettled(
    targets.map((q) => {
      const kind = q.visualSpec?.kind;
      const isDeterministic = kind ? DETERMINISTIC_VISUAL_KINDS.has(kind) : false;
      const allowCustomSvgFallback = isDeterministic ? true : customSvgBudget > 0;
      if (!isDeterministic && customSvgBudget > 0) {
        customSvgBudget -= 1;
      }
      return resolveHybridVisual(q, {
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
  return visuals;
}

// ============================================================================
// FULL PIPELINE HELPER (UNTUK ENDPOINT TUNGGAL /api/quiz/generate)
// ============================================================================
interface OrchestrateQuizParams {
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
    previousFeedback,
  } = params;

  const syllabus = await runAgent1Syllabus({
    grade,
    subject,
    topicHint,
    selectedTpCodes,
    sessionNumber,
    previousFeedback,
  });

  const material = await runAgent2Material({
    grade,
    subject,
    syllabus,
    previousFeedback,
  });

  const questionBank = await runAgent3Questions({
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
    grade,
    subject,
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

  const cognitiveProfile = getGradeCognitiveProfile(grade);

  // Jangan kirim angka heuristik kasar (misal 65%) ke Agent 4 untuk soal terbuka agar tidak membiasakan skor
  const gradedAnswersForAgent4 = deterministicGrades.map((item) =>
    item.needsSemanticEvaluation
      ? {
          ...item,
          creditPercent: null,
          status: "pending_semantic_evaluation",
        }
      : item
  );

  const agent4Prompt = JSON.stringify({
    grade,
    subject,
    sessionNumber,
    cognitiveProfile,
    syllabusSummary: {
      mainTopic: syllabus.mainTopic,
      learningObjectives: syllabus.learningObjectives,
    },
    objectiveScoreSummary: {
      score,
      correctCount,
      totalQuestions: deterministicGrades.length,
    },
    gradedAnswers: gradedAnswersForAgent4,
  });

  const rawReport = await runStructuredAgent<EvaluationReportOutput>({
    systemInstruction: buildAgent4EvaluatorPrompt({ grade, subject }),
    userPrompt: `Baca setiap jawaban siswa secara utuh terlebih dahulu, nilai berbasis pemahaman konsep (beri 100 penuh jika inti konsep benar seperti "seri" untuk "Rangkaian Seri", jangan memotong nilai karena penulisan singkat/non-resmi), susun analisis kemampuan per topik, serta rumuskan umpan balik untuk Agen 2 dan Agen 3:\n${agent4Prompt}`,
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
    // Konsep yang dinilai benar (>= 90%) selalu dibulatkan penuh menjadi 100% agar adil bagi anak SD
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
