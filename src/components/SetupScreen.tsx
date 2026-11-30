"use client";

import React from "react";
import {
  BookOpen,
  Calculator,
  FlaskConical,
  Globe,
  ShieldCheck,
  Sparkles,
  Play,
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

const GRADES: { value: GradeLevel; phase: string; color: string }[] = [
  { value: 1, phase: "Fase A", color: "bg-rose-50 border-rose-200 text-rose-800" },
  { value: 2, phase: "Fase A", color: "bg-orange-50 border-orange-200 text-orange-800" },
  { value: 3, phase: "Fase B", color: "bg-amber-50 border-amber-200 text-amber-800" },
  { value: 4, phase: "Fase B", color: "bg-emerald-50 border-emerald-200 text-emerald-800" },
  { value: 5, phase: "Fase C", color: "bg-sky-50 border-sky-200 text-sky-800" },
  { value: 6, phase: "Fase C", color: "bg-violet-50 border-violet-200 text-violet-800" },
];

const SUBJECTS: {
  name: SubjectName;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  sampleTopics: string;
}[] = [
  {
    name: "Matematika",
    icon: Calculator,
    accent: "bg-skysoft border-sky-300 text-sky-900",
    sampleTopics: "Pecahan, bangun datar, perkalian, pengukuran",
  },
  {
    name: "Bahasa Indonesia",
    icon: BookOpen,
    accent: "bg-peachsoft border-orange-300 text-orange-900",
    sampleTopics: "Ide pokok, kalimat efektif, tanda baca, cerita",
  },
  {
    name: "IPAS",
    icon: FlaskConical,
    accent: "bg-mintsoft border-emerald-300 text-emerald-900",
    sampleTopics: "Bagian tumbuhan, wujud zat, siklus air, energi",
  },
  {
    name: "Pendidikan Pancasila",
    icon: ShieldCheck,
    accent: "bg-sunny border-amber-300 text-amber-900",
    sampleTopics: "Sila Pancasila, hak & kewajiban, gotong royong",
  },
  {
    name: "Bahasa Inggris",
    icon: Globe,
    accent: "bg-lavender border-violet-300 text-violet-900",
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
    <div className="space-y-6 animate-pop-in">
      {/* Hero Banner Ringan */}
      <section className="rounded-3xl bg-gradient-to-br from-sky-100 via-skysoft to-mintsoft border-2 border-sky-200/80 p-5 sm:p-7 shadow-playful">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-sky-700 border border-sky-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Kurikulum Merdeka • 5 AI Agent Adaptif
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              Ayo Latihan Ulangan Seru! 🌟
            </h1>
            <p className="text-sm sm:text-base text-slate-700 max-w-2xl">
              Materi ringkas, soal bervariasi tidak membosankan, gambar ringan, dan rapor
              pintar yang menyesuaikan kemampuan belajarmu di setiap sesi.
            </p>
          </div>
          <div className="hidden sm:flex flex-col items-center justify-center rounded-2xl bg-white/85 px-5 py-3 border border-sky-200 text-center shrink-0">
            <span className="text-2xl font-display font-bold text-sky-600">Kelas {grade}</span>
            <span className="text-xs font-bold text-slate-500">
              {grade <= 2 ? "Fase A • Visual" : grade <= 4 ? "Fase B • Konsep" : "Fase C • Analitis"}
            </span>
          </div>
        </div>
      </section>

      {/* Grid responsif: 1 kolom di Android potret, 2 kolom di Laptop lanskap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Langkah 1: Pilih Kelas */}
        <section className="lg:col-span-5 card-soft p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-800">
              1. Pilih Kelasmu
            </h2>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
              SD Kelas 1–6
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {GRADES.map((g) => {
              const selected = grade === g.value;
              return (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => onChangeGrade(g.value)}
                  className={`btn-touch flex flex-col items-center justify-center p-3 border-2 text-center transition-all ${
                    selected
                      ? "bg-sky-500 border-sky-600 text-white shadow-playful-sky -translate-y-0.5"
                      : `${g.color} hover:brightness-95`
                  }`}
                >
                  <span className="font-display text-xl font-bold leading-none">
                    Kelas {g.value}
                  </span>
                  <span
                    className={`text-[11px] mt-1 font-semibold ${
                      selected ? "text-sky-100" : "opacity-75"
                    }`}
                  >
                    {g.phase}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Jumlah Soal */}
          <div className="pt-2 border-t border-slate-100 space-y-2.5">
            <label className="block text-sm font-bold text-slate-700">
              Jumlah Soal Latihan
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[4, 5, 6].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => onChangeQuestionCount(count)}
                  className={`min-h-[44px] rounded-xl border-2 text-sm font-bold transition-all ${
                    questionCount === count
                      ? "bg-emerald-500 border-emerald-600 text-white shadow-playful-mint"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {count} Soal
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Langkah 2: Pilih Mata Pelajaran & Topik */}
        <section className="lg:col-span-7 card-soft p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-800">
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
                  onClick={() => onChangeSubject(item.name)}
                  className={`min-h-[56px] flex items-center gap-3 p-3.5 rounded-2xl border-2 text-left transition-all active:scale-[0.98] ${
                    selected
                      ? "bg-slate-900 border-slate-900 text-white shadow-playful"
                      : `${item.accent} hover:brightness-95`
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      selected ? "bg-white/15 text-amber-300" : "bg-white/80"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-sm sm:text-base truncate">{item.name}</div>
                    <div
                      className={`text-xs truncate ${
                        selected ? "text-slate-300" : "opacity-75"
                      }`}
                    >
                      {item.sampleTopics}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Topik Opsional */}
          <div className="pt-1 space-y-1.5">
            <label
              htmlFor="topic-hint"
              className="block text-sm font-bold text-slate-700"
            >
              Topik Khusus (Opsional)
            </label>
            <input
              id="topic-hint"
              type="text"
              value={topicHint}
              onChange={(e) => onChangeTopicHint(e.target.value)}
              placeholder={`Contoh: ${activeSubjectInfo?.sampleTopics || "Pecahan sederhana"}`}
              className="w-full min-h-[48px] px-4 rounded-2xl border-2 border-slate-200 bg-slate-50/70 text-sm sm:text-base text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-400 focus:bg-white transition-colors"
            />
          </div>

          {/* CTA Utama */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => onStart(false)}
              className="btn-touch flex-1 flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-6 py-3.5 text-base shadow-playful-sky"
            >
              <Play className="w-5 h-5 fill-current" />
              Mulai Belajar & Latihan!
            </button>
            <button
              type="button"
              onClick={() => onStart(true)}
              className="btn-touch sm:w-auto flex items-center justify-center gap-2 bg-amber-100 hover:bg-amber-200 text-amber-900 border-2 border-amber-300 px-5 py-3 text-sm"
              title="Coba tampilan & alur 5 agent secara instan tanpa kuota API"
            >
              <Sparkles className="w-4 h-4" />
              Pratinjau Cepat
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
