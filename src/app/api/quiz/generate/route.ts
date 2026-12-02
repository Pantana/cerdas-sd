import { NextResponse } from "next/server";
import { hasGeminiApiKey } from "@/lib/gemini";
import {
  normalizeSchoolTrack,
  validateTrackGradeSubject,
} from "@/lib/curriculum-catalog";
import { orchestrateQuizGeneration } from "@/lib/agents/orchestrator";
import { buildDemoQuizSession } from "@/lib/demo-fallback";
import type { GenerateQuizRequest, GradeLevel, SubjectName } from "@/types/agents";

// Naikkan batas eksekusi serverless (Vercel Hobby mendukung hingga 60 detik)
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<GenerateQuizRequest>;
    const schoolTrack = normalizeSchoolTrack(body.schoolTrack);
    const grade = Number(body.grade) as GradeLevel;
    const subject = String(body.subject ?? "") as SubjectName;
    const questionCount = Number(body.questionCount ?? 5);
    const sessionNumber = Number(body.sessionNumber ?? 1);

    const validation = validateTrackGradeSubject(schoolTrack, grade, subject);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Gunakan Mode Demo jika user memilih demo atau GEMINI_API_KEY belum diisi
    if (body.forceDemo || !hasGeminiApiKey()) {
      const demoPayload = buildDemoQuizSession(
        grade,
        subject,
        sessionNumber,
        body.previousFeedback,
        body.selectedTpCodes,
        body.topicHint,
        schoolTrack
      );
      return NextResponse.json(demoPayload, { status: 200 });
    }

    const sessionPayload = await orchestrateQuizGeneration({
      schoolTrack,
      grade,
      subject,
      topicHint: body.topicHint,
      selectedTpCodes: body.selectedTpCodes,
      questionCount,
      sessionNumber,
      previousFeedback: body.previousFeedback,
    });

    return NextResponse.json(sessionPayload, { status: 200 });
  } catch (error) {
    console.error("[API /api/quiz/generate] Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Gagal menyiapkan sesi latihan: ${error.message}`
            : "Terjadi kesalahan saat menyiapkan soal.",
      },
      { status: 500 }
    );
  }
}
