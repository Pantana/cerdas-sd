"use client";

import React from "react";
import {
  BookOpen,
  Calculator,
  Check,
  FlaskConical,
  Globe,
  Play,
  ShieldCheck,
} from "lucide-react";
import { getAvailableObjectives } from "@/lib/curriculum-cache";
import type { GradeLevel, SubjectName } from "@/types/agents";

interface SetupScreenProps {
  grade: GradeLevel;
  subject: SubjectName;
  topicHint: string;
  selectedTpCodes: string[];
  questionCount: number;
  onChangeGrade: (grade: GradeLevel) => void;
  onChangeSubject: (subject: SubjectName) => void;
  onChangeTopicHint: (topic: string) => void;
  onToggleTpCode: (code: string) => void;
  onClearTpCodes: () => void;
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

const SUBJECTS: {
  name: SubjectName;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  sampleTopics: string;
}[] = [
  {
    name: "Matematika",
    icon: Calculator,
    sampleTopics: "Pecahan, KPK/FPB, keliling & luas, waktu, rata-rata",
  },
  {
    name: "Bahasa Indonesia",
    icon: BookOpen,
    sampleTopics: "Ide pokok, kalimat efektif, majas, fakta vs opini, EYD",
  },
  {
    name: "IPAS",
    icon: FlaskConical,
    sampleTopics: "Fotosintesis, metamorfosis, wujud zat, gaya, tata surya",
  },
  {
    name: "Pendidikan Pancasila",
    icon: ShieldCheck,
    sampleTopics: "Sila Pancasila, hak & kewajiban, norma, musyawarah",
  },
  {
    name: "Bahasa Inggris",
    icon: Globe,
    sampleTopics: "Numbers, daily activities, past tense, directions",
  },
];

export default function SetupScreen({
  grade,
  subject,
  topicHint,
  selectedTpCodes,
  questionCount,
  onChangeGrade,
  onChangeSubject,
  onChangeTopicHint,
  onToggleTpCode,
  onClearTpCodes,
  onChangeQuestionCount,
  onStart,
}: SetupScreenProps) {
  const activeSubjectInfo = SUBJECTS.find((s) => s.name === subject);
  const availableObjectives = getAvailableObjectives(grade, subject);
  const selectedSet = new Set(selectedTpCodes);
  const phaseLabel = grade <= 2 ? "Fase A" : grade <= 4 ? "Fase B" : "Fase C";

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-skysoft border-2 border-sky-200 p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              Latihan Ulangan SD Kelas 1 sampai 6
            </h1>
            <p className="text-sm sm:text-base text-slate-800 max-w-2xl">
              Sesuai Kurikulum Merdeka. Pilih kelas, mata pelajaran, dan Tujuan Pembelajaran (TP)
              spesifik agar materi dan soal lebih terarah, dengan penilaian jawaban yang fleksibel
              (angka maupun kata bilangan seperti &quot;5&quot; dan &quot;lima&quot;).
            </p>
          </div>
          <div className="hidden sm:flex flex-col items-center justify-center rounded-xl bg-white px-5 py-3 border-2 border-sky-200 text-center shrink-0">
            <span className="text-2xl font-display font-bold text-sky-800">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 card-soft p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">
              1. Pilih Kelasmu
            </h2>
            <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
              SD Kelas 1-6
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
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
                      : "bg-white border-slate-300 text-slate-900 hover:border-sky-600 hover:bg-skysoft"
                  }`}
                >
                  <span className="font-display text-lg font-bold leading-none">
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

          <div className="pt-3 border-t border-slate-200 space-y-2.5">
            <p className="text-sm font-bold text-slate-900">Jumlah Soal Latihan</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2">
              {[4, 5, 6, 8, 10].map((count) => {
                const selected = questionCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onChangeQuestionCount(count)}
                    className={`min-h-[44px] rounded-xl border-2 text-sm font-bold transition-colors ${
                      selected
                        ? "bg-emerald-700 border-emerald-800 text-white"
                        : "bg-slate-50 border-slate-300 text-slate-900 hover:bg-mintsoft hover:border-emerald-600"
                    }`}
                  >
                    {count} Soal
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 card-soft p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            2. Pilih Mata Pelajaran
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SUBJECTS.map((item) => {
              const Icon = item.icon;
              const selected = subject === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChangeSubject(item.name)}
                  className={`min-h-[58px] flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-colors ${
                    selected
                      ? "bg-slate-900 border-slate-900 text-white"
                      : "bg-white border-slate-300 text-slate-900 hover:border-sky-600 hover:bg-skysoft/60"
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
                  <div className="min-w-0">
                    <div className="font-bold text-sm sm:text-base truncate">
                      {item.name}
                    </div>
                    <div
                      className={`text-xs truncate ${
                        selected ? "text-slate-200" : "text-slate-700"
                      }`}
                    >
                      {item.sampleTopics}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-1 space-y-1.5">
            <label
              htmlFor="topic-hint"
              className="block text-sm font-bold text-slate-900"
            >
              Catatan Topik Tambahan (Opsional, kosongkan jika sudah memilih TP di bawah)
            </label>
            <input
              id="topic-hint"
              type="text"
              value={topicHint}
              onChange={(e) => onChangeTopicHint(e.target.value)}
              placeholder={`Contoh: ${activeSubjectInfo?.sampleTopics || "Pecahan sederhana"}`}
              className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 bg-white text-sm sm:text-base text-slate-900 placeholder:text-slate-600 focus:border-sky-700"
            />
          </div>
        </section>
      </div>

      <section className="card-soft p-5 space-y-4" aria-labelledby="judul-pilihan-tp">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 id="judul-pilihan-tp" className="font-display text-lg font-bold text-slate-900">
              3. Pilih Tujuan Pembelajaran (TP) Spesifik: {subject} ({phaseLabel})
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
              Pilih 1 atau lebih TP agar soal fokus pada materi tertentu, atau biarkan kosong untuk
              latihan campuran semua TP ({availableObjectives.length} TP tersedia).
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-900 border border-slate-300">
              {selectedTpCodes.length > 0
                ? `${selectedTpCodes.length} TP dipilih`
                : "Semua TP (Campuran)"}
            </span>
            {selectedTpCodes.length > 0 && (
              <button
                type="button"
                onClick={onClearTpCodes}
                className="min-h-[44px] px-3 py-1.5 rounded-xl border-2 border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-900"
              >
                Reset Pilihan
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {availableObjectives.map((tp) => {
            const selected = selectedSet.has(tp.code);
            return (
              <button
                key={tp.code}
                type="button"
                aria-pressed={selected}
                onClick={() => onToggleTpCode(tp.code)}
                className={`min-h-[64px] flex items-start gap-3 p-3.5 rounded-xl border-2 text-left transition-colors ${
                  selected
                    ? "bg-sky-700 border-sky-800 text-white"
                    : "bg-white border-slate-300 text-slate-900 hover:border-sky-600 hover:bg-skysoft/60"
                }`}
              >
                <span
                  className={`mt-0.5 w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 ${
                    selected
                      ? "bg-white border-white text-sky-800"
                      : "bg-slate-50 border-slate-400 text-transparent"
                  }`}
                  aria-hidden="true"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-xs font-extrabold px-2 py-0.5 rounded ${
                        selected
                          ? "bg-sky-900 text-sky-100"
                          : "bg-skysoft text-sky-900 border border-sky-200"
                      }`}
                    >
                      {tp.code}
                    </span>
                    <span className="font-bold text-sm">{tp.subtopic}</span>
                    <span
                      className={`text-xs font-semibold ${
                        selected ? "text-sky-100" : "text-slate-600"
                      }`}
                    >
                      ({tp.cognitiveLevel})
                    </span>
                  </div>
                  <p
                    className={`text-xs sm:text-sm mt-1 leading-snug ${
                      selected ? "text-sky-50" : "text-slate-700"
                    }`}
                  >
                    {tp.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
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
            className="btn-touch sm:w-auto flex items-center justify-center gap-2 bg-sunny hover:bg-amber-200 text-slate-900 border-2 border-amber-400 px-5 py-3 text-sm"
          >
            Buka Contoh Instan
          </button>
        </div>
      </section>
    </div>
  );
}
