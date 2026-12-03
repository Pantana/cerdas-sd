"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CloudUpload,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  KeyRound,
  Link2,
  Lock,
  LockOpen,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCog,
} from "lucide-react";
import DigitalReportView from "@/components/DigitalReportView";
import { ALL_SUBJECT_NAMES } from "@/lib/curriculum-catalog";
import {
  buildAttemptsCsv,
  buildDigitalReport,
  checkServerSupabaseStatus,
  deleteQuizAttemptRecord,
  deleteStudentRecords,
  fetchAllAttempts,
  fetchAllStudents,
  readStorageMode,
  resetAllReportData,
  saveStorageMode,
  syncAllLocalDataToSupabase,
  updateStudentClass,
  type StorageMode,
} from "@/lib/student-store";
import { isSupabaseBrowserConfigured } from "@/lib/supabase";
import {
  listSvgIllustrations,
  normalizeSvgSlug,
  saveSvgIllustration,
} from "@/lib/svg-bank";
import { sanitizeInlineSvg } from "@/lib/svg-sanitizer";
import type { GradeLevel, SchoolTrack } from "@/types/agents";
import type {
  DigitalReportSummary,
  QuizAttemptRecord,
  StudentProfile,
  SvgIllustrationRecord,
} from "@/types/student";

interface TeacherDashboardProps {
  onBack: () => void;
  isClassLocked?: boolean;
  onUnlockClass?: () => void;
}

type TeacherTab = "grades" | "report" | "svg";

const SESSION_PIN_KEY = "cerdassd_teacher_pin_v1";

export default function TeacherDashboard({
  onBack,
  isClassLocked = false,
  onUnlockClass,
}: TeacherDashboardProps) {
  const [authorizedPin, setAuthorizedPin] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [verifyingPin, setVerifyingPin] = useState(false);

  const [activeTab, setActiveTab] = useState<TeacherTab>("grades");
  const [loadingData, setLoadingData] = useState(false);
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [attempts, setAttempts] = useState<QuizAttemptRecord[]>([]);
  const [svgs, setSvgs] = useState<SvgIllustrationRecord[]>([]);

  // Filter Daftar Nilai
  const [searchName, setSearchName] = useState("");
  const [filterTrack, setFilterTrack] = useState<"ALL" | "SD" | "MI">("ALL");
  const [filterGrade, setFilterGrade] = useState<string>("ALL");
  const [filterSubject, setFilterSubject] = useState<string>("ALL");

  // Kelola Data Rapor & Link Kelas Terkunci
  const [dataStatusMsg, setDataStatusMsg] = useState<{
    type: "ok" | "warn" | "err";
    text: string;
  } | null>(null);
  const [pendingDeleteAttemptId, setPendingDeleteAttemptId] = useState<string | null>(null);
  const [deletingAttemptId, setDeletingAttemptId] = useState<string | null>(null);
  const [syncingToCloud, setSyncingToCloud] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState("");
  const [resettingAll, setResettingAll] = useState(false);

  // Generator Link Kelas Terkunci
  const [linkTrack, setLinkTrack] = useState<SchoolTrack>("SD");
  const [linkGrade, setLinkGrade] = useState<GradeLevel>(1);
  const [copiedClassLink, setCopiedClassLink] = useState(false);

  // Rapor Digital & Koreksi Kelas Siswa
  const [selectedStudentKey, setSelectedStudentKey] = useState<string>("");
  const [selectedReport, setSelectedReport] = useState<DigitalReportSummary | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [editTrack, setEditTrack] = useState<SchoolTrack>("SD");
  const [editGrade, setEditGrade] = useState<GradeLevel>(1);
  const [savingStudentClass, setSavingStudentClass] = useState(false);
  const [confirmDeleteStudent, setConfirmDeleteStudent] = useState(false);
  const [deletingStudent, setDeletingStudent] = useState(false);

  // Katalog SVG
  const [svgSearch, setSvgSearch] = useState("");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [svgSlug, setSvgSlug] = useState("");
  const [svgTitle, setSvgTitle] = useState("");
  const [svgSubject, setSvgSubject] = useState<string>("Matematika");
  const [svgGrade, setSvgGrade] = useState<string>("4");
  const [svgTags, setSvgTags] = useState("");
  const [svgCode, setSvgCode] = useState("");
  const [svgStatusMsg, setSvgStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [savingSvg, setSavingSvg] = useState(false);

  const [supabaseAvailable, setSupabaseAvailable] = useState(
    isSupabaseBrowserConfigured()
  );
  const [storageMode, setStorageMode] = useState<StorageMode>("local");

  // Pulihkan sesi PIN guru di tab aktif, mode penyimpanan, & cek status Supabase server
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.sessionStorage.getItem(SESSION_PIN_KEY);
    if (saved) {
      setAuthorizedPin(saved);
    }
    setStorageMode(readStorageMode());
    void checkServerSupabaseStatus().then((serverReady) => {
      if (serverReady) setSupabaseAvailable(true);
    });
  }, []);

  const refreshAllData = useCallback(async (overrideMode?: StorageMode) => {
    const activeMode = overrideMode ?? readStorageMode();
    setLoadingData(true);
    try {
      const [stList, attList, svgList] = await Promise.all([
        fetchAllStudents(activeMode),
        fetchAllAttempts(activeMode),
        listSvgIllustrations(),
      ]);
      setStudents(stList);
      setAttempts(attList);
      setSvgs(svgList);
      setSelectedStudentKey((prev) => {
        if (prev && stList.some((s) => s.student_key === prev)) return prev;
        return stList[0]?.student_key || "";
      });
    } finally {
      setLoadingData(false);
    }
  }, []);

  const selectedStudentObj = useMemo(
    () => students.find((s) => s.student_key === selectedStudentKey) ?? null,
    [students, selectedStudentKey]
  );

  useEffect(() => {
    if (!selectedStudentObj) return;
    setEditTrack(selectedStudentObj.school_track);
    setEditGrade(selectedStudentObj.grade);
    setConfirmDeleteStudent(false);
  }, [selectedStudentObj]);

  const classLockUrl = useMemo(() => {
    const query = `/?track=${linkTrack}&grade=${linkGrade}&lock=1`;
    if (typeof window === "undefined") return query;
    return `${window.location.origin}${query}`;
  }, [linkTrack, linkGrade]);

  const handleCopyClassLink = async () => {
    try {
      await navigator.clipboard.writeText(classLockUrl);
      setCopiedClassLink(true);
      setTimeout(() => setCopiedClassLink(false), 2000);
    } catch {
      setCopiedClassLink(true);
    }
  };

  const handleDeleteAttempt = async (attemptId: string, studentKey: string) => {
    if (!authorizedPin) return;
    setDataStatusMsg(null);
    setDeletingAttemptId(attemptId);
    try {
      const res = await deleteQuizAttemptRecord({
        attemptId,
        studentKey,
        pin: authorizedPin,
      });
      if (!res.ok) {
        setDataStatusMsg({ type: "err", text: res.error || "Gagal menghapus riwayat nilai." });
        return;
      }
      setDataStatusMsg({
        type: res.supabaseSynced ? "ok" : "warn",
        text: res.supabaseSynced
          ? "Riwayat nilai berhasil dihapus dari lokal & Supabase, dan total bintang siswa telah dihitung ulang."
          : res.warning || "Riwayat nilai dihapus di browser lokal.",
      });
      setPendingDeleteAttemptId(null);
      await refreshAllData();
      if (selectedStudentKey === studentKey) {
        const updatedReport = await buildDigitalReport(studentKey);
        setSelectedReport(updatedReport);
      }
    } finally {
      setDeletingAttemptId(null);
    }
  };

  const handleSaveStudentClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorizedPin || !selectedStudentKey) return;
    setDataStatusMsg(null);
    setSavingStudentClass(true);
    try {
      const res = await updateStudentClass({
        studentKey: selectedStudentKey,
        schoolTrack: editTrack,
        grade: editGrade,
        pin: authorizedPin,
      });
      if (!res.ok) {
        setDataStatusMsg({ type: "err", text: res.error || "Gagal mengubah kelas siswa." });
        return;
      }
      setDataStatusMsg({
        type: res.supabaseSynced ? "ok" : "warn",
        text: res.supabaseSynced
          ? `Kelas siswa diperbarui menjadi ${editTrack} Kelas ${editGrade} (lokal & Supabase).`
          : res.warning || `Kelas siswa diperbarui menjadi ${editTrack} Kelas ${editGrade} (lokal).`,
      });
      await refreshAllData();
      const updatedReport = await buildDigitalReport(selectedStudentKey);
      setSelectedReport(updatedReport);
    } finally {
      setSavingStudentClass(false);
    }
  };

  const handleDeleteSelectedStudent = async () => {
    if (!authorizedPin || !selectedStudentKey) return;
    const targetName = selectedStudentObj?.display_name || selectedStudentKey;
    setDataStatusMsg(null);
    setDeletingStudent(true);
    try {
      const res = await deleteStudentRecords({
        studentKey: selectedStudentKey,
        pin: authorizedPin,
      });
      if (!res.ok) {
        setDataStatusMsg({ type: "err", text: res.error || "Gagal menghapus data siswa." });
        return;
      }
      setConfirmDeleteStudent(false);
      setSelectedReport(null);
      setDataStatusMsg({
        type: res.supabaseSynced ? "ok" : "warn",
        text: res.supabaseSynced
          ? `Profil dan seluruh rapor "${targetName}" telah dihapus dari lokal & Supabase.`
          : res.warning || `Profil "${targetName}" dihapus dari browser lokal.`,
      });
      await refreshAllData();
    } finally {
      setDeletingStudent(false);
    }
  };

  const handleResetAllReports = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorizedPin || resetConfirmText.trim().toUpperCase() !== "HAPUS") return;
    setDataStatusMsg(null);
    setResettingAll(true);
    try {
      const res = await resetAllReportData(authorizedPin);
      if (!res.ok) {
        setDataStatusMsg({ type: "err", text: res.error || "Gagal membersihkan data rapor." });
        return;
      }
      setResetConfirmText("");
      setSelectedStudentKey("");
      setSelectedReport(null);
      setDataStatusMsg({
        type: res.supabaseSynced ? "ok" : "warn",
        text: res.supabaseSynced
          ? "Semua data siswa, nilai, dan lencana berhasil dibersihkan dari lokal & Supabase. Bank SVG tetap aman."
          : res.warning || "Data lokal berhasil dibersihkan. Bank SVG tetap aman.",
      });
      await refreshAllData();
    } finally {
      setResettingAll(false);
    }
  };

  const handleSyncLocalToSupabase = useCallback(async (showBanner = true) => {
    setSyncingToCloud(true);
    try {
      const res = await syncAllLocalDataToSupabase();
      if (res.supabaseConfigured) {
        setSupabaseAvailable(true);
      }
      if (!showBanner) return;

      if (!res.supabaseConfigured) {
        setDataStatusMsg({
          type: "warn",
          text: "Server belum mendeteksi konfigurasi Supabase. Pastikan SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY sudah dipasang di Vercel lalu Redeploy.",
        });
      } else if (res.syncedToSupabase) {
        setDataStatusMsg({
          type: "ok",
          text:
            res.syncedStudents === 0 && res.syncedAttempts === 0
              ? "Mode Supabase aktif. Belum ada data lokal baru yang perlu diunggah."
              : `Berhasil menyinkronkan ${res.syncedStudents} profil siswa, ${res.syncedAttempts} riwayat nilai, dan ${res.syncedBadges} lencana ke Supabase.`,
        });
      } else {
        setDataStatusMsg({
          type: "err",
          text: `Sinkronisasi sebagian/gagal: ${res.errors.join(" | ") || "Periksa izin tabel Supabase."}`,
        });
      }
    } finally {
      setSyncingToCloud(false);
    }
  }, []);

  const handleToggleStorageMode = async () => {
    const nextMode: StorageMode = storageMode === "supabase" ? "local" : "supabase";
    if (nextMode === "supabase" && !supabaseAvailable) {
      const serverReady = await checkServerSupabaseStatus();
      setSupabaseAvailable(serverReady);
      if (!serverReady) {
        setDataStatusMsg({
          type: "warn",
          text: "Supabase belum terkonfigurasi di server. Tetap menggunakan Mode Lokal (Browser).",
        });
        return;
      }
    }

    saveStorageMode(nextMode);
    setStorageMode(nextMode);

    if (nextMode === "supabase") {
      await handleSyncLocalToSupabase(true);
      await refreshAllData("supabase");
    } else {
      setDataStatusMsg({
        type: "ok",
        text: "Mode Penyimpanan dipindahkan ke Lokal (Browser). Aplikasi tidak mengakses database Supabase sampai Anda mengaktifkannya kembali.",
      });
      await refreshAllData("local");
    }
  };

  useEffect(() => {
    if (authorizedPin) {
      const activeMode = readStorageMode();
      setStorageMode(activeMode);
      if (activeMode === "supabase") {
        void handleSyncLocalToSupabase(false).then(() => refreshAllData("supabase"));
      } else {
        void refreshAllData("local");
      }
    }
  }, [authorizedPin, handleSyncLocalToSupabase, refreshAllData]);

  useEffect(() => {
    if (!authorizedPin || !selectedStudentKey) {
      setSelectedReport(null);
      return;
    }
    let cancelled = false;
    setLoadingReport(true);
    void buildDigitalReport(selectedStudentKey)
      .then((res) => {
        if (!cancelled) setSelectedReport(res);
      })
      .finally(() => {
        if (!cancelled) setLoadingReport(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authorizedPin, selectedStudentKey, attempts.length]);

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    setVerifyingPin(true);
    try {
      const res = await fetch("/api/teacher/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setPinError(data.error || "PIN Guru salah.");
        return;
      }
      const cleanPin = pinInput.trim();
      setAuthorizedPin(cleanPin);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(SESSION_PIN_KEY, cleanPin);
      }
    } catch {
      // Fallback offline: izinkan PIN default 123456 jika server tidak terjangkau
      if (pinInput.trim() === "123456") {
        setAuthorizedPin("123456");
      } else {
        setPinError("Gagal memeriksa PIN ke server.");
      }
    } finally {
      setVerifyingPin(false);
    }
  };

  const handleLogoutTeacher = () => {
    setAuthorizedPin(null);
    setPinInput("");
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(SESSION_PIN_KEY);
    }
  };

  const filteredAttempts = useMemo(() => {
    const q = searchName.trim().toLowerCase();
    return attempts.filter((a) => {
      if (q && !a.display_name.toLowerCase().includes(q) && !a.student_key.includes(q)) {
        return false;
      }
      if (filterTrack !== "ALL" && a.school_track !== filterTrack) return false;
      if (filterGrade !== "ALL" && String(a.grade) !== filterGrade) return false;
      if (filterSubject !== "ALL" && a.subject !== filterSubject) return false;
      return true;
    });
  }, [attempts, searchName, filterTrack, filterGrade, filterSubject]);

  const filteredAvgScore = useMemo(() => {
    if (filteredAttempts.length === 0) return 0;
    return Math.round(
      filteredAttempts.reduce((sum, a) => sum + a.score, 0) / filteredAttempts.length
    );
  }, [filteredAttempts]);

  const handleExportCsv = () => {
    const csv = buildAttemptsCsv(filteredAttempts);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `daftar-nilai-cerdassd-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredSvgs = useMemo(() => {
    const q = svgSearch.trim().toLowerCase();
    if (!q) return svgs;
    return svgs.filter(
      (item) =>
        item.slug.includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [svgs, svgSearch]);

  const liveSanitizedPreview = useMemo(
    () => (svgCode.trim() ? sanitizeInlineSvg(svgCode) : null),
    [svgCode]
  );

  const handleCopySlug = async (slug: string) => {
    try {
      await navigator.clipboard.writeText(slug);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug((cur) => (cur === slug ? null : cur)), 1800);
    } catch {
      setCopiedSlug(slug);
    }
  };

  const handleEditSvg = (item: SvgIllustrationRecord) => {
    setSvgSlug(item.slug);
    setSvgTitle(item.title);
    setSvgSubject(item.subject);
    setSvgGrade(item.grade ? String(item.grade) : "");
    setSvgTags(item.tags.join(", "));
    setSvgCode(item.svg_code);
    setSvgStatusMsg(null);
  };

  const handleSaveSvg = async (e: React.FormEvent) => {
    e.preventDefault();
    setSvgStatusMsg(null);
    setSavingSvg(true);
    try {
      const result = await saveSvgIllustration(
        {
          slug: normalizeSvgSlug(svgSlug),
          title: svgTitle,
          subject: svgSubject,
          grade: svgGrade ? Number(svgGrade) : null,
          tags: svgTags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          svg_code: svgCode,
        },
        authorizedPin ?? undefined
      );

      if (!result.ok) {
        setSvgStatusMsg({ type: "err", text: result.error });
        return;
      }

      setSvgStatusMsg({
        type: "ok",
        text: result.syncedToSupabase
          ? `Ilustrasi "${result.record.slug}" tersimpan ke Supabase & cache lokal!`
          : `Ilustrasi "${result.record.slug}" tersimpan di cache lokal (siap dipakai via illustration_id).`,
      });
      await refreshAllData();
    } finally {
      setSavingSvg(false);
    }
  };

  // ==========================================================================
  // GERBANG PIN GURU
  // ==========================================================================
  if (!authorizedPin) {
    return (
      <div className="max-w-md mx-auto py-8">
        <div className="card-soft p-6 space-y-5">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-xl bg-slate-900 text-amber-300 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold text-slate-900">
                Mode Guru / Admin
              </h1>
              <p className="text-xs font-semibold text-slate-700">
                Masukkan PIN Guru untuk membuka Daftar Nilai, Rapor Digital, &amp; Bank SVG.
              </p>
            </div>
          </div>

          <form onSubmit={handleVerifyPin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="teacher-pin" className="block text-sm font-bold text-slate-900">
                PIN Guru
              </label>
              <input
                id="teacher-pin"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Masukkan PIN (default: 123456)"
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-500 bg-white text-base font-bold text-slate-900 focus:border-sky-700"
              />
              <p className="text-xs text-slate-700">
                PIN bawaan adalah <strong>123456</strong> dan dapat diubah melalui variabel
                lingkungan <code>TEACHER_PIN</code>.
              </p>
            </div>

            {pinError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-bold text-rose-900"
              >
                {pinError}
              </div>
            )}

            <div className="flex gap-2.5">
              <button
                type="submit"
                disabled={verifyingPin || !pinInput.trim()}
                className="btn-touch flex-1 inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm"
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                {verifyingPin ? "Memeriksa..." : "Masuk Mode Guru"}
              </button>
              <button
                type="button"
                onClick={onBack}
                className="btn-touch px-4 bg-white border-2 border-slate-400 text-slate-900 hover:bg-slate-100 text-sm"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // DASHBOARD GURU UTAMA (3 TAB)
  // ==========================================================================
  return (
    <div className="space-y-5">
      {/* Header Dashboard Guru */}
      <section className="no-print card-soft p-5 bg-slate-900 text-white border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold">Dashboard Mode Guru</h1>
              <span
                className={`text-xs font-extrabold px-2.5 py-0.5 rounded-md ${
                  storageMode === "supabase"
                    ? "bg-emerald-700 text-white"
                    : "bg-amber-300 text-slate-950"
                }`}
              >
                {storageMode === "supabase"
                  ? "Aktif: Supabase (Cloud)"
                  : "Aktif: Lokal (Browser)"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 mt-1">
              Akses database Supabase dikendalikan penuh oleh Guru melalui switch di bawah.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Switch Lokal <-> Supabase khusus Guru */}
            <button
              type="button"
              role="switch"
              aria-checked={storageMode === "supabase"}
              disabled={syncingToCloud || loadingData}
              onClick={() => void handleToggleStorageMode()}
              className={`min-h-[44px] inline-flex items-center gap-2.5 px-3.5 rounded-xl border-2 text-xs font-extrabold transition-colors ${
                storageMode === "supabase"
                  ? "bg-emerald-800 hover:bg-emerald-700 border-emerald-400 text-white"
                  : "bg-slate-800 hover:bg-slate-700 border-amber-400 text-amber-200"
              }`}
            >
              <span>{storageMode === "supabase" ? "Supabase" : "Lokal"}</span>
              <span
                aria-hidden="true"
                className={`w-10 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                  storageMode === "supabase" ? "bg-emerald-400 justify-end" : "bg-slate-600 justify-start"
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white" />
              </span>
            </button>

            {isClassLocked && onUnlockClass && (
              <button
                type="button"
                onClick={onUnlockClass}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 border border-emerald-400 text-xs font-extrabold text-white"
              >
                <LockOpen className="w-4 h-4" aria-hidden="true" />
                Buka Kunci Kelas
              </button>
            )}
            {storageMode === "supabase" && (
              <button
                type="button"
                onClick={() =>
                  void handleSyncLocalToSupabase(true).then(() => refreshAllData("supabase"))
                }
                disabled={syncingToCloud || loadingData}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-sky-700 hover:bg-sky-600 border border-sky-400 text-xs font-extrabold text-white"
              >
                <CloudUpload
                  className={`w-4 h-4 ${syncingToCloud ? "animate-pulse" : ""}`}
                  aria-hidden="true"
                />
                {syncingToCloud ? "Menyinkronkan..." : "Sinkronkan Sekarang"}
              </button>
            )}
            <button
              type="button"
              onClick={() => void refreshAllData()}
              disabled={loadingData}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingData ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={handleLogoutTeacher}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-amber-200"
            >
              Kunci PIN
            </button>
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold"
            >
              Kembali ke Siswa
            </button>
          </div>
        </div>

        {/* Navigasi 3 Tab */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="tablist">
          {[
            { id: "grades" as const, label: "Daftar Nilai Siswa", icon: FileSpreadsheet },
            { id: "report" as const, label: "Rapor Digital Siswa", icon: FileText },
            { id: "svg" as const, label: "Bank Ilustrasi SVG", icon: ImageIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[46px] flex items-center justify-center gap-2 px-4 rounded-xl font-bold text-sm border-2 transition-colors ${
                  active
                    ? "bg-amber-300 border-amber-400 text-slate-950"
                    : "bg-slate-800 border-slate-700 text-slate-100 hover:bg-slate-700"
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Status Aksi Pengelolaan Data */}
      {dataStatusMsg && (
        <div
          role="status"
          className={`no-print p-3.5 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-start justify-between gap-3 ${
            dataStatusMsg.type === "ok"
              ? "bg-mintsoft border-emerald-500 text-emerald-950"
              : dataStatusMsg.type === "warn"
                ? "bg-sunny border-amber-500 text-amber-950"
                : "bg-rose-50 border-rose-400 text-rose-950"
          }`}
        >
          <span>{dataStatusMsg.text}</span>
          <button
            type="button"
            onClick={() => setDataStatusMsg(null)}
            className="min-h-[44px] px-2.5 rounded-lg bg-white/80 border border-slate-400 text-slate-900 text-xs font-extrabold shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* TAB 1: DAFTAR NILAI SISWA + EKSPOR CSV */}
      {activeTab === "grades" && (
        <div className="space-y-5">
          {/* Generator Link Kelas Terkunci */}
          <section className="card-soft p-4 sm:p-5 bg-skysoft/70 border-sky-300 space-y-3">
            <div className="flex items-start gap-2.5">
              <Link2 className="w-5 h-5 text-sky-800 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                  Link Khusus Kelas Terkunci (Anti Salah Pilih Kelas)
                </h2>
                <p className="text-xs text-slate-800 font-semibold">
                  Bagikan link ini ke grup kelas atau HP anak agar pilihan kelas otomatis dikunci
                  dan anak Kelas 1 tidak bisa salah tekan Kelas 6.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
              <div className="sm:col-span-3 space-y-1">
                <label htmlFor="lock-link-track" className="block text-xs font-extrabold text-slate-800">
                  Jalur
                </label>
                <select
                  id="lock-link-track"
                  value={linkTrack}
                  onChange={(e) => setLinkTrack(e.target.value as SchoolTrack)}
                  className="w-full min-h-[44px] px-3 rounded-xl border-2 border-slate-400 bg-white text-sm font-bold text-slate-900"
                >
                  <option value="SD">SD Negeri</option>
                  <option value="MI">Madrasah (MI)</option>
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label htmlFor="lock-link-grade" className="block text-xs font-extrabold text-slate-800">
                  Kelas
                </label>
                <select
                  id="lock-link-grade"
                  value={String(linkGrade)}
                  onChange={(e) => setLinkGrade(Number(e.target.value) as GradeLevel)}
                  className="w-full min-h-[44px] px-3 rounded-xl border-2 border-slate-400 bg-white text-sm font-bold text-slate-900"
                >
                  {[1, 2, 3, 4, 5, 6].map((g) => (
                    <option key={g} value={String(g)}>
                      Kelas {g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-4 space-y-1">
                <label htmlFor="lock-link-preview" className="block text-xs font-extrabold text-slate-800">
                  URL Siap Bagikan
                </label>
                <input
                  id="lock-link-preview"
                  type="text"
                  readOnly
                  value={classLockUrl}
                  className="w-full min-h-[44px] px-3 rounded-xl border-2 border-sky-300 bg-white text-xs font-mono font-bold text-slate-900"
                />
              </div>

              <div className="sm:col-span-3">
                <button
                  type="button"
                  onClick={() => void handleCopyClassLink()}
                  className="btn-touch w-full inline-flex items-center justify-center gap-1.5 px-4 bg-sky-700 hover:bg-sky-800 text-white text-sm"
                >
                  {copiedClassLink ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      Link Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      Salin Link Kelas
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

        <section className="card-soft p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Daftar Nilai Siswa ({filteredAttempts.length} hasil)
              </h2>
              <p className="text-xs text-slate-700 font-semibold">
                Total siswa terdaftar: {students.length} · Rata-rata skor terfilter:{" "}
                <strong>{filteredAvgScore}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredAttempts.length === 0}
              className="btn-touch inline-flex items-center justify-center gap-2 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-sm"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Ekspor CSV (Excel/Sheets)
            </button>
          </div>

          {/* Pencarian & Filter */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder="Cari nama siswa..."
                aria-label="Cari nama siswa"
                className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border-2 border-slate-400 bg-white text-sm font-semibold text-slate-900"
              />
            </div>

            <select
              value={filterTrack}
              onChange={(e) => setFilterTrack(e.target.value as "ALL" | "SD" | "MI")}
              aria-label="Filter Kurikulum"
              className="min-h-[44px] px-3 rounded-xl border-2 border-slate-400 bg-white text-sm font-bold text-slate-900"
            >
              <option value="ALL">Semua Kurikulum (SD &amp; MI)</option>
              <option value="SD">SD Umum / Negeri</option>
              <option value="MI">Madrasah Ibtidaiyah (MI)</option>
            </select>

            <select
              value={filterGrade}
              onChange={(e) => setFilterGrade(e.target.value)}
              aria-label="Filter Kelas"
              className="min-h-[44px] px-3 rounded-xl border-2 border-slate-400 bg-white text-sm font-bold text-slate-900"
            >
              <option value="ALL">Semua Kelas (1–6)</option>
              {[1, 2, 3, 4, 5, 6].map((g) => (
                <option key={g} value={String(g)}>
                  Kelas {g}
                </option>
              ))}
            </select>

            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              aria-label="Filter Mata Pelajaran"
              className="min-h-[44px] px-3 rounded-xl border-2 border-slate-400 bg-white text-sm font-bold text-slate-900"
            >
              <option value="ALL">Semua Mata Pelajaran</option>
              {ALL_SUBJECT_NAMES.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          {/* Tabel Daftar Nilai */}
          {filteredAttempts.length === 0 ? (
            <div className="p-8 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm font-semibold text-slate-700">
              Belum ada data nilai siswa yang cocok dengan filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-300 text-slate-800">
                    <th className="py-2.5 pr-3 font-extrabold">Tanggal</th>
                    <th className="py-2.5 pr-3 font-extrabold">Nama Siswa</th>
                    <th className="py-2.5 pr-3 font-extrabold">Kurikulum / Kelas</th>
                    <th className="py-2.5 pr-3 font-extrabold">Mapel</th>
                    <th className="py-2.5 pr-3 font-extrabold">Skor</th>
                    <th className="py-2.5 pr-3 font-extrabold">Bintang</th>
                    <th className="py-2.5 font-extrabold">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAttempts.map((a) => (
                    <tr key={a.id} className="border-b border-slate-200 hover:bg-skysoft/40">
                      <td className="py-2.5 pr-3 whitespace-nowrap text-slate-700">
                        {new Date(a.created_at).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-slate-900">
                        {a.display_name}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap text-slate-800">
                        {a.school_track} · Kelas {a.grade}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900">
                        {a.subject}
                      </td>
                      <td className="py-2.5 pr-3 font-extrabold text-sky-900">
                        {a.score} ({a.correct_count}/{a.total_questions})
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-amber-800">
                        {"★".repeat(a.stars_earned)}
                      </td>
                      <td className="py-2.5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStudentKey(a.student_key);
                              setActiveTab("report");
                            }}
                            className="min-h-[44px] px-2.5 rounded-lg text-xs font-extrabold text-sky-800 hover:bg-skysoft"
                          >
                            Lihat Rapor
                          </button>
                          {pendingDeleteAttemptId === a.id ? (
                            <>
                              <button
                                type="button"
                                disabled={deletingAttemptId === a.id}
                                onClick={() => void handleDeleteAttempt(a.id, a.student_key)}
                                className="min-h-[44px] px-3 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-extrabold"
                              >
                                {deletingAttemptId === a.id ? "Menghapus..." : "Ya, Hapus"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteAttemptId(null)}
                                className="min-h-[44px] px-2.5 rounded-lg bg-slate-100 border border-slate-400 text-slate-900 text-xs font-bold"
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingDeleteAttemptId(a.id)}
                              aria-label={`Hapus nilai ${a.display_name} mapel ${a.subject}`}
                              className="inline-flex items-center gap-1 min-h-[44px] px-2.5 rounded-lg text-xs font-bold text-rose-800 hover:bg-rose-50 border border-rose-300"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Hapus
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Panel Pembersihan Data Rapor (Mode Tes) */}
        <section className="card-soft p-5 bg-rose-50/70 border-2 border-rose-300 space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-rose-950">
                Bersihkan Semua Data Rapor (Mode Tes)
              </h2>
              <p className="text-xs sm:text-sm text-rose-900 font-semibold mt-0.5">
                Menghapus seluruh data profil siswa, riwayat nilai, dan lencana dari Supabase
                sekaligus penyimpanan lokal browser. Bank Ilustrasi SVG tidak ikut terhapus.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleResetAllReports}
            className="flex flex-col sm:flex-row sm:items-end gap-2.5"
          >
            <div className="flex-1 space-y-1">
              <label
                htmlFor="confirm-reset-reports"
                className="block text-xs font-extrabold text-rose-950"
              >
                Ketik <code>HAPUS</code> untuk mengaktifkan tombol pembersihan
              </label>
              <input
                id="confirm-reset-reports"
                type="text"
                autoComplete="off"
                value={resetConfirmText}
                onChange={(e) => setResetConfirmText(e.target.value)}
                placeholder="Ketik HAPUS"
                className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-rose-400 bg-white text-sm font-bold text-slate-900"
              />
            </div>
            <button
              type="submit"
              disabled={resettingAll || resetConfirmText.trim().toUpperCase() !== "HAPUS"}
              className="btn-touch inline-flex items-center justify-center gap-2 px-5 bg-rose-700 hover:bg-rose-800 disabled:bg-rose-300 disabled:text-rose-950 disabled:cursor-not-allowed text-white text-sm shrink-0"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              {resettingAll ? "Membersihkan..." : "Bersihkan Semua Data Rapor"}
            </button>
          </form>
        </section>
        </div>
      )}

      {/* TAB 2: RAPOR DIGITAL SISWA */}
      {activeTab === "report" && (
        <div className="space-y-4">
          <section className="no-print card-soft p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <label
                htmlFor="teacher-student-select"
                className="text-sm font-extrabold text-slate-900 shrink-0"
              >
                Pilih Siswa:
              </label>
              <select
                id="teacher-student-select"
                value={selectedStudentKey}
                onChange={(e) => setSelectedStudentKey(e.target.value)}
                className="flex-1 min-h-[46px] px-3.5 rounded-xl border-2 border-slate-500 bg-white text-sm font-bold text-slate-900"
              >
                {students.length === 0 ? (
                  <option value="">Belum ada data siswa</option>
                ) : (
                  students.map((s) => (
                    <option key={s.student_key} value={s.student_key}>
                      {s.display_name} ({s.school_track} Kelas {s.grade}, {s.total_stars} ★)
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Koreksi Kelas & Hapus Profil Siswa Terpilih */}
            {selectedStudentObj && (
              <div className="pt-3 border-t border-slate-200 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
                <form
                  onSubmit={handleSaveStudentClass}
                  className="flex flex-wrap items-end gap-2.5"
                >
                  <div className="space-y-1">
                    <label
                      htmlFor="edit-student-track"
                      className="block text-xs font-extrabold text-slate-800"
                    >
                      Perbaiki Jalur Siswa
                    </label>
                    <select
                      id="edit-student-track"
                      value={editTrack}
                      onChange={(e) => setEditTrack(e.target.value as SchoolTrack)}
                      className="min-h-[44px] px-3 rounded-xl border-2 border-slate-400 bg-white text-xs sm:text-sm font-bold text-slate-900"
                    >
                      <option value="SD">SD Negeri</option>
                      <option value="MI">Madrasah (MI)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="edit-student-grade"
                      className="block text-xs font-extrabold text-slate-800"
                    >
                      Perbaiki Kelas
                    </label>
                    <select
                      id="edit-student-grade"
                      value={String(editGrade)}
                      onChange={(e) => setEditGrade(Number(e.target.value) as GradeLevel)}
                      className="min-h-[44px] px-3 rounded-xl border-2 border-slate-400 bg-white text-xs sm:text-sm font-bold text-slate-900"
                    >
                      {[1, 2, 3, 4, 5, 6].map((g) => (
                        <option key={g} value={String(g)}>
                          Kelas {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      savingStudentClass ||
                      (editTrack === selectedStudentObj.school_track &&
                        editGrade === selectedStudentObj.grade)
                    }
                    className="btn-touch inline-flex items-center gap-1.5 px-4 bg-sky-700 hover:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-700 disabled:cursor-not-allowed text-white text-xs sm:text-sm"
                  >
                    <UserCog className="w-4 h-4" aria-hidden="true" />
                    {savingStudentClass ? "Menyimpan..." : "Simpan Kelas Siswa"}
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-2">
                  {confirmDeleteStudent ? (
                    <>
                      <button
                        type="button"
                        disabled={deletingStudent}
                        onClick={() => void handleDeleteSelectedStudent()}
                        className="btn-touch inline-flex items-center gap-1.5 px-4 bg-rose-700 hover:bg-rose-800 text-white text-xs sm:text-sm"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                        {deletingStudent ? "Menghapus..." : "Ya, Hapus Siswa Ini"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteStudent(false)}
                        className="btn-touch px-3.5 bg-white border-2 border-slate-400 text-slate-900 text-xs sm:text-sm"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteStudent(true)}
                      className="btn-touch inline-flex items-center gap-1.5 px-4 bg-white hover:bg-rose-50 border-2 border-rose-400 text-rose-900 text-xs sm:text-sm"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      Hapus Siswa &amp; Rapornya
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          {loadingReport ? (
            <div className="card-soft p-8 text-center text-sm font-bold text-sky-900">
              Memuat Rapor Digital siswa...
            </div>
          ) : selectedReport ? (
            <DigitalReportView
              report={selectedReport}
              onDeleteAttempt={(attemptId, studentKey) =>
                void handleDeleteAttempt(attemptId, studentKey)
              }
              deletingAttemptId={deletingAttemptId}
            />
          ) : (
            <div className="card-soft p-8 text-center text-sm font-semibold text-slate-700">
              Belum ada siswa terpilih atau belum ada riwayat pengerjaan.
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BANK ILUSTRASI SVG */}
      {activeTab === "svg" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Formulir Tambah / Edit SVG */}
          <section className="lg:col-span-5 card-soft p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-sky-800" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Tambah / Edit Ilustrasi SVG
              </h2>
            </div>

            <form onSubmit={handleSaveSvg} className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="svg-slug" className="block text-xs font-extrabold text-slate-800">
                  Slug Unik (illustration_id)
                </label>
                <input
                  id="svg-slug"
                  type="text"
                  required
                  value={svgSlug}
                  onChange={(e) => setSvgSlug(e.target.value)}
                  placeholder="misal: tata-cara-wudhu-2"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-slate-400 bg-white text-sm font-bold text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="svg-title" className="block text-xs font-extrabold text-slate-800">
                  Judul Ilustrasi
                </label>
                <input
                  id="svg-title"
                  type="text"
                  required
                  value={svgTitle}
                  onChange={(e) => setSvgTitle(e.target.value)}
                  placeholder="misal: Diagram Segitiga Sama Kaki"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-slate-400 bg-white text-sm font-semibold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label htmlFor="svg-subject" className="block text-xs font-extrabold text-slate-800">
                    Mata Pelajaran
                  </label>
                  <select
                    id="svg-subject"
                    value={svgSubject}
                    onChange={(e) => setSvgSubject(e.target.value)}
                    className="w-full min-h-[44px] px-2.5 rounded-xl border-2 border-slate-400 bg-white text-xs sm:text-sm font-bold text-slate-900"
                  >
                    {ALL_SUBJECT_NAMES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="svg-grade" className="block text-xs font-extrabold text-slate-800">
                    Kelas (Opsional)
                  </label>
                  <select
                    id="svg-grade"
                    value={svgGrade}
                    onChange={(e) => setSvgGrade(e.target.value)}
                    className="w-full min-h-[44px] px-2.5 rounded-xl border-2 border-slate-400 bg-white text-xs sm:text-sm font-bold text-slate-900"
                  >
                    <option value="">Semua Kelas</option>
                    {[1, 2, 3, 4, 5, 6].map((g) => (
                      <option key={g} value={String(g)}>
                        Kelas {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="svg-tags" className="block text-xs font-extrabold text-slate-800">
                  Tag (pisahkan koma)
                </label>
                <input
                  id="svg-tags"
                  type="text"
                  value={svgTags}
                  onChange={(e) => setSvgTags(e.target.value)}
                  placeholder="bangun-datar, segitiga, geometri"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-slate-400 bg-white text-sm font-semibold text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="svg-code" className="block text-xs font-extrabold text-slate-800">
                  Kode SVG (otomatis disanitasi &lt;script&gt; &amp; on*)
                </label>
                <textarea
                  id="svg-code"
                  required
                  rows={5}
                  value={svgCode}
                  onChange={(e) => setSvgCode(e.target.value)}
                  placeholder='<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">...</svg>'
                  className="w-full p-3 rounded-xl border-2 border-slate-400 bg-white text-xs font-mono text-slate-900"
                />
              </div>

              {liveSanitizedPreview && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-300 space-y-1.5">
                  <div className="text-[11px] font-extrabold uppercase text-slate-700">
                    Pratinjau Aman (Tersanitasi)
                  </div>
                  <div
                    className="max-w-[260px] mx-auto"
                    dangerouslySetInnerHTML={{ __html: liveSanitizedPreview }}
                  />
                </div>
              )}

              {svgStatusMsg && (
                <div
                  role="status"
                  className={`p-3 rounded-xl text-xs font-bold border ${
                    svgStatusMsg.type === "ok"
                      ? "bg-mintsoft border-emerald-400 text-emerald-950"
                      : "bg-rose-50 border-rose-300 text-rose-900"
                  }`}
                >
                  {svgStatusMsg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={savingSvg}
                className="btn-touch w-full bg-sky-700 hover:bg-sky-800 text-white text-sm"
              >
                {savingSvg ? "Menyimpan..." : "Simpan ke Bank Ilustrasi SVG"}
              </button>
            </form>
          </section>

          {/* Katalog Pratinjau SVG */}
          <section className="lg:col-span-7 card-soft p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Katalog SVG ({filteredSvgs.length})
                </h2>
                <p className="text-xs text-slate-700 font-semibold">
                  Salin <code>slug</code> lalu pasang di JSON soal sebagai{" "}
                  <code>&quot;illustration_id&quot;: &quot;slug&quot;</code>.
                </p>
              </div>
              <input
                type="text"
                value={svgSearch}
                onChange={(e) => setSvgSearch(e.target.value)}
                placeholder="Cari slug / mapel / tag..."
                aria-label="Cari ilustrasi SVG"
                className="min-h-[44px] px-3.5 rounded-xl border-2 border-slate-400 bg-white text-sm font-semibold text-slate-900 sm:w-56"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredSvgs.map((item) => (
                <article
                  key={item.slug}
                  className="p-3.5 rounded-2xl bg-slate-50 border-2 border-slate-300 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div
                      className="rounded-xl bg-white border border-slate-200 p-2 overflow-hidden"
                      dangerouslySetInnerHTML={{ __html: item.svg_code }}
                    />
                    <div>
                      <div className="font-bold text-sm text-slate-900 leading-snug">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-700 font-semibold mt-0.5">
                        {item.subject}
                        {item.grade ? ` · Kelas ${item.grade}` : ""}
                      </div>
                      <code className="inline-block mt-1 text-[11px] font-bold bg-skysoft text-sky-900 px-2 py-0.5 rounded border border-sky-200">
                        {item.slug}
                      </code>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleCopySlug(item.slug)}
                      className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                    >
                      {copiedSlug === item.slug ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                          Tersalin!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          Salin Slug
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditSvg(item)}
                      className="min-h-[40px] px-3 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-400 text-slate-900 text-xs font-bold"
                    >
                      Edit
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
