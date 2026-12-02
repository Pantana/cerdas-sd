import { NextResponse } from "next/server";
import { hasGeminiApiKey } from "@/lib/gemini";
import {
  normalizeSchoolTrack,
  validateTrackGradeSubject,
} from "@/lib/curriculum-catalog";
import { gradeStudentSubmission } from "@/lib/grading";
import { orchestrateEvaluation } from "@/lib/agents/orchestrator";
import { buildDemoEvaluationReport } from "@/lib/demo-fallback";
import type { EvaluateQuizRequest, GradeLevel, SubjectName } from "@/types/agents";

// Naikkan batas eksekusi serverless (Vercel Hobby mendukung hingga 60 detik)
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<EvaluateQuizRequest>;

    if (!body.questions || !Array.isArray(body.questions) || body.questions.length === 0) {
      return NextResponse.json(
        { error: "Daftar soal tidak ditemukan untuk dievaluasi." },
        { status: 400 }
      );
    }

    if (!body.answers || !Array.isArray(body.answers)) {
      return NextResponse.json(
        { error: "Jawaban siswa tidak valid." },
        { status: 400 }
      );
    }

    const schoolTrack = normalizeSchoolTrack(body.schoolTrack ?? body.syllabus?.schoolTrack);
    const grade = (body.grade ?? 4) as GradeLevel;
    const subject = (body.subject ?? "Matematika") as SubjectName;
    const sessionNumber = body.sessionNumber ?? 1;

    const validation = validateTrackGradeSubject(schoolTrack, grade, subject);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // 1. Koreksi deterministik terlebih dahulu agar akurasi nilai 100% terjamin
    const { items, correctCount, score } = gradeStudentSubmission(
      body.questions,
      body.answers
    );

    // 2. Mode demo jika tidak ada API key atau sesi dimulai dalam demo mode
    if (body.isDemoMode || !hasGeminiApiKey() || !body.syllabus) {
      const demoReport = buildDemoEvaluationReport(
        grade,
        subject,
        items,
        score,
        correctCount,
        schoolTrack
      );
      return NextResponse.json(demoReport, { status: 200 });
    }

    // 3. Jalankan Agent 4 (Evaluator & Learning Analyst) -> menghasilkan Rapor + Feedback Loop untuk Agent 2 & 3
    const report = await orchestrateEvaluation({
      schoolTrack,
      grade,
      subject,
      sessionNumber,
      syllabus: body.syllabus,
      questions: body.questions,
      deterministicGrades: items,
      score,
      correctCount,
    });

    return NextResponse.json(report, { status: 200 });
  } catch (error) {
    console.error("[API /api/quiz/evaluate] Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Gagal menganalisis jawaban: ${error.message}`
            : "Terjadi kesalahan saat mengevaluasi jawaban.",
      },
      { status: 500 }
    );
  }
}
