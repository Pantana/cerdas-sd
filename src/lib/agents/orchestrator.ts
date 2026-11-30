import { runStructuredAgent } from "@/lib/gemini";
import { sanitizeInlineSvg } from "@/lib/svg-sanitizer";
import {
  AGENT_1_SYLLABUS_PROMPT,
  AGENT_2_MATERIAL_PROMPT,
  AGENT_3_QUESTION_PROMPT,
  AGENT_4_EVALUATOR_PROMPT,
  AGENT_5_ILLUSTRATOR_PROMPT,
  getGradeCognitiveProfile,
} from "@/lib/agents/prompts";
import {
  evaluatorAgentSchema,
  materialAgentSchema,
  questionGeneratorSchema,
  syllabusAgentSchema,
  visualIllustratorSchema,
} from "@/lib/agents/schemas";
import type {
  AdaptiveFeedbackBundle,
  DeterministicGradeItem,
  EvaluationReportOutput,
  GeneratedQuestion,
  GradeLevel,
  MaterialOutput,
  QuestionBankOutput,
  QuizQuestionWithVisual,
  QuizSessionPayload,
  SubjectName,
  SyllabusOutput,
  VisualIllustration,
} from "@/types/agents";

// ============================================================================
// AGENT 1 — SYLLABUS COLLECTOR
// ============================================================================
export async function runAgent1Syllabus(params: {
  grade: GradeLevel;
  subject: SubjectName;
  topicHint?: string;
  sessionNumber: number;
  previousFeedback?: AdaptiveFeedbackBundle;
}): Promise<SyllabusOutput> {
  const { grade, subject, topicHint, sessionNumber, previousFeedback } = params;
  const cognitiveProfile = getGradeCognitiveProfile(grade);

  const agent1Prompt = JSON.stringify(
    {
      grade,
      subject,
      topicHint: topicHint?.trim() || "Topik inti semester berjalan yang paling relevan",
      sessionNumber,
      cognitiveProfile,
      adaptiveContextFromAgent4: previousFeedback
        ? {
            mode: previousFeedback.feedbackForAgent2.mode,
            focusSubtopics: previousFeedback.feedbackForAgent2.focusSubtopics,
            targetCompetencies: previousFeedback.feedbackForAgent3.targetCompetencies,
          }
        : null,
    },
    null,
    2
  );

  return runStructuredAgent<SyllabusOutput>({
    systemInstruction: AGENT_1_SYLLABUS_PROMPT,
    userPrompt: `Petakan silabus Kurikulum Merdeka SD berdasarkan input berikut:\n${agent1Prompt}`,
    responseSchema: syllabusAgentSchema,
    temperature: 0.3,
    timeoutMs: 22_000,
  });
}

// ============================================================================
// AGENT 2 — MATERIAL RESEARCHER (MENERIMA FEEDBACK AGENT 4)
// ============================================================================
export async function runAgent2Material(params: {
  grade: GradeLevel;
  subject: SubjectName;
  syllabus: SyllabusOutput;
  previousFeedback?: AdaptiveFeedbackBundle;
}): Promise<MaterialOutput> {
  const { grade, subject, syllabus, previousFeedback } = params;
  const cognitiveProfile = getGradeCognitiveProfile(grade);

  const agent2Prompt = JSON.stringify(
    {
      grade,
      subject,
      cognitiveProfile,
      syllabusFromAgent1: syllabus,
      feedbackFromAgent4: previousFeedback?.feedbackForAgent2 ?? null,
    },
    null,
    2
  );

  return runStructuredAgent<MaterialOutput>({
    systemInstruction: AGENT_2_MATERIAL_PROMPT,
    userPrompt: `Susun rangkuman materi ramah anak sesuai silabus Agent 1 dan feedback Agent 4 (jika ada):\n${agent2Prompt}`,
    responseSchema: materialAgentSchema,
    temperature: 0.45,
    timeoutMs: 22_000,
  });
}

// ============================================================================
// AGENT 3 — QUESTION GENERATOR (MENERIMA FEEDBACK AGENT 4)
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
  const clampedCount = Math.min(Math.max(questionCount, 4), 8);

  const agent3Prompt = JSON.stringify(
    {
      grade,
      subject,
      requestedQuestionCount: clampedCount,
      sessionNumber,
      cognitiveProfile,
      syllabusFromAgent1: syllabus,
      materialFromAgent2: material,
      feedbackFromAgent4: previousFeedback?.feedbackForAgent3 ?? null,
    },
    null,
    2
  );

  const rawBank = await runStructuredAgent<QuestionBankOutput>({
    systemInstruction: AGENT_3_QUESTION_PROMPT,
    userPrompt: `Buat tepat ${clampedCount} soal interaktif yang bervariasi (minimal 4 format berbeda) sesuai profil kelas dan feedback Agent 4. PASTIKAN semua soal multiple_choice dan story_problem memiliki array options berisi ${grade <= 2 ? 3 : 4} pilihan jawaban yang tidak kosong:\n${agent3Prompt}`,
    responseSchema: questionGeneratorSchema,
    temperature: 0.55,
    timeoutMs: 28_000,
  });

  // Guardrail normalisasi agar setiap soal selalu memiliki kontrol jawaban yang valid
  const normalizedQuestions: GeneratedQuestion[] = rawBank.questions.map((q) => {
    const cleanOptions = Array.isArray(q.options)
      ? Array.from(
          new Set(
            q.options
              .map((o) => (typeof o === "string" ? o.trim() : ""))
              .filter(Boolean)
          )
        )
      : [];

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
        const answerTrimmed = q.correctAnswer?.trim() || cleanOptions[0];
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
      // Jika AI lupa mengisi options, tetap izinkan dijawab lewat input isian singkat di UI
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
  });

  return {
    ...rawBank,
    questions: normalizedQuestions,
  };
}

// ============================================================================
// AGENT 5 — SIMPLE VISUAL ILLUSTRATOR (CONDITIONAL PARALLEL TRIGGER)
// Dipicu HANYA untuk soal dengan needsVisual === true & visualPrompt ada.
// Maksimal 2 ilustrasi per sesi agar ringan & super cepat di HP/Vercel.
// ============================================================================
export async function runAgent5Visuals(params: {
  grade: GradeLevel;
  subject: SubjectName;
  questions: GeneratedQuestion[];
}): Promise<VisualIllustration[]> {
  const { grade, subject, questions } = params;

  const targets = questions
    .filter((q) => q.needsVisual === true && Boolean(q.visualPrompt?.trim()))
    .slice(0, 2);

  if (targets.length === 0) return [];

  const visualResults = await Promise.allSettled(
    targets.map(async (q) => {
      const result = await runStructuredAgent<VisualIllustration>({
        systemInstruction: AGENT_5_ILLUSTRATOR_PROMPT,
        userPrompt: JSON.stringify(
          {
            questionId: q.id,
            grade,
            subject,
            visualPrompt: q.visualPrompt,
            questionContext: q.prompt,
          },
          null,
          2
        ),
        responseSchema: visualIllustratorSchema,
        temperature: 0.35,
        timeoutMs: 16_000,
      });

      const safeSvg = sanitizeInlineSvg(result.svgCode);
      if (!safeSvg) return null;

      return {
        ...result,
        questionId: q.id,
        svgCode: safeSvg,
      } satisfies VisualIllustration;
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
  questionCount: number;
  sessionNumber: number;
  previousFeedback?: AdaptiveFeedbackBundle;
}

export async function orchestrateQuizGeneration(
  params: OrchestrateQuizParams
): Promise<QuizSessionPayload> {
  const startTime = Date.now();
  const { grade, subject, topicHint, questionCount, sessionNumber, previousFeedback } =
    params;

  const syllabus = await runAgent1Syllabus({
    grade,
    subject,
    topicHint,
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

  const questionsNeedingVisual = questionBank.questions.filter(
    (q) => q.needsVisual === true && Boolean(q.visualPrompt?.trim())
  );

  const visuals = await runAgent5Visuals({
    grade,
    subject,
    questions: questionBank.questions,
  });
  const visualMap = new Map(visuals.map((v) => [v.questionId, v]));

  const enrichedQuestions: QuizQuestionWithVisual[] = questionBank.questions.map((q) => {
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
    },
  };
}

// ============================================================================
// AGENT 4 — EVALUATOR & LEARNING ANALYST (MENGHASILKAN FEEDBACK LOOP)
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

  const agent4Prompt = JSON.stringify(
    {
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
      gradedAnswers: deterministicGrades,
    },
    null,
    2
  );

  const report = await runStructuredAgent<EvaluationReportOutput>({
    systemInstruction: AGENT_4_EVALUATOR_PROMPT,
    userPrompt: `Analisis hasil latihan siswa dan hasilkan rapor lengkap serta structured feedback untuk Agent 2 & Agent 3:\n${agent4Prompt}`,
    responseSchema: evaluatorAgentSchema,
    temperature: 0.35,
    timeoutMs: 28_000,
  });

  const starRating: 1 | 2 | 3 = score >= 85 ? 3 : score >= 60 ? 2 : 1;

  return {
    ...report,
    score,
    correctCount,
    totalQuestions: deterministicGrades.length,
    starRating,
  };
}
