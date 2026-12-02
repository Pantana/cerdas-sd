"use client";

import React from "react";
import BidiText from "@/components/BidiText";
import { getCachedSvgSync } from "@/lib/svg-bank";
import { getTrackDisplayLabel } from "@/lib/curriculum-catalog";
import type { QuizSessionPayload } from "@/types/agents";

interface PrintableWorksheetProps {
  session: QuizSessionPayload;
  studentName?: string;
  includeAnswerKey: boolean;
}

const LETTERS = ["A", "B", "C", "D", "E"];

/**
 * Lembar Latihan Soal siap cetak (CSS @media print) dengan dukungan:
 * - Gambar SVG tajam (baik dari Agent 5 maupun Bank SVG via `illustration_id`)
 * - Teks Arab berharakat `dir="rtl"` melalui `<BidiText />`
 * - Opsional Lembar Kunci Jawaban di halaman terpisah (`.print-page-break`)
 */
export default function PrintableWorksheet({
  session,
  studentName,
  includeAnswerKey,
}: PrintableWorksheetProps) {
  const trackLabel = getTrackDisplayLabel(session.schoolTrack);
  const todayLabel = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="print-only text-slate-950 bg-white">
      {/* Kop Lembar Latihan */}
      <header className="border-b-2 border-slate-900 pb-3 mb-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              LEMBAR LATIHAN ULANGAN — {session.subject.toUpperCase()}
            </h1>
            <p className="text-sm font-semibold mt-0.5">
              {trackLabel} · Kelas {session.grade} ({session.syllabus.phase})
            </p>
            <p className="text-xs text-slate-700 mt-0.5">
              Topik: {session.syllabus.mainTopic}
            </p>
          </div>
          <div className="text-right text-xs font-semibold">
            <div>CerdasSD &amp; MI</div>
            <div>{todayLabel}</div>
            <div>{session.questions.length} Soal</div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 text-sm pt-2 border-t border-slate-300">
          <div>
            <span className="font-bold">Nama Siswa: </span>
            <span>{studentName || "______________________________"}</span>
          </div>
          <div>
            <span className="font-bold">Nilai: </span>
            <span>__________ / 100</span>
          </div>
        </div>
      </header>

      {/* Daftar Soal */}
      <ol className="space-y-5">
        {session.questions.map((q, idx) => {
          const format = q.format ?? q.type ?? "multiple_choice";
          const bankSvg =
            !q.illustration?.svgCode && q.illustration_id
              ? getCachedSvgSync(q.illustration_id)
              : null;
          const svgHtml = q.illustration?.svgCode || bankSvg?.svg_code || null;
          const svgCaption = q.illustration?.caption || bankSvg?.title || "";

          return (
            <li
              key={q.id}
              className="print-avoid-break border border-slate-300 rounded-xl p-3.5 space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <span className="font-bold text-sm shrink-0">{idx + 1}.</span>
                <div className="flex-1 space-y-2 min-w-0">
                  {format === "story_problem" && q.storyContext && (
                    <p className="text-xs italic bg-slate-50 border border-slate-300 rounded-lg p-2.5 leading-relaxed">
                      <BidiText text={q.storyContext} />
                    </p>
                  )}

                  {svgHtml && (
                    <figure className="my-2 flex flex-col items-center">
                      <div
                        className="w-full max-w-[280px]"
                        dangerouslySetInnerHTML={{ __html: svgHtml }}
                      />
                      {svgCaption && (
                        <figcaption className="text-[11px] text-slate-700 mt-1">
                          {svgCaption}
                        </figcaption>
                      )}
                    </figure>
                  )}

                  <p className="text-sm font-semibold leading-relaxed">
                    <BidiText text={q.prompt} />
                  </p>

                  {/* Pilihan Ganda / Soal Cerita */}
                  {(format === "multiple_choice" || format === "story_problem") &&
                    Array.isArray(q.options) &&
                    q.options.length > 0 && (
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pl-1 pt-1 text-sm">
                        {q.options.map((opt, optIdx) => (
                          <div key={opt} className="flex items-start gap-1.5">
                            <span className="font-bold shrink-0">
                              {LETTERS[optIdx] ?? optIdx + 1}.
                            </span>
                            <span>
                              <BidiText text={opt} />
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                  {/* Benar / Salah */}
                  {format === "true_false" && (
                    <div className="flex items-center gap-6 pt-1 text-sm font-semibold">
                      <span>[ &nbsp;&nbsp; ] Benar</span>
                      <span>[ &nbsp;&nbsp; ] Salah</span>
                    </div>
                  )}

                  {/* Isian Singkat */}
                  {format === "short_answer" && (
                    <div className="pt-2 text-sm">
                      <span>Jawaban: __________________________________________</span>
                    </div>
                  )}

                  {/* Menjodohkan */}
                  {format === "matching" &&
                    Array.isArray(q.matchingPairs) &&
                    q.matchingPairs.length > 0 && (
                      <div className="grid grid-cols-2 gap-4 pt-1 text-xs">
                        <div className="space-y-1">
                          <div className="font-bold uppercase">Kolom Kiri</div>
                          {q.matchingPairs.map((p, pIdx) => (
                            <div key={p.id}>
                              {pIdx + 1}. <BidiText text={p.left} />
                            </div>
                          ))}
                        </div>
                        <div className="space-y-1">
                          <div className="font-bold uppercase">Kolom Kanan</div>
                          {[...q.matchingPairs]
                            .sort((a, b) => a.right.localeCompare(b.right))
                            .map((p, pIdx) => (
                              <div key={`${p.id}-r`}>
                                {LETTERS[pIdx] ?? pIdx + 1}. <BidiText text={p.right} />
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Halaman Terpisah: Kunci Jawaban */}
      {includeAnswerKey && (
        <section className="print-page-break pt-2">
          <header className="border-b-2 border-slate-900 pb-2 mb-4">
            <h2 className="text-lg font-bold">
              LEMBAR KUNCI JAWABAN — {session.subject.toUpperCase()}
            </h2>
            <p className="text-xs font-semibold text-slate-700">
              {trackLabel} · Kelas {session.grade} ({session.syllabus.phase})
            </p>
          </header>

          <ol className="space-y-2.5 text-sm">
            {session.questions.map((q, idx) => {
              const format = q.format ?? q.type ?? "multiple_choice";
              const answerDisplay =
                format === "matching" && q.matchingPairs
                  ? q.matchingPairs.map((p) => `${p.left} = ${p.right}`).join(" | ")
                  : q.correctAnswer;

              return (
                <li
                  key={`ans-${q.id}`}
                  className="print-avoid-break border-b border-slate-200 pb-2"
                >
                  <div className="font-bold">
                    {idx + 1}. Kunci: <BidiText text={answerDisplay} />
                  </div>
                  <p className="text-xs text-slate-700 mt-0.5">
                    Pembahasan: <BidiText text={q.explanation} />
                  </p>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}
