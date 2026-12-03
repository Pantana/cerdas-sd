"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  FileText,
  GraduationCap,
  RotateCcw,
  Shield,
  ShoppingBag,
  Volume2,
  VolumeX,
} from "lucide-react";
import SetupScreen from "@/components/SetupScreen";
import AgentProgressLoader from "@/components/AgentProgressLoader";
import MaterialBriefCard from "@/components/MaterialBriefCard";
import QuizWorkspace from "@/components/QuizWorkspace";
import EvaluationReport from "@/components/EvaluationReport";
import DigitalReportView from "@/components/DigitalReportView";
import TeacherDashboard from "@/components/TeacherDashboard";
import StarShopModal from "@/components/StarShopModal";
import StudentAvatar from "@/components/StudentAvatar";
import {
  PageAmbientIllustrations,
  useRotatingSceneIndex,
} from "@/components/UniversalHeroIllustration";
import { readSoundMuted, saveSoundMuted } from "@/lib/celebration-audio";
import {
  DEFAULT_THEME_ID,
  applyThemeToDocument,
  getStarBalance,
  isValidThemeId,
} from "@/lib/gamification-catalog";
import {
  buildScopeKey,
  getFallbackValidSubject,
} from "@/lib/curriculum-catalog";
import {
  buildDigitalReport,
  clearActiveStudent,
  getLocalStudentBadges,
  getLocalStudentProfile,
  isCloudSyncEnabled,
  lookupStudentProfile,
  normalizeDisplayName,
  recordQuizAttempt,
  syncAllLocalDataToSupabase,
  toStudentKey,
  upsertStudentProfile,
} from "@/lib/student-store";
import type {
  AdaptiveFeedbackBundle,
  EvaluationReportOutput,
  GeneratedQuestion,
  GradeLevel,
  MaterialOutput,
  QuestionAuditItem,
  QuestionBankOutput,
  QuizQuestionWithVisual,
  QuizSessionPayload,
  SchoolTrack,
  StudentSubmissionItem,
  SubjectName,
  SyllabusOutput,
  VisualIllustration,
} from "@/types/agents";
import type {
  DigitalReportSummary,
  StudentBadgeRecord,
  StudentProfile,
} from "@/types/student";

type AppStage =
  | "setup"
  | "generating"
  | "material"
  | "quiz"
  | "evaluating"
  | "report"
  | "student-report"
  | "teacher";

const RECENT_PROMPTS_STORAGE_KEY = "cerdassd_recent_prompts_v1";

function readRecentPromptsForScope(scopeKey: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_PROMPTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, string[]>;
    const list = parsed?.[scopeKey];
    return Array.isArray(list) ? list.map(String) : [];
  } catch {
    return [];
  }
}

function appendRecentPromptsForScope(scopeKey: string, prompts: string[]): void {
  if (typeof window === "undefined" || prompts.length === 0) return;
  try {
    const raw = window.localStorage.getItem(RECENT_PROMPTS_STORAGE_KEY);
    const parsed: Record<string, string[]> = raw ? JSON.parse(raw) : {};
    const prev = Array.isArray(parsed[scopeKey]) ? parsed[scopeKey] : [];
    const cleanedNew = prompts
      .map((p) => p.trim().slice(0, 140))
      .filter(Boolean);
    const merged = Array.from(new Set([...cleanedNew, ...prev])).slice(0, 18);
    parsed[scopeKey] = merged;
    window.localStorage.setItem(RECENT_PROMPTS_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Abaikan bila localStorage penuh
  }
}

async function safeParseJson<T>(res: Response): Promise<T> {
  const raw = await res.text();
  try {
    return JSON.parse(raw) as T;
  } catch {
    if (res.status === 504 || res.status === 502 || res.status === 503) {
      throw new Error(
        "Server sedang sibuk atau waktu tunggu habis. Silakan ketuk tombol Mulai sekali lagi."
      );
    }
    throw new Error(
      `Server mengembalikan respons tidak terduga (kode ${res.status}). Silakan coba lagi.`
    );
  }
}

export default function HomePage() {
  const [stage, setStage] = useState<AppStage>("setup");
  const [studentName, setStudentName] = useState("");
  const [studentNameError, setStudentNameError] = useState<string | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [badgeCount, setBadgeCount] = useState(0);
  const [newlyEarnedBadges, setNewlyEarnedBadges] = useState<StudentBadgeRecord[]>([]);
  const [digitalReport, setDigitalReport] = useState<DigitalReportSummary | null>(null);
  const [loadingDigitalReport, setLoadingDigitalReport] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [showStarShop, setShowStarShop] = useState(false);

  const [schoolTrack, setSchoolTrack] = useState<SchoolTrack>("SD");
  const [grade, setGrade] = useState<GradeLevel>(4);
  const [subject, setSubject] = useState<SubjectName>("Matematika");
  const [topicHint, setTopicHint] = useState("");
  const [selectionNotice, setSelectionNotice] = useState<string | null>(null);
  const [classSyncNotice, setClassSyncNotice] = useState<string | null>(null);
  const [isClassLocked, setIsClassLocked] = useState(false);
  const [pendingClassChange, setPendingClassChange] = useState<{
    schoolTrack: SchoolTrack;
    grade: GradeLevel;
  } | null>(null);
  const [confirmedOverrideScope, setConfirmedOverrideScope] = useState<string | null>(null);
  const [questionCount, setQuestionCount] = useState(5);
  const [sessionNumber, setSessionNumber] = useState(1);
  const ambientSceneIndex = useRotatingSceneIndex(`${stage}-${sessionNumber}`);

  const syncedProfileKeyRef = useRef<string | null>(null);

  const applyTrackAndGrade = (nextTrack: SchoolTrack, nextGrade: GradeLevel) => {
    setSchoolTrack(nextTrack);
    setGrade(nextGrade);
    setLastFeedback(undefined);
    const resolved = getFallbackValidSubject(nextTrack, nextGrade, subject);
    if (resolved.changed) {
      setSubject(resolved.subject);
      setTopicHint("");
      setSelectionNotice(
        `${resolved.reason} Pilihan otomatis dipindahkan ke ${resolved.subject}.`
      );
    } else {
      setSelectionNotice(null);
    }
  };

  // Pulihkan parameter URL (?track=SD&grade=1&lock=1), tema default, & preferensi suara.
  // Kolom Nama Lengkap Siswa sengaja dibiarkan kosong saat awal agar tidak tertukar dengan siswa sebelumnya.
  useEffect(() => {
    let urlLocked = false;
    let urlTrack: SchoolTrack | null = null;
    let urlGrade: GradeLevel | null = null;

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const rawTrack = (params.get("track") || "").trim().toUpperCase();
      const rawGrade = Number(params.get("grade"));
      const rawLock = (params.get("lock") || "").trim().toLowerCase();

      if (rawTrack === "SD" || rawTrack === "MI") {
        urlTrack = rawTrack;
      }
      if (Number.isInteger(rawGrade) && rawGrade >= 1 && rawGrade <= 6) {
        urlGrade = rawGrade as GradeLevel;
      }
      if (rawLock === "1" || rawLock === "true") {
        urlLocked = true;
      }
    }

    applyThemeToDocument(DEFAULT_THEME_ID);
    setSoundMuted(readSoundMuted());

    const nextTrack: SchoolTrack = urlTrack ?? "SD";
    const nextGrade: GradeLevel = urlGrade ?? 4;
    setSchoolTrack(nextTrack);
    setGrade(nextGrade);
    if (urlLocked) {
      setIsClassLocked(true);
    }

    const resolved = getFallbackValidSubject(nextTrack, nextGrade, "Matematika");
    if (resolved.changed) {
      setSubject(resolved.subject);
    }

    // Sinkronisasi otomatis ke Supabase hanya aktif jika Guru menyalakan mode Supabase di Dashboard Guru
    if (isCloudSyncEnabled()) {
      void syncAllLocalDataToSupabase();
    }
  }, []);

  // Deteksi profil siswa terdaftar dari Supabase saat mengetik nama (debounced) agar kelas otomatis cocok
  useEffect(() => {
    const key = toStudentKey(studentName);
    if (key.length < 2) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      void lookupStudentProfile(key).then((found) => {
        if (cancelled || !found) return;
        setStudentProfile(found);
        setBadgeCount(getLocalStudentBadges(found.student_key).length);

        if (!isClassLocked && syncedProfileKeyRef.current !== found.student_key) {
          syncedProfileKeyRef.current = found.student_key;
          setConfirmedOverrideScope(null);
          setSchoolTrack(found.school_track);
          setGrade(found.grade);
          setClassSyncNotice(
            `Kelas otomatis disesuaikan ke ${found.school_track} Kelas ${found.grade}.`
          );
          const resolved = getFallbackValidSubject(found.school_track, found.grade, subject);
          if (resolved.changed) {
            setSubject(resolved.subject);
            setTopicHint("");
          }
        }
      });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [studentName, isClassLocked, subject]);

  // Terapkan tema aktif setiap kali profil siswa berubah
  useEffect(() => {
    if (studentProfile?.theme_id && isValidThemeId(studentProfile.theme_id)) {
      applyThemeToDocument(studentProfile.theme_id);
    }
  }, [studentProfile?.theme_id]);

  const handleToggleSoundMuted = () => {
    setSoundMuted((prev) => {
      const next = !prev;
      saveSoundMuted(next);
      return next;
    });
  };

  const handleOpenStarShop = () => {
    const cleanName = normalizeDisplayName(studentName);
    if (cleanName.length < 2) {
      setStudentNameError("Isi Nama Lengkap Siswa dulu untuk membuka Toko Bintang.");
      setStage("setup");
      const el = document.getElementById("student-full-name");
      el?.focus();
      return;
    }
    setShowStarShop(true);
  };

  const handleStarShopProfileUpdated = (updated: StudentProfile) => {
    setStudentProfile(updated);
    if (updated.theme_id && isValidThemeId(updated.theme_id)) {
      applyThemeToDocument(updated.theme_id);
    }
  };

  // Tutup dialog konfirmasi pindah kelas saat menekan tombol Escape
  useEffect(() => {
    if (!pendingClassChange) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPendingClassChange(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pendingClassChange]);

  const handleChangeStudentName = (raw: string) => {
    setStudentName(raw);
    setClassSyncNotice(null);
    if (studentNameError && normalizeDisplayName(raw).length >= 2) {
      setStudentNameError(null);
    }
    const key = toStudentKey(raw);
    if (key.length >= 2) {
      const localProfile = getLocalStudentProfile(key);
      setStudentProfile(localProfile);
      setBadgeCount(getLocalStudentBadges(key).length);
      if (localProfile && !isClassLocked && syncedProfileKeyRef.current !== localProfile.student_key) {
        syncedProfileKeyRef.current = localProfile.student_key;
        setConfirmedOverrideScope(null);
        applyTrackAndGrade(localProfile.school_track, localProfile.grade);
        setClassSyncNotice(
          `Kelas otomatis disesuaikan ke ${localProfile.school_track} Kelas ${localProfile.grade}.`
        );
      }
    } else {
      syncedProfileKeyRef.current = null;
      setConfirmedOverrideScope(null);
      setStudentProfile(null);
      setBadgeCount(0);
    }
  };

  const handleSwitchStudent = () => {
    runTokenRef.current += 1;
    clearActiveStudent();
    applyThemeToDocument(DEFAULT_THEME_ID);
    syncedProfileKeyRef.current = null;
    setConfirmedOverrideScope(null);
    setClassSyncNotice(null);
    setPendingClassChange(null);
    setShowStarShop(false);
    setStudentName("");
    setStudentNameError(null);
    setStudentProfile(null);
    setBadgeCount(0);
    setNewlyEarnedBadges([]);
    setDigitalReport(null);
    setSession(null);
    setReport(null);
    setLastFeedback(undefined);
    setSessionNumber(1);
    setErrorMsg(null);
    setStage("setup");
  };

  const handleOpenMyDigitalReport = async () => {
    const cleanName = normalizeDisplayName(studentName);
    if (cleanName.length < 2) {
      setStudentNameError("Isi Nama Lengkap Siswa dulu untuk melihat Rapor Digitalmu.");
      setStage("setup");
      return;
    }

    setErrorMsg(null);
    setLoadingDigitalReport(true);
    setStage("student-report");
    try {
      const summary = await buildDigitalReport(toStudentKey(cleanName), {
        displayName: cleanName,
        schoolTrack,
        grade,
      });
      setDigitalReport(summary);
      if (summary) {
        setStudentProfile(summary.student);
        setBadgeCount(summary.badges.length);
      }
    } finally {
      setLoadingDigitalReport(false);
    }
  };

  const requestClassChange = (nextTrack: SchoolTrack, nextGrade: GradeLevel) => {
    if (isClassLocked) return;
    if (nextTrack === schoolTrack && nextGrade === grade) return;

    const targetScope = `${nextTrack}-${nextGrade}`;
    const differsFromRegistered =
      studentProfile &&
      (studentProfile.school_track !== nextTrack || studentProfile.grade !== nextGrade);

    if (differsFromRegistered && confirmedOverrideScope !== targetScope) {
      setPendingClassChange({ schoolTrack: nextTrack, grade: nextGrade });
      return;
    }

    setClassSyncNotice(null);
    applyTrackAndGrade(nextTrack, nextGrade);
  };

  const handleConfirmClassChange = () => {
    if (!pendingClassChange) return;
    const { schoolTrack: nextTrack, grade: nextGrade } = pendingClassChange;
    setConfirmedOverrideScope(`${nextTrack}-${nextGrade}`);
    setPendingClassChange(null);
    setClassSyncNotice(null);
    applyTrackAndGrade(nextTrack, nextGrade);
  };

  const handleChangeSchoolTrack = (nextTrack: SchoolTrack) => {
    requestClassChange(nextTrack, grade);
  };

  const handleChangeGrade = (nextGrade: GradeLevel) => {
    requestClassChange(schoolTrack, nextGrade);
  };

  const handleChangeSubject = (nextSubject: SubjectName) => {
    setSubject(nextSubject);
    setLastFeedback(undefined);
    setSelectionNotice(null);
  };

  const [session, setSession] = useState<QuizSessionPayload | null>(null);
  const [questionsReady, setQuestionsReady] = useState(false);
  const [prefetchPhase, setPrefetchPhase] = useState<"questions" | "audit" | "ready">("questions");
  const [questionsError, setQuestionsError] = useState<string | null>(null);
  const [isLoadingVisuals, setIsLoadingVisuals] = useState(false);

  const [report, setReport] = useState<EvaluationReportOutput | null>(null);
  const [lastFeedback, setLastFeedback] = useState<AdaptiveFeedbackBundle | undefined>(
    undefined
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [useDemoMode, setUseDemoMode] = useState(false);

  // Penjaga agar panggilan background prefetch dari sesi lama otomatis diabaikan jika user kembali ke Beranda
  const runTokenRef = useRef(0);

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

  /**
   * Background Prefetch:
   * Menjalankan Agent 3 (Bank Soal) -> Agent 6 (Audit Logika & Relevansi) -> Agent 5 (Lazy SVG)
   * di latar belakang saat anak membaca halaman Materi.
   */
  const prefetchQuestionsAndVisuals = async (params: {
    runToken: number;
    syllabus: SyllabusOutput;
    material: MaterialOutput;
    nextSessionNumber: number;
    feedback?: AdaptiveFeedbackBundle;
    startedAt: number;
  }) => {
    const { runToken, syllabus, material, nextSessionNumber, feedback, startedAt } = params;
    setQuestionsReady(false);
    setPrefetchPhase("questions");
    setQuestionsError(null);
    setIsLoadingVisuals(false);

    try {
      const activeScopeKey = buildScopeKey(schoolTrack, grade, subject);
      const recentPrompts = readRecentPromptsForScope(activeScopeKey);
      const step3 = await callStepApi<{ questionBank: QuestionBankOutput }>({
        step: "questions",
        schoolTrack,
        grade,
        subject,
        questionCount,
        sessionNumber: nextSessionNumber,
        syllabus,
        material,
        previousFeedback: feedback,
        recentQuestionPrompts: recentPrompts,
        variationSeed: Date.now(),
      });

      if (runTokenRef.current !== runToken) return;

      const questionBank = step3.questionBank;
      appendRecentPromptsForScope(
        activeScopeKey,
        questionBank.questions.map((q) => q.prompt)
      );
      let finalQuestions: GeneratedQuestion[] = questionBank.questions;
      let auditedCount = 0;
      let revisedCount = 0;

      // Jalankan Agent 6 sebagai gerbang validasi kualitas, logika & relevansi soal
      setPrefetchPhase("audit");
      try {
        const step6 = await callStepApi<{
          questions: GeneratedQuestion[];
          auditItems: QuestionAuditItem[];
          revisedCount: number;
        }>({
          step: "audit",
          schoolTrack,
          grade,
          subject,
          sessionNumber: nextSessionNumber,
          syllabus,
          questions: questionBank.questions,
        });

        if (runTokenRef.current !== runToken) return;
        if (Array.isArray(step6.questions) && step6.questions.length > 0) {
          finalQuestions = step6.questions;
          auditedCount = step6.auditItems?.length ?? finalQuestions.length;
          revisedCount = step6.revisedCount ?? 0;
        }
      } catch {
        // Jika Agent 6 gagal sementara, tetap lanjut memakai soal terverifikasi deterministik dari Agent 3
      }

      if (runTokenRef.current !== runToken) return;

      const visualTargets = finalQuestions.filter(
        (q) =>
          q.needsVisual === true &&
          (Boolean(q.visualSpec) || Boolean(q.visualPrompt?.trim()))
      );

      setSession((prev) =>
        prev
          ? {
              ...prev,
              adaptiveStrategyUsed: questionBank.adaptiveStrategyUsed,
              questions: finalQuestions as QuizQuestionWithVisual[],
              telemetry: {
                visualsRequested: visualTargets.length,
                visualsGenerated: 0,
                generationTimeMs: Date.now() - startedAt,
                auditedCount,
                revisedCount,
              },
            }
          : prev
      );
      setPrefetchPhase("ready");
      setQuestionsReady(true);

      // Jalankan Agent 5 pada soal yang sudah lulus audit Agent 6
      if (visualTargets.length > 0) {
        setIsLoadingVisuals(true);
        try {
          const step5 = await callStepApi<{ visuals: VisualIllustration[] }>({
            step: "visuals",
            schoolTrack,
            grade,
            subject,
            sessionNumber: nextSessionNumber,
            questions: finalQuestions,
          });

          if (runTokenRef.current !== runToken) return;

          const visuals = step5.visuals ?? [];
          const visualMap = new Map(visuals.map((v) => [v.questionId, v]));

          setSession((prev) => {
            if (!prev) return prev;
            const merged = prev.questions.map((q) => {
              const illustration = visualMap.get(q.id);
              return illustration
                ? { ...q, illustration }
                : { ...q, needsVisual: false, illustration: undefined };
            });
            return {
              ...prev,
              questions: merged,
              telemetry: {
                ...prev.telemetry,
                visualsGenerated: visuals.length,
              },
            };
          });
        } catch {
          // Jika Agent 5 gagal, bersihkan flag loading tanpa mengganggu soal yang sudah aktif
        } finally {
          if (runTokenRef.current === runToken) {
            setIsLoadingVisuals(false);
          }
        }
      }
    } catch (err) {
      if (runTokenRef.current !== runToken) return;
      setQuestionsError(
        err instanceof Error ? err.message : "Gagal menyiapkan soal di latar belakang."
      );
    }
  };

  const loadDemoSession = async (opts: {
    nextSessionNumber: number;
    feedback?: AdaptiveFeedbackBundle;
  }) => {
    const res = await fetch("/api/quiz/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        schoolTrack,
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
      throw new Error(data.error || "Gagal memuat contoh latihan.");
    }
    setSession(data);
    setPrefetchPhase("ready");
    setQuestionsReady(true);
    setQuestionsError(null);
    setIsLoadingVisuals(false);
    setUseDemoMode(true);
    setReport(null);
    setStage("material");
  };

  const startSession = async (opts: {
    nextSessionNumber: number;
    feedback?: AdaptiveFeedbackBundle;
    forceDemo?: boolean;
  }) => {
    const runToken = ++runTokenRef.current;
    setErrorMsg(null);
    setQuestionsError(null);
    setQuestionsReady(false);
    setIsLoadingVisuals(false);
    setSessionNumber(opts.nextSessionNumber);
    setStage("generating");

    const startedAt = Date.now();

    try {
      if (opts.forceDemo) {
        await loadDemoSession(opts);
        return;
      }

      // TAHAP CEPAT: Agent 1 (lokal 0ms pada sesi standar) + Agent 2 (Materi) dalam 1 panggilan
      let syllabus: SyllabusOutput;
      let material: MaterialOutput;
      let scopeKey = buildScopeKey(schoolTrack, grade, subject);
      try {
        const prepared = await callStepApi<{
          syllabus: SyllabusOutput;
          material: MaterialOutput;
          scopeKey?: string;
        }>({
          step: "prepare",
          schoolTrack,
          grade,
          subject,
          topicHint: topicHint.trim() || undefined,
          sessionNumber: opts.nextSessionNumber,
          previousFeedback: opts.feedback,
        });
        syllabus = prepared.syllabus;
        material = prepared.material;
        if (prepared.scopeKey) scopeKey = prepared.scopeKey;
      } catch (err) {
        if ((err as { useDemoFallback?: boolean }).useDemoFallback) {
          await loadDemoSession(opts);
          return;
        }
        throw err;
      }

      if (runTokenRef.current !== runToken) return;

      // Langsung tampilkan halaman Materi agar anak bisa membaca tanpa menunggu soal selesai!
      const initialSession: QuizSessionPayload = {
        sessionId: `sesi-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sessionNumber: opts.nextSessionNumber,
        schoolTrack,
        grade,
        subject,
        scopeKey,
        isDemoMode: false,
        syllabus,
        material,
        adaptiveStrategyUsed: "",
        questions: [],
        telemetry: {
          visualsRequested: 0,
          visualsGenerated: 0,
          generationTimeMs: Date.now() - startedAt,
        },
      };

      setSession(initialSession);
      setUseDemoMode(false);
      setReport(null);
      setStage("material");

      // Jalankan Agent 3 & Agent 5 di latar belakang saat anak membaca materi
      void prefetchQuestionsAndVisuals({
        runToken,
        syllabus,
        material,
        nextSessionNumber: opts.nextSessionNumber,
        feedback: opts.feedback,
        startedAt,
      });
    } catch (err) {
      if (runTokenRef.current !== runToken) return;
      setErrorMsg(
        err instanceof Error ? err.message : "Terjadi kesalahan koneksi ke server."
      );
      setStage("setup");
    }
  };

  const handleRetryQuestions = () => {
    if (!session) return;
    const runToken = ++runTokenRef.current;
    void prefetchQuestionsAndVisuals({
      runToken,
      syllabus: session.syllabus,
      material: session.material,
      nextSessionNumber: session.sessionNumber,
      feedback: lastFeedback,
      startedAt: Date.now(),
    });
  };

  const handleStartInitial = (forceDemo = false) => {
    const cleanName = normalizeDisplayName(studentName);
    if (cleanName.length < 2) {
      setStudentNameError("Nama Lengkap Siswa wajib diisi minimal 2 huruf sebelum mulai latihan.");
      const el = document.getElementById("student-full-name");
      el?.focus();
      return;
    }

    setStudentName(cleanName);
    setStudentNameError(null);
    setNewlyEarnedBadges([]);
    setLastFeedback(undefined);

    void upsertStudentProfile({
      displayName: cleanName,
      schoolTrack,
      grade,
    }).then((profile) => {
      setStudentProfile(profile);
      setBadgeCount(getLocalStudentBadges(profile.student_key).length);
    });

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
          schoolTrack: session.schoolTrack,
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

      // Catat hasil tes, bintang, streak harian, dan lencana ke profil student_key (localStorage + Supabase)
      try {
        const cleanName = normalizeDisplayName(studentName) || "Siswa Cerdas";
        const recorded = await recordQuizAttempt({
          displayName: cleanName,
          schoolTrack: session.schoolTrack,
          grade: session.grade,
          subject: session.subject,
          sessionNumber: session.sessionNumber,
          report: data,
          questions: session.questions,
        });
        setStudentProfile(recorded.profile);
        setNewlyEarnedBadges(recorded.newlyEarnedBadges);
        setBadgeCount(recorded.allBadges.length);
      } catch {
        // Jangan pernah gagalkan penampilan rapor anak jika penyimpanan eksternal bermasalah
      }

      setLastFeedback({
        scopeKey:
          session.scopeKey ||
          buildScopeKey(session.schoolTrack, session.grade, session.subject),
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
    runTokenRef.current += 1;
    setStage("setup");
    setSession(null);
    setReport(null);
    setQuestionsReady(false);
    setQuestionsError(null);
    setIsLoadingVisuals(false);
    setLastFeedback(undefined);
    setSessionNumber(1);
    setErrorMsg(null);
  };

  const handleBackFromTeacher = () => {
    // Segarkan profil hanya jika di tab ini memang sedang ada nama yang diketik; jangan isi otomatis nama siswa lain
    const key = toStudentKey(studentName);
    if (key.length < 2) {
      syncedProfileKeyRef.current = null;
      setStudentProfile(null);
      setBadgeCount(0);
    } else {
      const localProfile = getLocalStudentProfile(key);
      setStudentProfile(localProfile);
      setBadgeCount(getLocalStudentBadges(key).length);
      if (localProfile && !isClassLocked) {
        applyTrackAndGrade(localProfile.school_track, localProfile.grade);
      }
    }
    handleResetHome();
  };

  const handleUnlockClassFromSetup = () => {
    setIsClassLocked(false);
    setSelectionNotice("Kunci kelas dibuka. Pastikan siswa memilih kelas yang benar sebelum mulai.");
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("lock");
      window.history.replaceState({}, "", url.toString());
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Ilustrasi PNG transparan di seluruh area kosong halaman (sembunyi saat kuis, mode guru, & cetak) */}
      <PageAmbientIllustrations
        sceneIndex={ambientSceneIndex}
        hidden={stage === "quiz" || stage === "teacher"}
      />

      {/* Navbar Solid (tersembunyi otomatis saat mode cetak; lebih ringkas saat mengerjakan soal) */}
      <header className="no-print sticky top-0 z-30 theme-header border-b-2">
        <div
          className={`max-w-5xl mx-auto px-3 sm:px-4 flex flex-wrap items-center justify-between gap-2 ${
            stage === "quiz" ? "min-h-[52px] py-1" : "min-h-[64px] py-2"
          }`}
        >
          <button
            type="button"
            onClick={handleResetHome}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="w-10 h-10 rounded-xl bg-sky-700 text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <div className="font-display font-bold text-lg text-slate-900 leading-none">
                CerdasSD
              </div>
              <div className="text-xs font-bold text-slate-700">
                Latihan Ulangan SD / MI Kelas 1-6
              </div>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Tombol Mute / Unmute Suara Selebrasi Akhir (aman untuk ruang kelas) */}
            <button
              type="button"
              aria-pressed={soundMuted}
              onClick={handleToggleSoundMuted}
              title={
                soundMuted
                  ? "Suara selebrasi akhir dimatikan. Ketuk untuk menyalakan."
                  : "Suara selebrasi akhir aktif. Ketuk untuk membisukan."
              }
              aria-label={soundMuted ? "Nyalakan suara selebrasi akhir" : "Bisukan suara selebrasi akhir"}
              className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold transition-colors ${
                soundMuted
                  ? "bg-slate-100 border-slate-400 text-slate-800 hover:bg-slate-200"
                  : "bg-white border-sky-300 text-sky-950 hover:bg-skysoft"
              }`}
            >
              {soundMuted ? (
                <VolumeX className="w-4 h-4 text-slate-700 shrink-0" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-sky-800 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden md:inline">{soundMuted ? "Bisu" : "Suara"}</span>
            </button>

            {normalizeDisplayName(studentName).length >= 2 && stage !== "teacher" && (
              <button
                type="button"
                onClick={handleSwitchStudent}
                title="Ganti nama siswa yang sedang aktif"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-2.5 py-1 rounded-xl bg-sunny hover:bg-amber-200 border border-amber-500 text-xs font-extrabold text-slate-900"
              >
                <StudentAvatar avatarId={studentProfile?.avatar_id} size="xs" />
                <span className="max-w-[100px] truncate">{normalizeDisplayName(studentName)}</span>
                <span className="text-[11px] underline text-amber-950">Ganti</span>
              </button>
            )}

            {stage !== "teacher" && stage !== "quiz" && (
              <button
                type="button"
                onClick={handleOpenStarShop}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 border border-amber-600 text-xs font-extrabold text-slate-950"
              >
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Toko Bintang</span>
                {studentProfile && (
                  <span className="px-1.5 py-0.5 rounded bg-white/80 text-[11px] text-amber-950">
                    {getStarBalance(studentProfile)}★
                  </span>
                )}
              </button>
            )}

            {stage !== "teacher" && stage !== "student-report" && (
              <button
                type="button"
                onClick={() => void handleOpenMyDigitalReport()}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-xl bg-skysoft hover:bg-sky-200 border border-sky-300 text-xs font-extrabold text-sky-950"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Rapor Saya</span>
              </button>
            )}

            {stage !== "teacher" && (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStage("teacher");
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-extrabold text-white"
              >
                <Shield className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>Mode Guru</span>
              </button>
            )}

            {stage !== "setup" && (
              <button
                type="button"
                onClick={handleResetHome}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-xl bg-white border-2 border-slate-300 text-xs font-extrabold text-slate-900 hover:bg-slate-100"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Beranda
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Konten Utama */}
      <main
        className={`relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 ${
          stage === "quiz" ? "py-2.5 sm:py-3.5" : "py-5 sm:py-7"
        }`}
      >
        {errorMsg && (
          <div
            role="alert"
            className="no-print mb-5 p-4 rounded-xl bg-rose-50 border-2 border-rose-300 text-rose-950 flex items-start gap-2.5 text-sm font-semibold"
          >
            <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {stage === "setup" && (
          <SetupScreen
            sceneIndex={ambientSceneIndex}
            studentName={studentName}
            studentNameError={studentNameError}
            studentProfile={studentProfile}
            badgeCount={badgeCount}
            schoolTrack={schoolTrack}
            grade={grade}
            subject={subject}
            topicHint={topicHint}
            questionCount={questionCount}
            selectionNotice={selectionNotice}
            classSyncNotice={classSyncNotice}
            isClassLocked={isClassLocked}
            onUnlockClassRequest={() => setStage("teacher")}
            onChangeStudentName={handleChangeStudentName}
            onOpenMyReport={() => void handleOpenMyDigitalReport()}
            onOpenStarShop={handleOpenStarShop}
            onChangeSchoolTrack={handleChangeSchoolTrack}
            onChangeGrade={handleChangeGrade}
            onChangeSubject={handleChangeSubject}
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
          />
        )}

        {stage === "material" && session && (
          <MaterialBriefCard
            sceneIndex={ambientSceneIndex}
            syllabus={session.syllabus}
            material={session.material}
            adaptiveStrategyUsed={session.adaptiveStrategyUsed || undefined}
            sessionNumber={session.sessionNumber}
            questionCount={session.questions.length || questionCount}
            questionsReady={questionsReady}
            prefetchPhase={prefetchPhase}
            questionsError={questionsError}
            isLoadingVisuals={isLoadingVisuals}
            onRetryQuestions={handleRetryQuestions}
            onStartQuiz={() => setStage("quiz")}
            onCancelWrongClass={handleResetHome}
          />
        )}

        {stage === "quiz" && session && session.questions.length > 0 && (
          <QuizWorkspace
            session={session}
            studentName={normalizeDisplayName(studentName)}
            isLoadingVisuals={isLoadingVisuals}
            onBackToMaterial={() => setStage("material")}
            onCancelWrongClass={handleResetHome}
            onSubmitQuiz={handleSubmitQuiz}
          />
        )}

        {stage === "evaluating" && (
          <AgentProgressLoader mode="evaluating" sessionNumber={sessionNumber} />
        )}

        {stage === "report" && report && session && (
          <EvaluationReport
            report={report}
            schoolTrack={session.schoolTrack}
            grade={session.grade}
            subject={session.subject}
            sessionNumber={session.sessionNumber}
            studentProfile={studentProfile}
            newlyEarnedBadges={newlyEarnedBadges}
            onOpenDigitalReport={() => void handleOpenMyDigitalReport()}
            onOpenStarShop={handleOpenStarShop}
            onStartAdaptiveNext={handleStartAdaptiveNext}
            onBackHome={handleResetHome}
          />
        )}

        {stage === "student-report" && (
          loadingDigitalReport ? (
            <div className="card-soft p-8 text-center text-sm font-bold text-sky-900">
              Memuat Rapor Digital...
            </div>
          ) : digitalReport ? (
            <DigitalReportView
              report={digitalReport}
              onClose={handleResetHome}
              closeLabel="Kembali ke Beranda"
            />
          ) : (
            <div className="card-soft p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-800">
                Belum ada data rapor untuk nama siswa tersebut.
              </p>
              <button
                type="button"
                onClick={handleResetHome}
                className="btn-touch px-5 bg-sky-700 text-white text-sm"
              >
                Mulai Latihan Pertama
              </button>
            </div>
          )
        )}

        {stage === "teacher" && (
          <TeacherDashboard
            onBack={handleBackFromTeacher}
            isClassLocked={isClassLocked}
            onUnlockClass={handleUnlockClassFromSetup}
          />
        )}
      </main>

      {/* Modal Toko Bintang (Tukar Bintang dengan Avatar & Tema Warna) */}
      {showStarShop && normalizeDisplayName(studentName).length >= 2 && (
        <StarShopModal
          studentName={normalizeDisplayName(studentName)}
          schoolTrack={schoolTrack}
          grade={grade}
          studentProfile={studentProfile}
          onProfileUpdated={handleStarShopProfileUpdated}
          onClose={() => setShowStarShop(false)}
        />
      )}

      {/* Dialog Konfirmasi Pindah Kelas (Mencegah anak kelas 1 tidak sengaja pindah ke kelas 6) */}
      {pendingClassChange && studentProfile && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="class-change-dialog-title"
          onClick={() => setPendingClassChange(null)}
        >
          <div
            className="card-soft max-w-md w-full p-5 sm:p-6 bg-white space-y-4 border-2 border-amber-500"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center px-2.5 py-1 rounded-lg bg-sunny border border-amber-400 text-xs font-extrabold text-amber-950">
                Cek Pilihan Kelas
              </div>
              <h2
                id="class-change-dialog-title"
                className="font-display text-xl font-bold text-slate-900"
              >
                Pindah dari {studentProfile.school_track} Kelas {studentProfile.grade} ke{" "}
                {pendingClassChange.schoolTrack} Kelas {pendingClassChange.grade}?
              </h2>
            </div>

            <p className="text-sm text-slate-800 leading-relaxed">
              Halo <strong>{studentProfile.display_name}</strong>, sebelumnya kamu tercatat di{" "}
              <strong>
                {studentProfile.school_track} Kelas {studentProfile.grade}
              </strong>
              .{" "}
              {pendingClassChange.grade > studentProfile.grade
                ? `Soal Kelas ${pendingClassChange.grade} lebih sulit dari Kelas ${studentProfile.grade}.`
                : `Materi Kelas ${pendingClassChange.grade} berbeda dengan kelasmu saat ini.`}{" "}
              Jika tidak sengaja tertekan, pilih tombol <strong>Tetap di Kelas {studentProfile.grade}</strong> ya!
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPendingClassChange(null)}
                className="btn-touch flex-1 bg-sky-700 hover:bg-sky-800 text-white text-sm shadow-playful-sky"
              >
                Tetap di {studentProfile.school_track} Kelas {studentProfile.grade}
              </button>
              <button
                type="button"
                onClick={handleConfirmClassChange}
                className="btn-touch px-4 bg-white border-2 border-slate-400 text-slate-900 hover:bg-slate-100 text-sm"
              >
                Ya, Pindah ke Kelas {pendingClassChange.grade}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
