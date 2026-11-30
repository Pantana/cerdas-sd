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

interface OrchestrateQuizParams {
  grade: GradeLevel;
  subject: SubjectName;
  topicHint?: string;
  questionCount: number;
  sessionNumber: number;
  previousFeedback?: AdaptiveFeedbackBundle;
}

/**
 * Orkestrasi Pipeline Pembuatan Sesi Latihan:
 * Agent 1 (Syllabus) -> Agent 2 (Material) -> Agent 3 (Questions) -> Agent 5 (Conditional Parallel SVG)
 * Menerima previousFeedback dari Agent 4 untuk menutup Adaptive Feedback Loop.
 */
export async function orchestrateQuizGeneration(
  params: OrchestrateQuizParams
): Promise<QuizSessionPayload> {
  const startTime = Date.now();
  const { grade, subject, topicHint, questionCount, sessionNumber, previousFeedback } = params;
  const cognitiveProfile = getGradeCognitiveProfile(grade);

  // =========================================================================
  // STEP 1: AGENT 1 — SYLLABUS COLLECTOR
  // =========================================================================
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

  const syllabus = await runStructuredAgent<SyllabusOutput>({
    systemInstruction: AGENT_1_SYLLABUS_PROMPT,
    userPrompt: `Petakan silabus Kurikulum Merdeka SD berdasarkan input berikut:\n${agent1Prompt}`,
    responseSchema: syllabusAgentSchema,
    temperature: 0.3,
  });

  // =========================================================================
  // STEP 2: AGENT 2 — MATERIAL RESEARCHER (MENERIMA FEEDBACK AGENT 4)
  // =========================================================================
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

  const material = await runStructuredAgent<MaterialOutput>({
    systemInstruction: AGENT_2_MATERIAL_PROMPT,
    userPrompt: `Susun rangkuman materi ramah anak sesuai silabus Agent 1 dan feedback Agent 4 (jika ada):\n${agent2Prompt}`,
    responseSchema: materialAgentSchema,
    temperature: 0.45,
  });

  // =========================================================================
  // STEP 3: AGENT 3 — QUESTION GENERATOR (MENERIMA FEEDBACK AGENT 4)
  // =========================================================================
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

  const questionBank = await runStructuredAgent<QuestionBankOutput>({
    systemInstruction: AGENT_3_QUESTION_PROMPT,
    userPrompt: `Buat tepat ${clampedCount} soal interaktif yang bervariasi (minimal 4 format berbeda) sesuai profil kelas dan feedback Agent 4:\n${agent3Prompt}`,
    responseSchema: questionGeneratorSchema,
    temperature: 0.55,
  });

  // =========================================================================
  // STEP 4: AGENT 5 — SIMPLE VISUAL ILLUSTRATOR (CONDITIONAL TRIGGER)
  // Dipicu HANYA untuk soal dengan needsVisual === true & visualPrompt ada
  // =========================================================================
  const questionsNeedingVisual = questionBank.questions.filter(
    (q) => q.needsVisual === true && Boolean(q.visualPrompt?.trim())
  );

  const visualMap = new Map<string, VisualIllustration>();

  if (questionsNeedingVisual.length > 0) {
    const visualResults = await Promise.allSettled(
      questionsNeedingVisual.map(async (q) => {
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

    for (const settled of visualResults) {
      if (settled.status === "fulfilled" && settled.value) {
        visualMap.set(settled.value.questionId, settled.value);
      }
    }
  }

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
      visualsGenerated: visualMap.size,
      generationTimeMs: Date.now() - startTime,
    },
  };
}

// ============================================================================
// STEP 5: AGENT 4 — EVALUATOR & LEARNING ANALYST (MENGHASILKAN FEEDBACK LOOP)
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
  });

  // Guardrail deterministik: pastikan skor & bintang konsisten dengan hasil koreksi objektif
  const starRating: 1 | 2 | 3 = score >= 85 ? 3 : score >= 60 ? 2 : 1;

  return {
    ...report,
    score,
    correctCount,
    totalQuestions: deterministicGrades.length,
    starRating,
  };
}
