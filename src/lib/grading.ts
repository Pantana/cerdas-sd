import type {
  AnswerGradeStatus,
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
 * Heuristik persentase kemiripan kata (digunakan sebagai acuan awal / mode contoh)
 * ketika siswa menjawab uraian/isian singkat yang tidak persis sama dengan kunci.
 */
export function estimateTextOverlapPercent(
  studentAnswer: string,
  correctAnswer: string,
  acceptedAnswers: string[] = []
): number {
  const normStudent = normalizeText(studentAnswer);
  if (!normStudent) return 0;

  const references = [correctAnswer, ...acceptedAnswers]
    .map(normalizeText)
    .filter(Boolean);

  let best = 0;
  for (const ref of references) {
    if (normStudent === ref) return 100;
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
 * Penilaian awal deterministik untuk 5 format soal sebelum analisis Agent 4:
 * - multiple_choice, true_false, story_problem (dengan opsi): 100% atau 0%.
 * - matching: nilai parsial akurat sesuai proporsi pasangan yang benar (misal 3/4 = 75%).
 * - short_answer / uraian terbuka: cocok persis = 100%, kosong = 0%, selain itu ditandai
 *   needsSemanticEvaluation=true agar Agent 4 menilai persentase kebenaran konsepnya (0-100%).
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

    // 1. Format Menjodohkan: hitung persentase parsial deterministik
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
        format: q.format,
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

    // 2. Format Isian Singkat / Uraian Terbuka: dukung penilaian semantik parsial oleh Agent 4
    const isOpenText =
      q.format === "short_answer" ||
      ((q.format === "multiple_choice" || q.format === "story_problem") &&
        (!Array.isArray(q.options) || q.options.length === 0));

    if (isOpenText) {
      const normalizedStudent = normalizeText(answerStr);
      const validPool = new Set<string>([
        normalizeText(q.correctAnswer),
        ...(q.acceptedAnswers ?? []).map(normalizeText),
      ]);

      if (!normalizedStudent) {
        return {
          questionId: q.id,
          format: q.format,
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

      if (validPool.has(normalizedStudent)) {
        return {
          questionId: q.id,
          format: q.format,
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

      // Tidak cocok persis tetapi berisi jawaban: estimasi awal + kirim ke Agent 4 untuk evaluasi semantik
      const heuristicPercent = estimateTextOverlapPercent(
        answerStr,
        q.correctAnswer,
        q.acceptedAnswers
      );
      const status: AnswerGradeStatus =
        heuristicPercent >= 95
          ? "correct"
          : heuristicPercent > 0
            ? "partial"
            : "incorrect";

      return {
        questionId: q.id,
        format: q.format,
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

    // 3. Pilihan Ganda, Benar/Salah, Soal Cerita Beropsi: objektif 100% atau 0%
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
