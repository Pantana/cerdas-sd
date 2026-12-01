import { NextResponse } from "next/server";
import { hasGeminiApiKey } from "@/lib/gemini";
import {
  runAgent1Syllabus,
  runAgent2Material,
  runAgent3Questions,
  runAgent5Visuals,
  runAgent6QualityAuditor,
} from "@/lib/agents/orchestrator";
import type {
  AdaptiveFeedbackBundle,
  GeneratedQuestion,
  GradeLevel,
  MaterialOutput,
  SubjectName,
  SyllabusOutput,
} from "@/types/agents";

// Vercel Hobby mendukung hingga 60 detik per serverless invocation
export const maxDuration = 60;

interface StepRequestBody {
  step: "prepare" | "syllabus" | "material" | "questions" | "audit" | "visuals";
  grade: GradeLevel;
  subject: SubjectName;
  topicHint?: string;
  selectedTpCodes?: string[];
  questionCount?: number;
  sessionNumber?: number;
  previousFeedback?: AdaptiveFeedbackBundle;
  syllabus?: SyllabusOutput;
  material?: MaterialOutput;
  questions?: GeneratedQuestion[];
}

const VALID_GRADES = new Set<number>([1, 2, 3, 4, 5, 6]);
const VALID_SUBJECTS = new Set<string>([
  "Matematika",
  "Bahasa Indonesia",
  "IPAS",
  "Pendidikan Pancasila",
  "Bahasa Inggris",
]);

/**
 * Endpoint Orkestrasi Per-Tahap (1 Agent = 1 Serverless Request):
 * Mencegah Vercel Function Timeout (504) dengan memecah pipeline Agent 1 -> 2 -> 3 -> 5
 * menjadi panggilan cepat terpisah serta memberikan progres real-time ke antarmuka anak.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<StepRequestBody>;
    const grade = Number(body.grade) as GradeLevel;
    const subject = body.subject as SubjectName;
    const sessionNumber = Number(body.sessionNumber ?? 1);

    if (!VALID_GRADES.has(grade) || !VALID_SUBJECTS.has(subject)) {
      return NextResponse.json(
        { error: "Data kelas atau mata pelajaran tidak valid." },
        { status: 400 }
      );
    }

    if (!hasGeminiApiKey()) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY belum terpasang di server.", useDemoFallback: true },
        { status: 400 }
      );
    }

    switch (body.step) {
      case "prepare": {
        // Gabungkan Agent 1 (instan lokal untuk sesi standar/TP terpilih) + Agent 2 dalam 1 panggilan cepat
        const syllabus = await runAgent1Syllabus({
          grade,
          subject,
          topicHint: body.topicHint,
          selectedTpCodes: body.selectedTpCodes,
          sessionNumber,
          previousFeedback: body.previousFeedback,
        });
        const material = await runAgent2Material({
          grade,
          subject,
          syllabus,
          previousFeedback: body.previousFeedback,
        });
        return NextResponse.json({ syllabus, material }, { status: 200 });
      }

      case "syllabus": {
        const syllabus = await runAgent1Syllabus({
          grade,
          subject,
          topicHint: body.topicHint,
          selectedTpCodes: body.selectedTpCodes,
          sessionNumber,
          previousFeedback: body.previousFeedback,
        });
        return NextResponse.json({ syllabus }, { status: 200 });
      }

      case "material": {
        if (!body.syllabus) {
          return NextResponse.json(
            { error: "Silabus dari Agent 1 diperlukan untuk Agent 2." },
            { status: 400 }
          );
        }
        const material = await runAgent2Material({
          grade,
          subject,
          syllabus: body.syllabus,
          previousFeedback: body.previousFeedback,
        });
        return NextResponse.json({ material }, { status: 200 });
      }

      case "questions": {
        if (!body.syllabus || !body.material) {
          return NextResponse.json(
            { error: "Silabus dan materi diperlukan untuk Agent 3." },
            { status: 400 }
          );
        }
        const questionBank = await runAgent3Questions({
          grade,
          subject,
          questionCount: Number(body.questionCount ?? 5),
          sessionNumber,
          syllabus: body.syllabus,
          material: body.material,
          previousFeedback: body.previousFeedback,
        });
        return NextResponse.json({ questionBank }, { status: 200 });
      }

      case "audit": {
        if (!body.syllabus || !body.questions || !Array.isArray(body.questions)) {
          return NextResponse.json(
            { error: "Silabus dan daftar soal diperlukan untuk Agent 6." },
            { status: 400 }
          );
        }
        try {
          const auditResult = await runAgent6QualityAuditor({
            grade,
            subject,
            syllabus: body.syllabus,
            questions: body.questions,
          });
          return NextResponse.json(auditResult, { status: 200 });
        } catch (auditErr) {
          console.warn("[Agent 6] Audit dilewati karena error sementara:", auditErr);
          return NextResponse.json(
            { questions: body.questions, auditItems: [], revisedCount: 0 },
            { status: 200 }
          );
        }
      }

      case "visuals": {
        // Agent 5 bersifat opsional-kondisional: jika gagal/lambat, kuis tetap jalan mulus
        if (!body.questions || !Array.isArray(body.questions)) {
          return NextResponse.json({ visuals: [] }, { status: 200 });
        }
        try {
          const visuals = await runAgent5Visuals({
            grade,
            subject,
            questions: body.questions,
          });
          return NextResponse.json({ visuals }, { status: 200 });
        } catch (visualErr) {
          console.warn("[Agent 5] Ilustrasi dilewati karena error sementara:", visualErr);
          return NextResponse.json({ visuals: [] }, { status: 200 });
        }
      }

      default:
        return NextResponse.json(
          { error: "Tahap agent tidak dikenali." },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("[API /api/quiz/step] Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat menjalankan AI Agent.",
      },
      { status: 500 }
    );
  }
}
