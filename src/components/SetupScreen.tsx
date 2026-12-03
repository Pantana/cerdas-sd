"use client";

import React from "react";
import {
  Award,
  Building2,
  FileText,
  Flame,
  Info,
  Lock,
  Play,
  School,
  ShoppingBag,
  Star,
  UserRound,
} from "lucide-react";
import StudentAvatar from "@/components/StudentAvatar";
import {
  EmptyGapIllustration,
  FloatingBannerIllustration,
} from "@/components/UniversalHeroIllustration";
import {
  SUBJECT_CARD_THEMES,
  SubjectIconSvg,
} from "@/components/SubjectVisualAssets";
import {
  getSubjectsForSelection,
  getTrackDisplayLabel,
  isIntroGradeForSubject,
  type SubjectCatalogItem,
} from "@/lib/curriculum-catalog";
import { getAvailableObjectives } from "@/lib/curriculum-cache";
import { getStarBalance } from "@/lib/gamification-catalog";
import type { GradeLevel, SchoolTrack, SubjectName } from "@/types/agents";
import type { StudentProfile } from "@/types/student";

interface SetupScreenProps {
  sceneIndex?: number;
  studentName: string;
  studentNameError?: string | null;
  studentProfile?: StudentProfile | null;
  badgeCount?: number;
  schoolTrack: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  topicHint: string;
  questionCount: number;
  selectionNotice?: string | null;
  classSyncNotice?: string | null;
  isClassLocked?: boolean;
  onUnlockClassRequest?: () => void;
  onChangeStudentName: (name: string) => void;
  onOpenMyReport?: () => void;
  onOpenStarShop?: () => void;
  onChangeSchoolTrack: (track: SchoolTrack) => void;
  onChangeGrade: (grade: GradeLevel) => void;
  onChangeSubject: (subject: SubjectName) => void;
  onChangeTopicHint: (topic: string) => void;
  onChangeQuestionCount: (count: number) => void;
  onStart: (forceDemo?: boolean) => void;
}

const GRADES: { value: GradeLevel; phase: string }[] = [
  { value: 1, phase: "Fase A" },
  { value: 2, phase: "Fase A" },
  { value: 3, phase: "Fase B" },
  { value: 4, phase: "Fase B" },
  { value: 5, phase: "Fase C" },
  { value: 6, phase: "Fase C" },
];

export default function SetupScreen({
  sceneIndex = 0,
  studentName,
  studentNameError,
  studentProfile,
  badgeCount = 0,
  schoolTrack,
  grade,
  subject,
  topicHint,
  questionCount,
  selectionNotice,
  classSyncNotice,
  isClassLocked = false,
  onUnlockClassRequest,
  onChangeStudentName,
  onOpenMyReport,
  onOpenStarShop,
  onChangeSchoolTrack,
  onChangeGrade,
  onChangeSubject,
  onChangeTopicHint,
  onChangeQuestionCount,
  onStart,
}: SetupScreenProps) {
  const availableSubjects = getSubjectsForSelection(schoolTrack, grade);
  const availableObjectives = getAvailableObjectives(grade, subject);
  const phaseLabel = grade <= 2 ? "Fase A" : grade <= 4 ? "Fase B" : "Fase C";
  const trackLabel = getTrackDisplayLabel(schoolTrack);
  const starBalance = getStarBalance(studentProfile);
  const gradeSampleTopics = availableObjectives
    .slice(0, 3)
    .map((tp) => tp.subtopic)
    .join(", ");

  const coreAndPjok = availableSubjects.filter(
    (s) => s.category === "inti" || s.category === "pjok"
  );
  const artBranches = availableSubjects.filter((s) => s.category === "kesenian");
  const sdReligions = availableSubjects.filter((s) => s.category === "agama_sd");
  const miSubjects = availableSubjects.filter((s) => s.category === "khas_mi");

  const renderSubjectButton = (item: SubjectCatalogItem, compact = false) => {
    const selected = subject === item.name;
    const isIntro = isIntroGradeForSubject(item.name, grade);
    const theme = SUBJECT_CARD_THEMES[item.name] ?? SUBJECT_CARD_THEMES.Matematika;

    if (compact) {
      return (
        <button
          key={item.id}
          type="button"
          aria-pressed={selected}
          onClick={() => onChangeSubject(item.name)}
          className={`min-h-[50px] flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-left transition-colors active:translate-y-0.5 ${
            selected
              ? "bg-slate-900 border-slate-900 text-white"
              : `${theme.cardBg} ${theme.cardBorder} ${theme.accentText} ${theme.cardHover}`
          }`}
        >
          <span
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
              selected ? "bg-white border-white" : theme.iconBg
            }`}
          >
            <SubjectIconSvg subject={item.name} className="w-5 h-5" />
          </span>
          <span className="font-bold text-xs sm:text-sm leading-tight truncate">
            {item.shortLabel}
          </span>
        </button>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        aria-pressed={selected}
        onClick={() => onChangeSubject(item.name)}
        className={`min-h-[64px] flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-colors active:translate-y-0.5 ${
          selected
            ? "bg-slate-900 border-slate-900 text-white"
            : `${theme.cardBg} ${theme.cardBorder} ${theme.accentText} ${theme.cardHover}`
        }`}
      >
        <span
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
            selected ? "bg-white border-white" : theme.iconBg
          }`}
        >
          <SubjectIconSvg subject={item.name} className="w-7 h-7" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-bold text-sm sm:text-base truncate">{item.name}</span>
            {isIntro && (
              <span
                className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ${
                  selected
                    ? "bg-amber-300 text-slate-950"
                    : "bg-white text-amber-950 border border-amber-500"
                }`}
              >
                Pengenalan
              </span>
            )}
          </div>
          <div
            className={`text-xs truncate ${selected ? "text-slate-200" : "text-slate-800"}`}
          >
            {item.sampleTopics}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="relative overflow-hidden rounded-2xl theme-hero border-2 p-4 sm:p-5">
        <div className="relative z-10 space-y-2.5 max-w-2xl sm:pr-36 md:pr-44">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
            Latihan Ulangan SD &amp; MI Kelas 1 sampai 6
          </h1>
          <p className="text-sm sm:text-base text-slate-800">
            Mendukung Kurikulum Merdeka SD Negeri (termasuk PJOK, 4 cabang Kesenian, dan 6 agama
            resmi) serta Madrasah Ibtidaiyah (Al-Qur&apos;an Hadis, Akidah Akhlak, Fikih, SKI,
            Bahasa Arab) secara terpisah dan terarah.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span className="inline-flex items-center px-3 py-1 rounded-lg bg-white border border-sky-300 text-xs font-extrabold text-emerald-900">
              {schoolTrack === "MI" ? "Jalur MI" : "Jalur SD"} · Kelas {grade}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-lg bg-white border border-sky-300 text-xs font-bold text-slate-800">
              {grade <= 2
                ? "Fase A: Visual & Konkret"
                : grade <= 4
                  ? "Fase B: Pemahaman Konsep"
                  : "Fase C: Penalaran & Analitis"}
            </span>
          </div>
        </div>

        <FloatingBannerIllustration sceneIndex={sceneIndex} priority />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
        <section className="card-soft p-5 space-y-5">
          {/* Identitas Siswa Tanpa Login Email */}
          <div className="space-y-2 pb-4 border-b border-slate-200">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="student-full-name"
                className="font-display text-lg font-bold text-slate-900 inline-flex items-center gap-2"
              >
                <UserRound className="w-5 h-5 text-sky-800" aria-hidden="true" />
                Nama Lengkap Siswa
              </label>
              <span className="text-[11px] font-extrabold text-rose-900 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                Wajib
              </span>
            </div>
            <input
              id="student-full-name"
              type="text"
              required
              autoComplete="off"
              value={studentName}
              onChange={(e) => onChangeStudentName(e.target.value)}
              placeholder="Contoh: Aisyah Putri Rahma"
              aria-invalid={Boolean(studentNameError)}
              className={`w-full min-h-[48px] px-4 rounded-xl border-2 bg-white text-sm sm:text-base font-bold text-slate-900 placeholder:text-slate-500 focus:border-sky-700 ${
                studentNameError ? "border-rose-600 bg-rose-50/40" : "border-slate-500"
              }`}
            />
            {studentNameError ? (
              <p role="alert" className="text-xs font-bold text-rose-800">
                {studentNameError}
              </p>
            ) : (
              <p className="text-xs text-slate-700">
                Tanpa login email. Gunakan nama lengkap yang sama agar bintang, lencana, dan rapor
                digital otomatis terhubung.
              </p>
            )}

            {studentProfile && (
              <div className="pt-1 space-y-2">
                <div className="rounded-xl bg-sunny/80 border border-amber-400 p-3 space-y-2.5 text-xs font-extrabold text-slate-900">
                  <div className="flex items-center gap-2.5">
                    <StudentAvatar avatarId={studentProfile.avatar_id} size="sm" />
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-700" aria-hidden="true" />
                        Saldo {starBalance} ★ (Total {studentProfile.total_stars})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-orange-700" aria-hidden="true" />
                        Streak {studentProfile.current_streak} Hr
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-sky-800" aria-hidden="true" />
                        {badgeCount} Lencana
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {onOpenStarShop && (
                      <button
                        type="button"
                        onClick={onOpenStarShop}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-extrabold"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        Toko Bintang (Avatar &amp; Tema)
                      </button>
                    )}
                    {onOpenMyReport && (
                      <button
                        type="button"
                        onClick={onOpenMyReport}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-lg bg-white hover:bg-sky-50 border border-sky-700 text-sky-900 text-xs font-extrabold"
                      >
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                        Rapor Digital
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs font-semibold text-sky-950 bg-skysoft border border-sky-200 rounded-lg px-3 py-1.5">
                  Profil terdaftar: <strong>{studentProfile.school_track} Kelas {studentProfile.grade}</strong>.
                  {classSyncNotice ? ` ${classSyncNotice}` : ""}
                </p>
              </div>
            )}
          </div>

          {/* Pilihan Jalur SD vs MI */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                1. Pilih Jalur &amp; Kelas
              </h2>
              <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-300">
                {isClassLocked ? `Dikunci: ${schoolTrack} Kelas ${grade}` : `${schoolTrack} Kelas 1-6`}
              </span>
            </div>

            {isClassLocked && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-mintsoft border-2 border-emerald-500 text-xs text-emerald-950"
              >
                <div className="flex items-start gap-2 font-bold">
                  <Lock className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Link ini mengunci latihan khusus untuk <strong>{trackLabel} Kelas {grade}</strong> agar siswa tidak salah memilih kelas.
                  </span>
                </div>
                {onUnlockClassRequest && (
                  <button
                    type="button"
                    onClick={onUnlockClassRequest}
                    className="min-h-[44px] px-3 py-1.5 rounded-lg bg-white border border-emerald-700 text-emerald-950 font-extrabold hover:bg-emerald-50"
                  >
                    Buka Kunci
                  </button>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Pilih jalur sekolah">
              <button
                type="button"
                aria-pressed={schoolTrack === "SD"}
                disabled={isClassLocked && schoolTrack !== "SD"}
                onClick={() => onChangeSchoolTrack("SD")}
                className={`btn-touch flex items-center justify-center gap-2 px-3 py-2.5 border-2 text-sm disabled:opacity-45 disabled:cursor-not-allowed ${
                  schoolTrack === "SD"
                    ? "bg-sky-700 border-sky-800 text-white shadow-playful-sky"
                    : "bg-white border-slate-500 text-slate-900 hover:border-sky-700 hover:bg-skysoft"
                }`}
              >
                <School className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>SD Negeri</span>
              </button>
              <button
                type="button"
                aria-pressed={schoolTrack === "MI"}
                disabled={isClassLocked && schoolTrack !== "MI"}
                onClick={() => onChangeSchoolTrack("MI")}
                className={`btn-touch flex items-center justify-center gap-2 px-3 py-2.5 border-2 text-sm disabled:opacity-45 disabled:cursor-not-allowed ${
                  schoolTrack === "MI"
                    ? "bg-emerald-700 border-emerald-800 text-white shadow-playful-mint"
                    : "bg-white border-slate-500 text-slate-900 hover:border-emerald-700 hover:bg-mintsoft"
                }`}
              >
                <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Madrasah (MI)</span>
              </button>
            </div>
          </div>

          {/* Grid Kelas 1-6 */}
          <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2.5">
            {GRADES.map((g) => {
              const selected = grade === g.value;
              const lockedOut = isClassLocked && !selected;
              return (
                <button
                  key={g.value}
                  type="button"
                  aria-pressed={selected}
                  disabled={lockedOut}
                  onClick={() => onChangeGrade(g.value)}
                  className={`btn-touch flex flex-col items-center justify-center p-3 border-2 text-center disabled:opacity-40 disabled:cursor-not-allowed ${
                    selected
                      ? "bg-sky-700 border-sky-800 text-white shadow-playful-sky"
                      : "bg-white border-slate-500 text-slate-900 hover:border-sky-700 hover:bg-skysoft"
                  }`}
                >
                  <span className="font-display text-base sm:text-lg font-bold leading-none">
                    Kelas {g.value}
                  </span>
                  <span
                    className={`text-xs mt-1 font-semibold ${
                      selected ? "text-sky-100" : "text-slate-700"
                    }`}
                  >
                    {g.phase}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2.5">
            <p className="text-sm font-bold text-slate-900">Jumlah Soal Latihan</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2.5">
              {[4, 5, 6, 8, 10].map((count) => {
                const selected = questionCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onChangeQuestionCount(count)}
                    className={`min-h-[44px] rounded-xl border-2 text-sm font-bold transition-colors active:translate-y-0.5 ${
                      selected
                        ? "bg-emerald-700 border-emerald-800 text-white"
                        : "bg-slate-50 border-slate-500 text-slate-900 hover:bg-mintsoft hover:border-emerald-700"
                    }`}
                  >
                    {count} Soal
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Ilustrasi PNG transparan mengisi area kosong di bawah kolom kiri pada desktop */}
        <EmptyGapIllustration sceneIndex={sceneIndex} />
        </div>

        <section className="lg:col-span-7 card-soft p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-slate-900">
              2. Pilih Mata Pelajaran ({trackLabel})
            </h2>
            <span className="text-xs font-bold text-sky-800 bg-skysoft px-2.5 py-1 rounded-md border border-sky-200">
              TP Otomatis ({availableObjectives.length} topik {phaseLabel})
            </span>
          </div>

          {selectionNotice && (
            <div
              role="status"
              className="flex items-start gap-2 p-3 rounded-xl bg-sunny border border-amber-400 text-xs sm:text-sm font-semibold text-slate-900"
            >
              <Info className="w-4 h-4 text-amber-900 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{selectionNotice}</span>
            </div>
          )}

          {/* Grup A: Mapel Inti & PJOK */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
              Mapel Inti &amp; PJOK
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {coreAndPjok.map((item) => renderSubjectButton(item, false))}
            </div>
          </div>

          {/* Grup B: Kesenian (4 Cabang Terpisah) */}
          <div className="space-y-2 pt-3 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
                Kesenian (Pilih 1 Cabang)
              </h3>
              <span className="text-xs text-slate-700 font-semibold">
                Materi terpisah per cabang seni
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {artBranches.map((item) => renderSubjectButton(item, true))}
            </div>
          </div>

          {/* Grup C: Pendidikan Agama SD Negeri (6 Agama Resmi) ATAU Mapel Khas MI (5 Mapel) */}
          {schoolTrack === "SD" ? (
            <div className="space-y-2 pt-3 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
                  Pendidikan Agama SD Negeri (Pilih 1 Agama)
                </h3>
                <span className="text-xs text-slate-700 font-semibold">
                  6 agama resmi terisolasi
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {sdReligions.map((item) => renderSubjectButton(item, true))}
              </div>
            </div>
          ) : (
            <div className="space-y-2 pt-3 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-emerald-900">
                  Mapel Khas Madrasah Ibtidaiyah (MI)
                </h3>
                <span className="text-xs text-emerald-900 font-semibold">
                  Sesuai KMA 450/2024
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {miSubjects.map((item) => renderSubjectButton(item, false))}
              </div>
              {grade <= 2 && (
                <p className="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-300 rounded-lg px-3 py-2">
                  Catatan: Mapel <strong>SKI (Sejarah Kebudayaan Islam)</strong> baru mulai
                  diajarkan pada Kelas 3–6 (Fase B &amp; C).
                </p>
              )}
            </div>
          )}

          {/* Catatan Topik Tambahan */}
          <div className="pt-3 border-t border-slate-200 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="topic-hint"
                className="block text-sm font-bold text-slate-900"
              >
                Catatan Topik Tambahan (Opsional)
              </label>
              {topicHint.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeTopicHint("")}
                  className="min-h-[44px] px-3 rounded-lg text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-500 active:translate-y-0.5"
                >
                  Hapus Topik
                </button>
              )}
            </div>
            <p id="topic-hint-help" className="text-xs sm:text-sm text-slate-700">
              Mapel aktif: <strong>{subject}</strong> ({trackLabel} Kelas {grade}). Isi kolom ini
              jika ingin latihan fokus ke topik tertentu.
            </p>
            <input
              id="topic-hint"
              type="text"
              aria-describedby="topic-hint-help"
              value={topicHint}
              onChange={(e) => onChangeTopicHint(e.target.value)}
              placeholder={`Contoh: ${gradeSampleTopics || "Topik semester berjalan"}`}
              className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-500 bg-white text-sm sm:text-base text-slate-900 placeholder:text-slate-600 focus:border-sky-700"
            />
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => onStart(false)}
              className="btn-touch flex-1 flex items-center justify-center gap-2 bg-sky-700 hover:bg-sky-800 text-white px-6 py-3.5 text-base shadow-playful-sky"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              Mulai Belajar &amp; Latihan
            </button>
            <button
              type="button"
              onClick={() => onStart(true)}
              className="btn-touch sm:w-auto flex items-center justify-center gap-2 bg-sunny hover:bg-amber-200 text-slate-900 border-2 border-amber-700 px-5 py-3 text-sm"
            >
              Buka Contoh Instan
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
