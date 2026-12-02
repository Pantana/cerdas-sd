"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CalendarDays,
  CloudUpload,
  Flame,
  Printer,
  Star,
  Trash2,
  TrendingUp,
} from "lucide-react";
import BidiText from "@/components/BidiText";
import StudentAvatar from "@/components/StudentAvatar";
import { getTrackDisplayLabel } from "@/lib/curriculum-catalog";
import { syncAllLocalDataToSupabase } from "@/lib/student-store";
import type { GradeLevel, SubjectName } from "@/types/agents";
import type {
  DigitalReportSummary,
  SubjectReportStat,
  WeakTopicSummary,
  WrongQuestionSnapshot,
} from "@/types/student";

interface DigitalReportViewProps {
  report: DigitalReportSummary;
  onClose?: () => void;
  closeLabel?: string;
  onDeleteAttempt?: (attemptId: string, studentKey: string) => void;
  deletingAttemptId?: string | null;
}

/**
 * Rapor Digital Siswa (dipakai baik oleh Siswa/Orang Tua maupun Guru di Dashboard Guru).
 * Mendukung pemisahan nilai per kelas agar riwayat salah pilih kelas tidak merusak rata-rata,
 * serta Cetak / Simpan PDF via CSS @media print bawaan browser.
 */
export default function DigitalReportView({
  report,
  onClose,
  closeLabel = "Kembali",
  onDeleteAttempt,
  deletingAttemptId = null,
}: DigitalReportViewProps) {
  const { student, badges } = report;
  const trackLabel = getTrackDisplayLabel(student.school_track);

  const availableGrades = useMemo(() => {
    const set = new Set<GradeLevel>();
    for (const a of report.attempts) {
      set.add(a.grade);
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [report.attempts]);

  const otherGrades = useMemo(
    () => availableGrades.filter((g) => g !== student.grade),
    [availableGrades, student.grade]
  );

  const otherGradeAttemptCount = useMemo(
    () => report.attempts.filter((a) => a.grade !== student.grade).length,
    [report.attempts, student.grade]
  );

  const hasMixedGrades = otherGrades.length > 0;
  const [gradeScope, setGradeScope] = useState<GradeLevel | "ALL">(
    hasMixedGrades ? student.grade : "ALL"
  );
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [cloudSyncNotice, setCloudSyncNotice] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const handleSyncToCloud = async () => {
    setSyncingCloud(true);
    setCloudSyncNotice(null);
    try {
      const res = await syncAllLocalDataToSupabase();
      if (!res.supabaseConfigured) {
        setCloudSyncNotice({
          type: "err",
          text: "Server belum mendeteksi konfigurasi Supabase. Cek variabel SUPABASE_URL di Vercel.",
        });
      } else if (res.syncedToSupabase) {
        setCloudSyncNotice({
          type: "ok",
          text: `Data progres (${res.syncedStudents} profil, ${res.syncedAttempts} nilai) sudah aman tersimpan di Supabase.`,
        });
      } else {
        setCloudSyncNotice({
          type: "err",
          text: `Gagal menyimpan ke Supabase: ${res.errors.join(" | ") || "Periksa koneksi/izin tabel."}`,
        });
      }
    } finally {
      setSyncingCloud(false);
    }
  };

  useEffect(() => {
    setGradeScope(otherGrades.length > 0 ? student.grade : "ALL");
    setPendingDeleteId(null);
  }, [student.student_key, student.grade, otherGrades.length]);

  const scoped = useMemo(() => {
    const filtered =
      gradeScope === "ALL"
        ? report.attempts
        : report.attempts.filter((a) => a.grade === gradeScope);

    const totalAttempts = filtered.length;
    const overallAverage =
      totalAttempts > 0
        ? Math.round(filtered.reduce((sum, a) => sum + a.score, 0) / totalAttempts)
        : 0;
    const scopedStars = filtered.reduce((sum, a) => sum + a.stars_earned, 0);

    const subjectMap = new Map<
      SubjectName,
      { attempts: number; scoreSum: number; bestScore: number; starsEarned: number }
    >();
    for (const a of filtered) {
      const cur = subjectMap.get(a.subject) ?? {
        attempts: 0,
        scoreSum: 0,
        bestScore: 0,
        starsEarned: 0,
      };
      cur.attempts += 1;
      cur.scoreSum += a.score;
      cur.bestScore = Math.max(cur.bestScore, a.score);
      cur.starsEarned += a.stars_earned;
      subjectMap.set(a.subject, cur);
    }

    const subjectStats: SubjectReportStat[] = Array.from(subjectMap.entries())
      .map(([subject, stat]) => ({
        subject,
        attempts: stat.attempts,
        averageScore: Math.round(stat.scoreSum / stat.attempts),
        bestScore: stat.bestScore,
        starsEarned: stat.starsEarned,
      }))
      .sort((a, b) => b.averageScore - a.averageScore);

    const weakMap = new Map<string, WeakTopicSummary>();
    const recentWrongQuestions: WrongQuestionSnapshot[] = [];

    for (const a of filtered) {
      for (const topic of a.weak_topics) {
        const k = `${a.subject}::${topic.toLowerCase()}`;
        const existing = weakMap.get(k) ?? { topic, subject: a.subject, missCount: 0 };
        existing.missCount += 1;
        weakMap.set(k, existing);
      }
      for (const wq of a.wrong_questions) {
        if (recentWrongQuestions.length < 10) {
          recentWrongQuestions.push({
            ...wq,
            subject: wq.subject || a.subject,
          });
        }
      }
    }

    const frequentWeakTopics = Array.from(weakMap.values())
      .sort((a, b) => b.missCount - a.missCount)
      .slice(0, 8);

    return {
      attempts: filtered,
      totalAttempts,
      overallAverage,
      scopedStars,
      subjectStats,
      frequentWeakTopics,
      recentWrongQuestions,
    };
  }, [report.attempts, gradeScope]);

  const { attempts, subjectStats, frequentWeakTopics, recentWrongQuestions } = scoped;
  const displayedStars =
    gradeScope === "ALL" ? student.total_stars : scoped.scopedStars;
  const printedDate = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-5 print-report-root">
      {/* Toolbar Aksi (tersembunyi saat cetak) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Rapor Digital Siswa
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 font-semibold">
            Ringkasan capaian belajar, bintang, lencana, dan topik yang perlu dilatih.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={syncingCloud}
            onClick={() => void handleSyncToCloud()}
            className="btn-touch inline-flex items-center gap-2 px-4 bg-sky-700 hover:bg-sky-800 text-white text-sm"
          >
            <CloudUpload className="w-4 h-4" aria-hidden="true" />
            {syncingCloud ? "Menyimpan ke Cloud..." : "Simpan ke Cloud"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-touch inline-flex items-center gap-2 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            Cetak / Simpan PDF
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="btn-touch inline-flex items-center gap-2 px-4 bg-white border-2 border-slate-400 text-slate-900 hover:bg-slate-100 text-sm"
            >
              {closeLabel}
            </button>
          )}
        </div>
      </div>

      {cloudSyncNotice && (
        <div
          role="status"
          className={`no-print p-3.5 rounded-xl border-2 text-xs sm:text-sm font-bold ${
            cloudSyncNotice.type === "ok"
              ? "bg-mintsoft border-emerald-500 text-emerald-950"
              : "bg-rose-50 border-rose-400 text-rose-950"
          }`}
        >
          {cloudSyncNotice.text}
        </div>
      )}

      {/* Filter Kelas bila ada riwayat dari kelas berbeda (misal anak salah pilih kelas) */}
      {hasMixedGrades && (
        <section
          role="status"
          className="no-print card-soft p-4 bg-sunny/80 border-amber-400 space-y-3"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm font-bold text-slate-900">
            <AlertTriangle className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Ditemukan <strong>{otherGradeAttemptCount} riwayat latihan</strong> di kelas lain (
              {otherGrades.map((g) => `Kelas ${g}`).join(", ")}). Agar rata-rata rapor tidak
              tercampur, tampilan default difokuskan ke <strong>Kelas {student.grade}</strong>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={gradeScope === student.grade}
              onClick={() => setGradeScope(student.grade)}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs font-extrabold border-2 ${
                gradeScope === student.grade
                  ? "bg-slate-900 border-slate-900 text-white"
                  : "bg-white border-amber-600 text-slate-900 hover:bg-amber-50"
              }`}
            >
              Kelas {student.grade} (Aktif)
            </button>
            {otherGrades.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={gradeScope === g}
                onClick={() => setGradeScope(g)}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs font-extrabold border-2 ${
                  gradeScope === g
                    ? "bg-slate-900 border-slate-900 text-white"
                    : "bg-white border-amber-600 text-slate-900 hover:bg-amber-50"
                }`}
              >
                Hanya Kelas {g}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={gradeScope === "ALL"}
              onClick={() => setGradeScope("ALL")}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs font-extrabold border-2 ${
                gradeScope === "ALL"
                  ? "bg-slate-900 border-slate-900 text-white"
                  : "bg-white border-slate-400 text-slate-900 hover:bg-slate-100"
              }`}
            >
              Semua Kelas ({report.attempts.length})
            </button>
          </div>
        </section>
      )}

      {/* Kop Rapor Digital (tampil rapi di layar maupun cetak) */}
      <section className="card-soft p-5 sm:p-6 bg-skysoft/70 border-sky-300 print:border-slate-800 print:bg-white print:shadow-none space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-sky-200 print:border-slate-400 pb-3">
          <div className="flex items-start gap-3">
            <StudentAvatar avatarId={student.avatar_id} size="md" className="mt-0.5" />
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-sky-900">
                Rapor Digital CerdasSD &amp; MI
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
                {student.display_name}
              </h2>
              <p className="text-sm font-semibold text-slate-800 mt-0.5">
                {trackLabel} · Kelas {gradeScope === "ALL" ? student.grade : gradeScope} · Kode Siswa:{" "}
                <code className="text-xs font-bold bg-white px-2 py-0.5 rounded border border-slate-300">
                  {student.student_key}
                </code>
              </p>
            </div>
          </div>
          <div className="text-xs font-bold text-slate-700 sm:text-right">
            <div>Tanggal Cetak: {printedDate}</div>
            <div>Total Latihan: {scoped.totalAttempts} Sesi</div>
          </div>
        </div>

        {/* Kartu Ringkas Gamifikasi & Skor */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-white border-2 border-amber-300 p-3.5 text-center">
            <div className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-900">
              <Star className="w-4 h-4 fill-amber-400 text-amber-600" aria-hidden="true" />
              {gradeScope === "ALL" ? "Total Bintang" : `Bintang Kelas ${gradeScope}`}
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 mt-1">
              {displayedStars}
            </div>
          </div>

          <div className="rounded-xl bg-white border-2 border-emerald-300 p-3.5 text-center">
            <div className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-900">
              <TrendingUp className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              Rata-Rata Skor
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 mt-1">
              {scoped.overallAverage}
            </div>
          </div>

          <div className="rounded-xl bg-white border-2 border-orange-300 p-3.5 text-center">
            <div className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-900">
              <Flame className="w-4 h-4 text-orange-600" aria-hidden="true" />
              Streak Harian
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 mt-1">
              {student.current_streak} Hari
            </div>
          </div>

          <div className="rounded-xl bg-white border-2 border-sky-300 p-3.5 text-center">
            <div className="inline-flex items-center gap-1 text-xs font-extrabold text-sky-900">
              <Award className="w-4 h-4 text-sky-700" aria-hidden="true" />
              Lencana
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 mt-1">
              {badges.length}
            </div>
          </div>
        </div>
      </section>

      {/* Koleksi Lencana */}
      <section className="card-soft p-5 print:shadow-none print-avoid-break space-y-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-700" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-slate-900">
            Lencana Pencapaian ({badges.length})
          </h3>
        </div>
        {badges.length === 0 ? (
          <p className="text-sm text-slate-700">
            Belum ada lencana. Selesaikan minimal 1 sesi latihan untuk membuka lencana pertamamu!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {badges.map((badge) => (
              <div
                key={badge.badge_code}
                className="p-3 rounded-xl bg-sunny/60 border border-amber-400 space-y-0.5 print:bg-white"
              >
                <div className="font-bold text-sm text-slate-900">{badge.badge_title}</div>
                <p className="text-xs text-slate-800">{badge.badge_description}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Nilai Rata-Rata per Mata Pelajaran */}
      <section className="card-soft p-5 print:shadow-none print-avoid-break space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-sky-800" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-slate-900">
            Nilai Rata-Rata per Mata Pelajaran
          </h3>
        </div>
        {subjectStats.length === 0 ? (
          <p className="text-sm text-slate-700">
            Belum ada riwayat nilai untuk siswa ini.
          </p>
        ) : (
          <div className="space-y-3">
            {subjectStats.map((stat) => (
              <div
                key={stat.subject}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-300 space-y-1.5 print:bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-slate-900">{stat.subject}</span>
                  <span className="font-extrabold text-sky-900">
                    Rata-rata {stat.averageScore} · Tertinggi {stat.bestScore} ({stat.attempts}{" "}
                    sesi · {stat.starsEarned} bintang)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      stat.averageScore >= 85
                        ? "bg-emerald-700"
                        : stat.averageScore >= 60
                          ? "bg-amber-600"
                          : "bg-rose-700"
                    }`}
                    style={{ width: `${Math.max(stat.averageScore, 8)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Materi & Soal yang Sering Salah */}
      <section className="card-soft p-5 print:shadow-none print-avoid-break space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-800" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-slate-900">
            Materi &amp; Soal yang Perlu Dilatih Lagi
          </h3>
        </div>

        {frequentWeakTopics.length === 0 && recentWrongQuestions.length === 0 ? (
          <p className="text-sm font-semibold text-emerald-900">
            Luar biasa! Belum ada materi yang sering keliru. Pertahankan semangat belajarmu!
          </p>
        ) : (
          <div className="space-y-4">
            {frequentWeakTopics.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {frequentWeakTopics.map((item) => (
                  <span
                    key={`${item.subject}-${item.topic}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-950"
                  >
                    <span>
                      {item.subject}: {item.topic}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-rose-800 text-white text-[11px]">
                      {item.missCount}x
                    </span>
                  </span>
                ))}
              </div>
            )}

            {recentWrongQuestions.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
                  Contoh Soal yang Pernah Keliru (Terbaru)
                </div>
                <div className="space-y-2">
                  {recentWrongQuestions.slice(0, 5).map((wq, idx) => (
                    <div
                      key={`${wq.subject}-${idx}`}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm space-y-1 print:bg-white"
                    >
                      <div className="font-bold text-slate-900">
                        [{wq.subject}] <BidiText text={wq.prompt} />
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                        <span className="text-rose-800 font-semibold">
                          Jawaban siswa: <BidiText text={wq.studentAnswer} />
                        </span>
                        <span className="text-emerald-900 font-bold">
                          Kunci benar: <BidiText text={wq.correctAnswer} />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Riwayat Pengerjaan */}
      <section className="card-soft p-5 print:shadow-none space-y-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-sky-800" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-slate-900">
            Riwayat Pengerjaan ({attempts.length})
          </h3>
        </div>

        {attempts.length === 0 ? (
          <p className="text-sm text-slate-700">Belum ada riwayat pengerjaan.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-300 text-slate-800">
                  <th className="py-2 pr-3 font-extrabold">Tanggal</th>
                  <th className="py-2 pr-3 font-extrabold">Mapel</th>
                  <th className="py-2 pr-3 font-extrabold">Kelas</th>
                  <th className="py-2 pr-3 font-extrabold">Skor</th>
                  <th className="py-2 pr-3 font-extrabold">Bintang</th>
                  {onDeleteAttempt && (
                    <th className="no-print py-2 font-extrabold">Aksi</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {attempts.slice(0, 20).map((a) => (
                  <tr key={a.id} className="border-b border-slate-200">
                    <td className="py-2 pr-3 whitespace-nowrap text-slate-700">
                      {new Date(a.created_at).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-2 pr-3 font-bold text-slate-900">{a.subject}</td>
                    <td className="py-2 pr-3 whitespace-nowrap text-slate-800">
                      {a.school_track} {a.grade}
                    </td>
                    <td className="py-2 pr-3 font-extrabold text-sky-900">
                      {a.score} ({a.correct_count}/{a.total_questions})
                    </td>
                    <td className="py-2 pr-3 font-bold text-amber-800">
                      {"★".repeat(a.stars_earned)}
                    </td>
                    {onDeleteAttempt && (
                      <td className="no-print py-2 whitespace-nowrap">
                        {pendingDeleteId === a.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deletingAttemptId === a.id}
                              onClick={() => {
                                onDeleteAttempt(a.id, a.student_key);
                                setPendingDeleteId(null);
                              }}
                              className="min-h-[44px] px-3 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-extrabold"
                            >
                              {deletingAttemptId === a.id ? "Menghapus..." : "Ya, Hapus"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(null)}
                              className="min-h-[44px] px-3 rounded-lg bg-slate-100 border border-slate-400 text-slate-900 text-xs font-bold"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(a.id)}
                            aria-label={`Hapus riwayat ${a.subject} kelas ${a.grade}`}
                            className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-lg text-xs font-bold text-rose-800 hover:bg-rose-50 border border-rose-300"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Hapus
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
