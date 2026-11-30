"use client";

import React from "react";
import {
  BookOpen,
  Calculator,
  FlaskConical,
  Globe,
  Play,
  ShieldCheck,
} from "lucide-react";
import type { GradeLevel, SubjectName } from "@/types/agents";

interface SetupScreenProps {
  grade: GradeLevel;
  subject: SubjectName;
  topicHint: string;
  questionCount: number;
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

const SUBJECTS: {
  name: SubjectName;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  sampleTopics: string;
}[] = [
  {
    name: "Matematika",
    icon: Calculator,
    sampleTopics: "Pecahan, bangun datar, perkalian, pengukuran",
  },
  {
    name: "Bahasa Indonesia",
    icon: BookOpen,
    sampleTopics: "Ide pokok, kalimat efektif, tanda baca, cerita",
  },
  {
    name: "IPAS",
    icon: FlaskConical,
    sampleTopics: "Bagian tumbuhan, wujud zat, siklus air, energi",
  },
  {
    name: "Pendidikan Pancasila",
    icon: ShieldCheck,
    sampleTopics: "Sila Pancasila, hak & kewajiban, gotong royong",
  },
  {
    name: "Bahasa Inggris",
    icon: Globe,
    sampleTopics: "Numbers, daily activities, family, food & animals",
  },
];

export default function SetupScreen({
  grade,
  subject,
  topicHint,
  questionCount,
  onChangeGrade,
  onChangeSubject,
  onChangeTopicHint,
  onChangeQuestionCount,
  onStart,
}: SetupScreenProps) {
  const activeSubjectInfo = SUBJECTS.find((s) => s.name === subject);

  return (
    <div className="space-y-6">
      {/* Banner Pembuka Buku Kerja (Solid, tanpa eyebrow pill dan tanpa gradien dekoratif) */}
      <section className="rounded-2xl bg-skysoft border-2 border-sky-200 p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              Latihan Ulangan SD Kelas 1 sampai 6
            </h1>
            <p className="text-sm sm:text-base text-slate-800 max-w-2xl">
              Sesuai Kurikulum Merdeka. Materi tampil lebih dulu agar bisa langsung dibaca
              sementara soal bervariasi disiapkan di latar belakang, lengkap dengan rapor
              evaluasi untuk anak dan orang tua.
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

      {/* Grid Responsif: 1 kolom di HP Android potret, 2 kolom asimetris di Laptop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Langkah 1: Pilih Kelas & Jumlah Soal */}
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

        {/* Langkah 2: Pilih Mata Pelajaran & Topik */}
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
              Topik Khusus (Opsional, kosongkan agar lebih cepat)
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
    </div>
  );
}
