import type {
  DeterministicGradeItem,
  GeneratedQuestion,
  StudentSubmissionItem,
} from "@/types/agents";

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:'"`]/g, "")
    .replace(/\s+/g, " ");
}

/**
 * Penilaian deterministik untuk ke-5 format soal sebelum masuk ke analisis Agent 4.
 * Menjamin skor matematika & fakta 100% akurat tanpa risiko halusinasi AI.
 */
export function gradeStudentSubmission(
  questions: GeneratedQuestion[],
  submissions: StudentSubmissionItem[]
): {
  items: DeterministicGradeItem[];
  correctCount: number;
  score: number;
} {
  const answerMap = new Map(submissions.map((s) => [s.questionId, s.answer]));

  const items: DeterministicGradeItem[] = questions.map((q) => {
    const rawAnswer = answerMap.get(q.id);

    if (q.format === "matching" && q.matchingPairs && q.matchingPairs.length > 0) {
      const mapping =
        rawAnswer && typeof rawAnswer === "object" && !Array.isArray(rawAnswer)
          ? rawAnswer
          : {};

      let matchedCount = 0;
      const studentPairsText: string[] = [];
      const correctPairsText: string[] = [];

      for (const pair of q.matchingPairs) {
        const chosenRight = mapping[pair.id] || "(Belum dipilih)";
        studentPairsText.push(`${pair.left} → ${chosenRight}`);
        correctPairsText.push(`${pair.left} → ${pair.right}`);
        if (normalizeText(chosenRight) === normalizeText(pair.right)) {
          matchedCount += 1;
        }
      }

      const isCorrect = matchedCount === q.matchingPairs.length;
      return {
        questionId: q.id,
        format: q.format,
        competencyCode: q.competencyCode,
        competencyName: q.competencyName,
        prompt: q.prompt,
        studentAnswerDisplay: studentPairsText.join(" | "),
        correctAnswerDisplay: correctPairsText.join(" | "),
        isCorrect,
        explanation: q.explanation,
      };
    }

    const answerStr = typeof rawAnswer === "string" ? rawAnswer.trim() : "";

    const isOpenTextFallback =
      q.format === "short_answer" ||
      ((q.format === "multiple_choice" || q.format === "story_problem") &&
        (!Array.isArray(q.options) || q.options.length === 0));

    if (isOpenTextFallback) {
      const normalizedStudent = normalizeText(answerStr);
      const validPool = new Set<string>([
        normalizeText(q.correctAnswer),
        ...(q.acceptedAnswers ?? []).map(normalizeText),
      ]);
      const isCorrect = normalizedStudent.length > 0 && validPool.has(normalizedStudent);

      return {
        questionId: q.id,
        format: q.format,
        competencyCode: q.competencyCode,
        competencyName: q.competencyName,
        prompt: q.prompt,
        studentAnswerDisplay: answerStr || "(Tidak dijawab)",
        correctAnswerDisplay: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
      };
    }

    // multiple_choice, true_false, story_problem
    const isCorrect =
      answerStr.length > 0 &&
      normalizeText(answerStr) === normalizeText(q.correctAnswer);

    return {
      questionId: q.id,
      format: q.format,
      competencyCode: q.competencyCode,
      competencyName: q.competencyName,
      prompt: q.prompt,
      studentAnswerDisplay: answerStr || "(Tidak dijawab)",
      correctAnswerDisplay: q.correctAnswer,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const correctCount = items.filter((item) => item.isCorrect).length;
  const score =
    items.length > 0 ? Math.round((correctCount / items.length) * 100) : 0;

  return { items, correctCount, score };
}
