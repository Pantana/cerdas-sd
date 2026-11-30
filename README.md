# CerdasSD — Aplikasi Latihan Ulangan Interaktif SD (Kelas 1–6) Berbasis 5 AI Agent

Aplikasi web edukasi **Kurikulum Merdeka SD** yang ringan, ramah anak, responsif di **HP Android** maupun **Laptop/PC**, serta menerapkan **Adaptive Multi-Agent Feedback Loop** (`Agent 4 -> Agent 2 & Agent 3`) menggunakan **Next.js App Router + Tailwind CSS + Google Gemini 3.8 Flash**.

## Arsitektur 5 AI Agent
1. **Agent 1 (Syllabus Collector)** — Memetakan Fase A/B/C, Capaian Pembelajaran (CP), dan Tujuan Pembelajaran (TP).
2. **Agent 2 (Material Researcher)** — Menyusun ringkasan materi ramah anak + adaptasi *remedial / reinforce / enrichment* dari Agent 4.
3. **Agent 3 (Question Generator)** — Meracik 5 variasi format soal (*Pilihan Ganda, Isian Singkat, Menjodohkan, Benar/Salah, Soal Cerita*) sesuai kelas & feedback Agent 4.
4. **Agent 4 (Evaluator & Learning Analyst)** — Menganalisis hasil koreksi deterministik, membuat rapor ramah anak & catatan orang tua, lalu mengirim *structured feedback* ke Agent 2 & Agent 3.
5. **Agent 5 (Simple Visual Illustrator)** — Menghasilkan inline SVG pastel ringan & tersanitasi **hanya** saat flag `needsVisual === true`.

## Menjalankan Aplikasi

```bash
cd cerdas-sd
cp .env.example .env.local
# Isi GEMINI_API_KEY di .env.local (opsional: tanpa key, aplikasi otomatis menyediakan Mode Pratinjau)
npm install
npm run dev
```

Buka `http://localhost:3000` di browser laptop atau HP Android Anda.
