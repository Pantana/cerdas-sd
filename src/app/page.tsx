"use client";

import React, { useState } from "react";
import { AlertCircle, GraduationCap, RotateCcw } from "lucide-react";
import SetupScreen from "@/components/SetupScreen";
import AgentProgressLoader from "@/components/AgentProgressLoader";
import MaterialBriefCard from "@/components/MaterialBriefCard";
import QuizWorkspace from "@/components/QuizWorkspace";
import EvaluationReport from "@/components/EvaluationReport";
import type {
  AdaptiveFeedbackBundle,
  EvaluationReportOutput,
  GradeLevel,
  MaterialOutput,
  QuestionBankOutput,
  QuizQuestionWithVisual,
  QuizSessionPayload,
  StudentSubmissionItem,
  SubjectName,
  SyllabusOutput,
  VisualIllustration,
} from "@/types/agents";

type AppStage =
  | "setup"
  | "generating"
  | "material"
  | "quiz"
  | "evaluating"
  | "report";

/**
 * Helper parsing JSON aman agar respons teks/HTML dari timeout server (misal Vercel 504)
 * tidak memunculkan error mentah "Unexpected token ... is not valid JSON".
 */
async function safeParseJson<T>(res: Response): Promise<T> {
  const raw = await res.text();
  try {
    return JSON.parse(raw) as T;
  } catch {
    if (res.status === 504 || res.status === 502 || res.status === 503) {
      throw new Error(
        "Server sedang sibuk atau waktu tunggu habis. Silakan ketuk tombol Mulai sekali lagi ya!"
      );
    }
    throw new Error(
      `Server mengembalikan respons tidak terduga (kode ${res.status}). Silakan coba lagi sebentar.`
    );
  }
}

export default function HomePage() {
  const [stage, setStage] = useState<AppStage>("setup");
  const [grade, setGrade] = useState<GradeLevel>(4);
  const [subject, setSubject] = useState<SubjectName>("Matematika");
  const [topicHint, setTopicHint] = useState("");
  const [questionCount, setQuestionCount] = useState(5);
  const [sessionNumber, setSessionNumber] = useState(1);
  const [activeAgentStep, setActiveAgentStep] = useState(0);

  const [session, setSession] = useState<QuizSessionPayload | null>(null);
  const [report, setReport] = useState<EvaluationReportOutput | null>(null);
  const [lastFeedback, setLastFeedback] = useState<AdaptiveFeedbackBundle | undefined>(
    undefined
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [useDemoMode, setUseDemoMode] = useState(false);

  const callStepApi = async <T,>(payload: Record<string, unknown>): Promise<T> => {
    const res = await fetch("/api/quiz/step", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await safeParseJson<T & { error?: string; useDemoFallback?: boolean }>(res);
    if (!res.ok) {
      const err = new Error(data.error || "Gagal menjalankan AI Agent.") as Error & {
        useDemoFallback?: boolean;
      };
      err.useDemoFallback = data.useDemoFallback;
      throw err;
    }
    return data;
  };

  const loadDemoSession = async (opts: {
    nextSessionNumber: number;
    feedback?: AdaptiveFeedbackBundle;
  }) => {
    const res = await fetch("/api/quiz/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grade,
        subject,
        topicHint: topicHint.trim() || undefined,
        questionCount,
        sessionNumber: opts.nextSessionNumber,
        previousFeedback: opts.feedback,
        forceDemo: true,
      }),
    });
    const data = await safeParseJson<QuizSessionPayload & { error?: string }>(res);
    if (!res.ok) {
      throw new Error(data.error || "Gagal memuat mode pratinjau.");
    }
    setSession(data);
    setUseDemoMode(true);
    setReport(null);
    setStage("material");
  };

  const startSession = async (opts: {
    nextSessionNumber: number;
    feedback?: AdaptiveFeedbackBundle;
    forceDemo?: boolean;
  }) => {
    setErrorMsg(null);
    setSessionNumber(opts.nextSessionNumber);
    setActiveAgentStep(0);
    setStage("generating");

    const startedAt = Date.now();

    try {
      if (opts.forceDemo) {
        await loadDemoSession(opts);
        return;
      }

      // STEP 1: Agent 1 — Syllabus Collector
      setActiveAgentStep(0);
      let syllabus: SyllabusOutput;
      try {
        const step1 = await callStepApi<{ syllabus: SyllabusOutput }>({
          step: "syllabus",
          grade,
          subject,
          topicHint: topicHint.trim() || undefined,
          sessionNumber: opts.nextSessionNumber,
          previousFeedback: opts.feedback,
        });
        syllabus = step1.syllabus;
      } catch (err) {
        if ((err as { useDemoFallback?: boolean }).useDemoFallback) {
          await loadDemoSession(opts);
          return;
        }
        throw err;
      }

      // STEP 2: Agent 2 — Material Researcher (menerima feedback Agent 4 jika ada)
      setActiveAgentStep(1);
      const step2 = await callStepApi<{ material: MaterialOutput }>({
        step: "material",
        grade,
        subject,
        sessionNumber: opts.nextSessionNumber,
        syllabus,
        previousFeedback: opts.feedback,
      });
      const material = step2.material;

      // STEP 3: Agent 3 — Question Generator (menerima feedback Agent 4 jika ada)
      setActiveAgentStep(2);
      const step3 = await callStepApi<{ questionBank: QuestionBankOutput }>({
        step: "questions",
        grade,
        subject,
        questionCount,
        sessionNumber: opts.nextSessionNumber,
        syllabus,
        material,
        previousFeedback: opts.feedback,
      });
      const questionBank = step3.questionBank;

      // STEP 4: Agent 5 — Visual Illustrator (HANYA dipicu jika ada needsVisual === true)
      const visualTargets = questionBank.questions.filter(
        (q) => q.needsVisual === true && Boolean(q.visualPrompt?.trim())
      );

      let visuals: VisualIllustration[] = [];
      if (visualTargets.length > 0) {
        setActiveAgentStep(3);
        try {
          const step5 = await callStepApi<{ visuals: VisualIllustration[] }>({
            step: "visuals",
            grade,
            subject,
            sessionNumber: opts.nextSessionNumber,
            questions: questionBank.questions,
          });
          visuals = step5.visuals ?? [];
        } catch {
          // Jika Agent 5 lambat/gagal, kuis tetap lanjut dengan soal yang sudah siap!
          visuals = [];
        }
      }

      const visualMap = new Map(visuals.map((v) => [v.questionId, v]));
      const enrichedQuestions: QuizQuestionWithVisual[] = questionBank.questions.map(
        (q) => {
          const illustration = visualMap.get(q.id);
          return illustration
            ? { ...q, illustration }
            : { ...q, needsVisual: false, illustration: undefined };
        }
      );

      const payload: QuizSessionPayload = {
        sessionId: `sesi-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sessionNumber: opts.nextSessionNumber,
        grade,
        subject,
        isDemoMode: false,
        syllabus,
        material,
        adaptiveStrategyUsed: questionBank.adaptiveStrategyUsed,
        questions: enrichedQuestions,
        telemetry: {
          visualsRequested: visualTargets.length,
          visualsGenerated: visuals.length,
          generationTimeMs: Date.now() - startedAt,
        },
      };

      setSession(payload);
      setUseDemoMode(false);
      setReport(null);
      setStage("material");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Terjadi kesalahan koneksi ke server."
      );
      setStage("setup");
    }
  };

  const handleStartInitial = (forceDemo = false) => {
    setLastFeedback(undefined);
    void startSession({
      nextSessionNumber: 1,
      feedback: undefined,
      forceDemo,
    });
  };

  const handleSubmitQuiz = async (answers: StudentSubmissionItem[]) => {
    if (!session) return;
    setErrorMsg(null);
    setStage("evaluating");

    try {
      const res = await fetch("/api/quiz/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade: session.grade,
          subject: session.subject,
          sessionNumber: session.sessionNumber,
          syllabus: session.syllabus,
          questions: session.questions,
          answers,
          isDemoMode: session.isDemoMode,
        }),
      });

      const data = await safeParseJson<EvaluationReportOutput & { error?: string }>(res);
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengevaluasi jawaban.");
      }

      setReport(data);

      // Simpan structured feedback dari Agent 4 untuk dikirim ke Agent 2 & Agent 3 di sesi berikutnya
      setLastFeedback({
        fromSessionNumber: session.sessionNumber,
        previousScore: data.score,
        feedbackForAgent2: data.feedbackForAgent2,
        feedbackForAgent3: data.feedbackForAgent3,
      });

      setStage("report");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal terhubung saat menilai jawaban."
      );
      setStage("quiz");
    }
  };

  const handleStartAdaptiveNext = () => {
    if (!lastFeedback) return;
    void startSession({
      nextSessionNumber: sessionNumber + 1,
      feedback: lastFeedback,
      forceDemo: useDemoMode,
    });
  };

  const handleResetHome = () => {
    setStage("setup");
    setSession(null);
    setReport(null);
    setLastFeedback(undefined);
    setSessionNumber(1);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar Ringkas & Sticky */}
      <header className="sticky top-0 z-30 bg-cream/90 backdrop-blur border-b border-slate-200/70">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleResetHome}
            className="flex items-center gap-2.5 text-left group"
          >
            <span className="w-10 h-10 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-playful-sky group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </span>
            <div>
              <div className="font-display font-bold text-lg text-slate-900 leading-none">
                CerdasSD
              </div>
              <div className="text-[11px] font-bold text-slate-500">
                Latihan Ulangan AI SD 1–6
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {session?.isDemoMode && stage !== "setup" && (
              <span className="hidden sm:inline-block text-xs font-extrabold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                Mode Pratinjau
              </span>
            )}
            {stage !== "setup" && (
              <button
                type="button"
                onClick={handleResetHome}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Beranda
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Konten Utama */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 sm:py-7">
        {errorMsg && (
          <div className="mb-5 p-4 rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-900 flex items-start gap-2.5 text-sm font-semibold">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {stage === "setup" && (
          <SetupScreen
            grade={grade}
            subject={subject}
            topicHint={topicHint}
            questionCount={questionCount}
            onChangeGrade={setGrade}
            onChangeSubject={setSubject}
            onChangeTopicHint={setTopicHint}
            onChangeQuestionCount={setQuestionCount}
            onStart={handleStartInitial}
          />
        )}

        {stage === "generating" && (
          <AgentProgressLoader
            mode="generating"
            sessionNumber={sessionNumber}
            hasAdaptiveFeedback={Boolean(lastFeedback)}
            activeStep={activeAgentStep}
          />
        )}

        {stage === "material" && session && (
          <MaterialBriefCard
            syllabus={session.syllabus}
            material={session.material}
            adaptiveStrategyUsed={session.adaptiveStrategyUsed}
            sessionNumber={session.sessionNumber}
            questionCount={session.questions.length}
            visualCount={session.telemetry.visualsGenerated}
            onStartQuiz={() => setStage("quiz")}
          />
        )}

        {stage === "quiz" && session && (
          <QuizWorkspace
            session={session}
            onBackToMaterial={() => setStage("material")}
            onSubmitQuiz={handleSubmitQuiz}
          />
        )}

        {stage === "evaluating" && (
          <AgentProgressLoader mode="evaluating" sessionNumber={sessionNumber} />
        )}

        {stage === "report" && report && session && (
          <EvaluationReport
            report={report}
            grade={session.grade}
            subject={session.subject}
            sessionNumber={session.sessionNumber}
            onStartAdaptiveNext={handleStartAdaptiveNext}
            onBackHome={handleResetHome}
          />
        )}
      </main>
    </div>
  );
}
