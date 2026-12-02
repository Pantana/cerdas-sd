"use client";

import React from "react";
import {
  Activity,
  BookMarked,
  BookOpen,
  Building2,
  Calculator,
  Drama,
  FlaskConical,
  Globe,
  HeartHandshake,
  Info,
  Languages,
  Landmark,
  Music,
  Palette,
  Play,
  School,
  ScrollText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  getSubjectsForSelection,
  getTrackDisplayLabel,
  isIntroGradeForSubject,
  type SubjectCatalogItem,
} from "@/lib/curriculum-catalog";
import { getAvailableObjectives } from "@/lib/curriculum-cache";
import type { GradeLevel, SchoolTrack, SubjectName } from "@/types/agents";

interface SetupScreenProps {
  schoolTrack: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  topicHint: string;
  questionCount: number;
  selectionNotice?: string | null;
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

type IconComp = React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

const SUBJECT_ICONS: Record<SubjectName, IconComp> = {
  Matematika: Calculator,
  "Bahasa Indonesia": BookOpen,
  IPAS: FlaskConical,
  "Pendidikan Pancasila": ShieldCheck,
  "Bahasa Inggris": Globe,
  PJOK: Activity,
  "Seni Rupa": Palette,
  "Seni Musik": Music,
  "Seni Tari": Sparkles,
  "Seni Teater": Drama,
  "Pendidikan Agama Islam": BookMarked,
  "Pendidikan Agama Kristen": HeartHandshake,
  "Pendidikan Agama Katolik": HeartHandshake,
  "Pendidikan Agama Hindu": HeartHandshake,
  "Pendidikan Agama Buddha": HeartHandshake,
  "Pendidikan Agama Khonghucu": HeartHandshake,
  "Al-Qur'an Hadis": BookMarked,
  "Akidah Akhlak": HeartHandshake,
  Fikih: ScrollText,
  SKI: Landmark,
  "Bahasa Arab": Languages,
};

export default function SetupScreen({
  schoolTrack,
  grade,
  subject,
  topicHint,
  questionCount,
  selectionNotice,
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
    const Icon = SUBJECT_ICONS[item.name] ?? BookOpen;
    const selected = subject === item.name;
    const isIntro = isIntroGradeForSubject(item.name, grade);

    if (compact) {
      return (
        <button
          key={item.id}
          type="button"
          aria-pressed={selected}
          onClick={() => onChangeSubject(item.name)}
          className={`min-h-[48px] flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-left transition-colors active:translate-y-0.5 ${
            selected
              ? "bg-slate-900 border-slate-900 text-white"
              : "bg-white border-slate-500 text-slate-900 hover:border-sky-700 hover:bg-skysoft/60"
          }`}
        >
          <span
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              selected
                ? "bg-amber-400 text-slate-950"
                : "bg-skysoft text-sky-800 border border-sky-200"
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden={true} />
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
        className={`min-h-[58px] flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-colors active:translate-y-0.5 ${
          selected
            ? "bg-slate-900 border-slate-900 text-white"
            : "bg-white border-slate-500 text-slate-900 hover:border-sky-700 hover:bg-skysoft/60"
        }`}
      >
        <span
          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
            selected
              ? "bg-amber-400 text-slate-950"
              : "bg-skysoft text-sky-800 border border-sky-200"
          }`}
        >
          <Icon className="w-5 h-5" aria-hidden={true} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-bold text-sm sm:text-base truncate">{item.name}</span>
            {isIntro && (
              <span
                className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ${
                  selected
                    ? "bg-amber-300 text-slate-950"
                    : "bg-sunny text-amber-950 border border-amber-400"
                }`}
              >
                Pengenalan
              </span>
            )}
          </div>
          <div
            className={`text-xs truncate ${selected ? "text-slate-200" : "text-slate-700"}`}
          >
            {item.sampleTopics}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="rounded-2xl bg-skysoft border-2 border-sky-200 p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              Latihan Ulangan SD &amp; MI Kelas 1 sampai 6
            </h1>
            <p className="text-sm sm:text-base text-slate-800 max-w-2xl">
              Mendukung Kurikulum Merdeka SD Negeri (termasuk PJOK, 4 cabang Kesenian, dan 6 agama
              resmi) serta Madrasah Ibtidaiyah (Al-Qur&apos;an Hadis, Akidah Akhlak, Fikih, SKI,
              Bahasa Arab) secara terpisah dan terarah.
            </p>
          </div>
          <div className="hidden sm:flex flex-col items-center justify-center rounded-xl bg-white px-5 py-3 border-2 border-sky-200 text-center shrink-0">
            <span className="text-xs font-extrabold uppercase tracking-wide text-emerald-800">
              {schoolTrack === "MI" ? "Jalur MI" : "Jalur SD"}
            </span>
            <span className="text-2xl font-display font-bold text-sky-800 leading-tight">
              Kelas {grade}
            </span>
            <span className="text-xs font-bold text-slate-700">
              {grade <= 2
                ? "Fase A: Visual"
                : grade <= 4
                  ? "Fase B: Konsep"
                  : "Fase C: Analitis"}
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-5 card-soft p-5 space-y-5">
          {/* Pilihan Jalur SD vs MI */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                1. Pilih Jalur &amp; Kelas
              </h2>
              <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-300">
                {schoolTrack} Kelas 1–6
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Pilih jalur sekolah">
              <button
                type="button"
                aria-pressed={schoolTrack === "SD"}
                onClick={() => onChangeSchoolTrack("SD")}
                className={`btn-touch flex items-center justify-center gap-2 px-3 py-2.5 border-2 text-sm ${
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
                onClick={() => onChangeSchoolTrack("MI")}
                className={`btn-touch flex items-center justify-center gap-2 px-3 py-2.5 border-2 text-sm ${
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
              return (
                <button
                  key={g.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChangeGrade(g.value)}
                  className={`btn-touch flex flex-col items-center justify-center p-3 border-2 text-center ${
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
