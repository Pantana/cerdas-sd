import { sanitizeInlineSvg } from "@/lib/svg-sanitizer";
import { buildScopeKey, getSubjectMeta, getTrackDisplayLabel } from "@/lib/curriculum-catalog";
import { getCachedSyllabus, matchObjectivesByTopicHint } from "@/lib/curriculum-cache";
import {
  renderElectricCircuitSvg,
  renderVisualArithmeticSvg,
} from "@/lib/agents/visual-engine";
import type {
  AdaptiveFeedbackBundle,
  AdaptiveMode,
  DeterministicGradeItem,
  EvaluationReportOutput,
  GradeLevel,
  QuizQuestionWithVisual,
  QuizSessionPayload,
  SchoolTrack,
  SubjectName,
  SyllabusOutput,
} from "@/types/agents";

const FRACTION_SVG = sanitizeInlineSvg(`
<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="224" height="144" rx="16" fill="#EBF7FF" />
  <circle cx="120" cy="80" r="54" fill="#FFFFFF" stroke="#334155" stroke-width="2.5" />
  <path d="M120 80 L120 26 A54 54 0 0 1 174 80 Z" fill="#38BDF8" stroke="#334155" stroke-width="2.5" />
  <line x1="120" y1="26" x2="120" y2="134" stroke="#334155" stroke-width="2.5" />
  <line x1="66" y1="80" x2="174" y2="80" stroke="#334155" stroke-width="2.5" />
  <circle cx="120" cy="80" r="4" fill="#334155" />
</svg>
`)!;

const RECTANGLE_SVG = sanitizeInlineSvg(`
<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="224" height="144" rx="16" fill="#E9FBF3" />
  <rect x="52" y="42" width="136" height="76" rx="6" fill="#34D399" stroke="#334155" stroke-width="2.5" />
  <text x="120" y="33" text-anchor="middle" font-size="14" font-weight="bold" fill="#0F172A">Panjang = 8 cm</text>
  <text x="206" y="84" text-anchor="middle" font-size="13" font-weight="bold" fill="#0F172A">4 cm</text>
</svg>
`)!;

const APPLES_SVG = sanitizeInlineSvg(`
<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="224" height="144" rx="16" fill="#FFF7D6" />
  <g transform="translate(36, 48)">
    <circle cx="20" cy="34" r="18" fill="#FB7185" stroke="#334155" stroke-width="2" />
    <path d="M20 16 Q24 8 30 12" fill="none" stroke="#15803D" stroke-width="3" stroke-linecap="round" />
    <circle cx="68" cy="34" r="18" fill="#FB7185" stroke="#334155" stroke-width="2" />
    <path d="M68 16 Q72 8 78 12" fill="none" stroke="#15803D" stroke-width="3" stroke-linecap="round" />
    <circle cx="116" cy="34" r="18" fill="#FB7185" stroke="#334155" stroke-width="2" />
    <path d="M116 16 Q120 8 126 12" fill="none" stroke="#15803D" stroke-width="3" stroke-linecap="round" />
    <circle cx="164" cy="34" r="18" fill="#FB7185" stroke="#334155" stroke-width="2" />
    <path d="M164 16 Q168 8 174 12" fill="none" stroke="#15803D" stroke-width="3" stroke-linecap="round" />
  </g>
  <text x="120" y="132" text-anchor="middle" font-size="13" font-weight="bold" fill="#334155">Keranjang Apel Ibu</text>
</svg>
`)!;

/**
 * Mode Demo Interaktif (dipakai otomatis jika GEMINI_API_KEY belum dipasang atau user memilih "Mode Demo").
 * Mendemonstrasikan 5 format soal, ilustrasi inline SVG kondisional (Agent 5), dan respons terhadap Feedback Loop Agent 4.
 */
export function buildDemoQuizSession(
  grade: GradeLevel,
  subject: SubjectName,
  sessionNumber: number,
  previousFeedback?: AdaptiveFeedbackBundle,
  selectedTpCodes?: string[],
  topicHint?: string,
  schoolTrack: SchoolTrack = "SD"
): QuizSessionPayload {
  const scopeKey = buildScopeKey(schoolTrack, grade, subject);
  const scopedFeedback =
    previousFeedback && (!previousFeedback.scopeKey || previousFeedback.scopeKey === scopeKey)
      ? previousFeedback
      : undefined;
  const mode = scopedFeedback?.feedbackForAgent2.mode ?? "normal";
  const isLowerGrade = grade <= 2;
  const matchedHintCodes =
    (!selectedTpCodes || selectedTpCodes.length === 0) && topicHint?.trim()
      ? matchObjectivesByTopicHint(grade, subject, topicHint).map((tp) => tp.code)
      : [];
  const effectiveTpCodes =
    selectedTpCodes && selectedTpCodes.length > 0 ? selectedTpCodes : matchedHintCodes;
  const cachedSyllabus = getCachedSyllabus(grade, subject, effectiveTpCodes, schoolTrack);

  const adaptiveLabel =
    mode === "remedial"
      ? "Mode Remedial Adaptif: Materi diulang lebih sederhana dengan analogi konkret & petunjuk bertahap."
      : mode === "enrichment"
        ? "Mode Pengayaan Adaptif: Tantangan soal & penalaran dinaikkan sesuai capaian mahir!"
        : mode === "reinforce"
          ? "Mode Penguatan Adaptif: Latihan terarah pada subtopik yang masih perlu diperkuat."
          : `Sesi Awal (${getTrackDisplayLabel(schoolTrack)}): Pemetaan pemahaman dasar dengan variasi format soal interaktif.`;

  const subjectMeta = getSubjectMeta(subject);
  if (subjectMeta && subjectMeta.category !== "inti") {
    return buildCatalogSubjectDemoSession({
      schoolTrack,
      grade,
      subject,
      scopeKey,
      sessionNumber,
      mode,
      adaptiveLabel,
      syllabus: cachedSyllabus,
      preferredApproach: scopedFeedback?.feedbackForAgent2.preferredApproach,
    });
  }

  if (isLowerGrade) {
    return {
      sessionId: `demo-${Date.now()}`,
      sessionNumber,
      schoolTrack,
      grade,
      subject,
      scopeKey,
      isDemoMode: true,
      syllabus: cachedSyllabus,
      material: {
        title:
          mode === "remedial"
            ? "Yuk Ulangi Lagi Pelan-Pelan!"
            : `Belajar Seru ${subject} Kelas ${grade}`,
        pedagogicalMode: mode,
        introMessage:
          "Halo teman pintar! Sebelum mengerjakan soal, yuk baca ringkasan singkat ini dulu ya.",
        keyPoints: [
          {
            title: "Menghitung Satu per Satu",
            explanation: "Tunjuk setiap benda sambil berhitung pelan agar tidak terlewat.",
            example: "Ada 4 apel merah di piring. Kita hitung: satu, dua, tiga, empat!",
          },
          {
            title: "Menambah Benda",
            explanation: "Jika diberi lagi, jumlah benda menjadi lebih banyak.",
            example: "Punya 3 pensil lalu ditambah 2 pensil = 5 pensil.",
          },
        ],
        funFact: "Jari tangan kita ada 10, alat hitung alami paling keren!",
        remedialSpotlight:
          mode !== "normal"
            ? `Fokus sesi #${sessionNumber}: ${previousFeedback?.feedbackForAgent2.preferredApproach || "Gunakan gambar dan hitung perlahan."}`
            : undefined,
      },
      adaptiveStrategyUsed: adaptiveLabel,
      questions: [
        {
          id: "Q1",
          format: "multiple_choice",
          competencyCode: `SD${grade}-01`,
          competencyName: "Membilang Benda",
          difficulty: "mudah",
          prompt: "Ada berapa apel di gambar?",
          options: ["3 apel", "4 apel", "5 apel"],
          correctAnswer: "4 apel",
          hint: "Hitung apel merah satu per satu.",
          explanation: "Di gambar ada 4 buah apel merah.",
          needsVisual: true,
          visualPrompt: "4 apel merah ramah anak",
          illustration: {
            questionId: "Q1",
            sourceType: "geometry_svg",
            svgCode: APPLES_SVG,
            altText: "Gambar empat apel merah",
            caption: "Hitung jumlah apel di atas!",
          },
        },
        {
          id: "Q2",
          format: "true_false",
          competencyCode: `SD${grade}-02`,
          competencyName: "Penjumlahan Dasar",
          difficulty: "mudah",
          prompt: "5 + 3 = 8. Benar atau salah?",
          options: ["Benar", "Salah"],
          correctAnswer: "Benar",
          hint: "Angkat 5 jari lalu tambah 3 jari.",
          explanation: "Benar! 5 + 3 = 8.",
          needsVisual: false,
        },
        {
          id: "Q3",
          format: "short_answer",
          competencyCode: `SD${grade}-02`,
          competencyName: "Penjumlahan Dasar",
          difficulty: mode === "enrichment" ? "sedang" : "mudah",
          prompt: "Berapa jumlah semua bintang pada gambar?",
          correctAnswer: "7",
          acceptedAnswers: ["7", "tujuh", "7 bintang"],
          hint: "Hitung bintang di kiri lalu lanjutkan di kanan.",
          explanation: "4 bintang + 3 bintang = 7 bintang.",
          needsVisual: true,
          visualPrompt: "4 bintang ditambah 3 bintang",
          illustration: {
            questionId: "Q3",
            sourceType: "geometry_svg",
            svgCode: sanitizeInlineSvg(
              renderVisualArithmeticSvg({
                kind: "visual_arithmetic",
                iconKey: "star",
                operator: "+",
                leftCount: 4,
                rightCount: 3,
              })
            )!,
            altText: "Empat bintang ditambah tiga bintang",
            caption: "Hitung jumlah semua bintang!",
          },
        },
        {
          id: "Q4",
          format: "matching",
          competencyCode: `SD${grade}-03`,
          competencyName: "Pengenalan Konsep",
          difficulty: "mudah",
          prompt: "Jodohkan hitungan dengan hasilnya!",
          correctAnswer: "MATCHED",
          matchingPairs: [
            { id: "p1", left: "2 + 2", right: "4" },
            { id: "p2", left: "3 + 4", right: "7" },
            { id: "p3", left: "5 + 5", right: "10" },
          ],
          hint: "Mulai dari 2 + 2 dulu.",
          explanation: "2 + 2 = 4, 3 + 4 = 7, dan 5 + 5 = 10.",
          needsVisual: false,
        },
        {
          id: "Q5",
          format: "multiple_choice",
          competencyCode: `SD${grade}-02`,
          competencyName: "Pengurangan Dasar",
          difficulty: "mudah",
          prompt: "Ada berapa bola yang tidak dicoret?",
          options: ["3 bola", "4 bola", "5 bola"],
          correctAnswer: "4 bola",
          hint: "Hitung bola biru yang tidak diberi tanda silang merah.",
          explanation: "6 bola dikurangi 2 bola yang dicoret tersisa 4 bola.",
          needsVisual: true,
          visualPrompt: "6 bola dengan 2 bola dicoret",
          illustration: {
            questionId: "Q5",
            sourceType: "geometry_svg",
            svgCode: sanitizeInlineSvg(
              renderVisualArithmeticSvg({
                kind: "visual_arithmetic",
                iconKey: "ball",
                operator: "-",
                leftCount: 6,
                rightCount: 2,
              })
            )!,
            altText: "Enam bola dengan dua bola dicoret",
            caption: "6 dikurangi 2, sisa berapa bola?",
          },
        },
      ],
      telemetry: {
        visualsRequested: 3,
        visualsGenerated: 3,
        generationTimeMs: 120,
      },
    };
  }

  const lowerHint = (topicHint || "").toLowerCase();
  if (
    subject === "IPAS" &&
    (grade >= 5 || lowerHint.includes("listrik") || lowerHint.includes("seri") || lowerHint.includes("paralel"))
  ) {
    return {
      sessionId: `demo-${Date.now()}`,
      sessionNumber,
      schoolTrack,
      grade,
      subject,
      scopeKey,
      isDemoMode: true,
      syllabus: cachedSyllabus,
      material: {
        title: `Mengenal Rangkaian Listrik Seri & Paralel (Kelas ${grade})`,
        pedagogicalMode: mode,
        introMessage:
          "Yuk amati perbedaan jalur kabel pada rangkaian seri dan paralel sebelum menjawab soal bergambar berikut.",
        keyPoints: [
          {
            title: "1. Rangkaian Seri (Satu Jalur)",
            explanation:
              "Semua lampu dipasang berderet dalam satu kabel. Jika satu lampu padam atau saklar dibuka, semua lampu ikut padam.",
            example: "Lampu hias taman yang mati semua saat satu bohlam lepas.",
          },
          {
            title: "2. Rangkaian Paralel (Bercabang)",
            explanation:
              "Setiap lampu punya jalur kabel cabang sendiri. Jika saklar di satu cabang dibuka, lampu di cabang lain tetap menyala.",
            example: "Lampu kamar dan lampu ruang tamu di rumah.",
          },
        ],
        funFact:
          "Instalasi listrik di rumah memakai rangkaian paralel supaya mematikan lampu kamar tidak memadamkan kulkas!",
      },
      adaptiveStrategyUsed: adaptiveLabel,
      questions: [
        {
          id: "Q1",
          format: "multiple_choice",
          competencyCode: "IPAS-C5",
          competencyName: "Rangkaian Listrik Seri & Paralel",
          difficulty: "mudah",
          prompt: "Perhatikan gambar di atas. Termasuk jenis rangkaian apakah gambar tersebut?",
          options: [
            "Rangkaian seri",
            "Rangkaian paralel",
            "Rangkaian terbuka",
            "Rangkaian campuran",
          ],
          correctAnswer: "Rangkaian seri",
          hint: "Lihat jumlah jalur kabel yang menghubungkan baterai, L1, dan L2.",
          explanation:
            "Lampu L1 dan L2 disusun berurutan dalam satu lintasan kabel tanpa cabang, sehingga disebut rangkaian seri.",
          needsVisual: true,
          visualPrompt: "Diagram rangkaian listrik seri dengan baterai, saklar S1 tertutup, lampu L1 dan L2 menyala",
          illustration: {
            questionId: "Q1",
            sourceType: "geometry_svg",
            svgCode: sanitizeInlineSvg(
              renderElectricCircuitSvg({
                kind: "electric_circuit",
                circuitType: "series",
                bulbCount: 2,
                switchState: "all_closed",
                showPowerState: true,
              })
            )!,
            altText: "Diagram rangkaian listrik seri dengan baterai, saklar S1, dan dua lampu L1 L2",
            caption: "Amati susunan kabel dan kedua lampu pada gambar.",
          },
        },
        {
          id: "Q2",
          format: "multiple_choice",
          competencyCode: "IPAS-C5",
          competencyName: "Rangkaian Listrik Seri & Paralel",
          difficulty: "sedang",
          prompt: "Pada gambar rangkaian paralel di atas, saklar S1 dibuka dan S2 tertutup. Lampu mana yang tetap menyala?",
          options: [
            "Hanya lampu L2",
            "Hanya lampu L1",
            "L1 dan L2 menyala semua",
            "Semua lampu padam",
          ],
          correctAnswer: "Hanya lampu L2",
          hint: "Ikuti jalur kabel yang tertutup dari baterai ke masing-masing lampu.",
          explanation:
            "Karena S1 terbuka, arus terputus di cabang L1 sehingga L1 padam. Cabang L2 tetap tertutup (S2 tertutup), jadi hanya L2 yang menyala.",
          needsVisual: true,
          visualPrompt: "Diagram rangkaian paralel dengan S1 terbuka dan S2 tertutup tanpa membocorkan nyala lampu",
          illustration: {
            questionId: "Q2",
            sourceType: "geometry_svg",
            svgCode: sanitizeInlineSvg(
              renderElectricCircuitSvg({
                kind: "electric_circuit",
                circuitType: "parallel",
                bulbCount: 2,
                switchState: "s1_open",
                showPowerState: false,
              })
            )!,
            altText: "Diagram rangkaian listrik paralel dengan saklar S1 terbuka dan S2 tertutup",
            caption: "Perhatikan posisi saklar S1 (terbuka) dan S2 (tertutup).",
          },
        },
        {
          id: "Q3",
          format: "true_false",
          competencyCode: "IPAS-C5",
          competencyName: "Rangkaian Listrik Seri & Paralel",
          difficulty: "mudah",
          prompt: "Pada rangkaian seri, jika saklar S1 dibuka maka kedua lampu L1 dan L2 akan padam.",
          options: ["Benar", "Salah"],
          correctAnswer: "Benar",
          hint: "Ingat bahwa rangkaian seri hanya punya satu jalur aliran listrik.",
          explanation:
            "Benar. Karena hanya ada satu lintasan arus, membuka saklar S1 memutus arus ke seluruh lampu.",
          needsVisual: true,
          visualPrompt: "Diagram rangkaian listrik seri dengan saklar S1 terbuka",
          illustration: {
            questionId: "Q3",
            sourceType: "geometry_svg",
            svgCode: sanitizeInlineSvg(
              renderElectricCircuitSvg({
                kind: "electric_circuit",
                circuitType: "series",
                bulbCount: 2,
                switchState: "s1_open",
                showPowerState: false,
              })
            )!,
            altText: "Diagram rangkaian listrik seri dengan saklar S1 terbuka",
            caption: "Amati posisi saklar S1 pada rangkaian seri.",
          },
        },
        {
          id: "Q4",
          format: "matching",
          competencyCode: "IPAS-C5",
          competencyName: "Rangkaian Listrik Seri & Paralel",
          difficulty: "sedang",
          prompt: "Jodohkan komponen atau jenis rangkaian dengan fungsinya!",
          correctAnswer: "MATCHED",
          matchingPairs: [
            { id: "p1", left: "Baterai", right: "Sumber energi listrik" },
            { id: "p2", left: "Saklar", right: "Memutus dan menyambung arus" },
            { id: "p3", left: "Rangkaian seri", right: "Kabel disusun satu jalur" },
            { id: "p4", left: "Rangkaian paralel", right: "Kabel disusun bercabang" },
          ],
          hint: "Ingat fungsi baterai sebagai sumber listrik dan saklar sebagai pemutus arus.",
          explanation:
            "Baterai adalah sumber energi listrik, saklar memutus/menyambung arus, seri satu jalur, dan paralel bercabang.",
          needsVisual: false,
        },
        {
          id: "Q5",
          format: "short_answer",
          competencyCode: "IPAS-C5",
          competencyName: "Rangkaian Listrik Seri & Paralel",
          difficulty: "sedang",
          prompt: "Jenis rangkaian listrik yang digunakan untuk lampu-lampu di rumah adalah rangkaian ...",
          correctAnswer: "paralel",
          acceptedAnswers: ["paralel", "rangkaian paralel", "pararel"],
          hint: "Jika lampu kamar dimatikan, lampu ruang tamu tetap menyala.",
          explanation:
            "Rumah memakai rangkaian paralel agar tiap ruangan bisa dinyalakan atau dimatikan sendiri-sendiri.",
          needsVisual: false,
        },
      ],
      telemetry: {
        visualsRequested: 3,
        visualsGenerated: 3,
        generationTimeMs: 120,
      },
    };
  }

  // Kelas 3-6 Demo (5 format soal lengkap + 2 inline SVG kondisional)
  return {
    sessionId: `demo-${Date.now()}`,
    sessionNumber,
    schoolTrack,
    grade,
    subject,
    scopeKey,
    isDemoMode: true,
    syllabus: cachedSyllabus,
    material: {
      title:
        mode === "remedial"
          ? "Penguatan Konsep Inti dengan Cara Lebih Mudah"
          : mode === "enrichment"
            ? `Misi Tantangan ${subject} Kelas ${grade}`
            : `Ringkasan Cerdas: Pecahan & Bangun Datar (Kelas ${grade})`,
      pedagogicalMode: mode,
      introMessage:
        mode === "remedial"
          ? "Tidak apa-apa kalau tadi masih ada yang keliru! Yuk kita bedah lagi trik paling mudahnya."
          : `Siap berpetualang di sesi #${sessionNumber}? Baca 3 kunci rahasia berikut sebelum mulai!`,
      keyPoints: [
        {
          title: "1. Membaca Nilai Pecahan",
          explanation:
            "Pecahan ditulis pembilang/penyebut. Pembilang adalah bagian yang diarsir, sedangkan penyebut adalah seluruh potongan sama besar.",
          example: "Kue dipotong 4 bagian sama besar lalu dimakan 1 bagian = 1/4.",
        },
        {
          title: "2. Keliling Persegi Panjang",
          explanation:
            "Keliling adalah jumlah seluruh panjang sisi di sekeliling bangun. Rumus cepatnya: 2 × (panjang + lebar).",
          example: "Jika panjang 6 cm dan lebar 3 cm, kelilingnya = 2 × (6 + 3) = 18 cm.",
        },
        {
          title: "3. Trik Soal Cerita",
          explanation:
            "Tandai angka penting terlebih dahulu, lalu tentukan operasi hitung yang tepat sesuai pertanyaan akhir.",
          example: "Kata 'dibagikan sama rata' berarti pembagian, 'digabung' berarti penjumlahan.",
        },
      ],
      funFact:
        "Tahukah kamu? Konsep pecahan sudah dipakai sejak 4.000 tahun lalu oleh bangsa Mesir Kuno untuk membagi roti dan hasil panen!",
      remedialSpotlight:
        mode !== "normal"
          ? `Rekomendasi Agent 4 -> Agent 2 (${mode.toUpperCase()}): ${previousFeedback?.feedbackForAgent2.preferredApproach}`
          : undefined,
    },
    adaptiveStrategyUsed: adaptiveLabel,
    questions: [
      {
        id: "Q1",
        format: "multiple_choice",
        competencyCode: `TP-${grade}.1`,
        competencyName: "Konsep Pecahan",
        difficulty: mode === "enrichment" ? "sedang" : "mudah",
        prompt:
          "Perhatikan lingkaran yang dibagi sama besar di atas. Berapakah nilai pecahan dari bagian yang berwarna biru?",
        options: ["1/2", "1/3", "1/4", "3/4"],
        correctAnswer: "1/4",
        hint: "Hitung berapa bagian yang diwarnai biru (atas), lalu bagi dengan total seluruh potongan (bawah).",
        explanation:
          "Lingkaran dibagi menjadi 4 bagian sama besar dan 1 bagian berwarna biru, sehingga nilainya adalah 1/4.",
        needsVisual: true,
        visualPrompt: "Lingkaran dibagi 4 bagian sama besar, 1 bagian diwarnai biru",
        illustration: {
          questionId: "Q1",
          sourceType: "geometry_svg",
          svgCode: FRACTION_SVG,
          altText: "Lingkaran terbagi empat dengan satu bagian berwarna biru",
          caption: "Amati bagian yang diwarnai biru dibandingkan seluruh bagian lingkaran.",
        },
      },
      {
        id: "Q2",
        format: "short_answer",
        competencyCode: `TP-${grade}.2`,
        competencyName: "Keliling Bangun Datar",
        difficulty: "sedang",
        prompt:
          "Perhatikan gambar persegi panjang di atas (panjang 8 cm, lebar 4 cm). Berapa cm keliling bangun datar tersebut? (Tulis angkanya saja)",
        correctAnswer: "24",
        acceptedAnswers: ["24", "24 cm", "24cm"],
        hint: "Jumlahkan keempat sisinya: 8 + 4 + 8 + 4, atau pakai 2 × (8 + 4).",
        explanation: "Keliling = 2 × (panjang + lebar) = 2 × (8 + 4) = 2 × 12 = 24 cm.",
        needsVisual: true,
        visualPrompt: "Persegi panjang ukuran 8 cm x 4 cm",
        illustration: {
          questionId: "Q2",
          sourceType: "geometry_svg",
          svgCode: RECTANGLE_SVG,
          altText: "Persegi panjang berukuran panjang 8 cm dan lebar 4 cm",
          caption: "Hitung jumlah panjang seluruh sisi di tepi persegi panjang.",
        },
      },
      {
        id: "Q3",
        format: "true_false",
        competencyCode: `TP-${grade}.1`,
        competencyName: "Konsep Pecahan",
        difficulty: "mudah",
        prompt: "Pecahan 2/4 memiliki nilai yang sama (senilai) dengan pecahan 1/2.",
        options: ["Benar", "Salah"],
        correctAnswer: "Benar",
        hint: "Coba bagi pembilang dan penyebut pada 2/4 dengan angka 2.",
        explanation:
          "Benar! Jika pembilang dan penyebut pada 2/4 sama-sama dibagi 2, hasilnya adalah 1/2.",
        needsVisual: false,
      },
      {
        id: "Q4",
        format: "matching",
        competencyCode: `TP-${grade}.1`,
        competencyName: "Konsep Pecahan",
        difficulty: "sedang",
        prompt: "Jodohkan pecahan atau operasi di sebelah kiri dengan pasangan yang tepat di kanan!",
        correctAnswer: "MATCHED",
        matchingPairs: [
          { id: "m1", left: "1/2 dari 10", right: "5" },
          { id: "m2", left: "1/4 dari 12", right: "3" },
          { id: "m3", left: "Keliling persegi sisi 5 cm", right: "20 cm" },
          { id: "m4", left: "3/6 disederhanakan", right: "1/2" },
        ],
        hint: "Untuk mencari pecahan dari bilangan, bagi bilangan itu dengan penyebutnya.",
        explanation:
          "1/2 dari 10 = 5, 1/4 dari 12 = 3, keliling persegi = 4 × 5 = 20 cm, dan 3/6 = 1/2.",
        needsVisual: false,
      },
      {
        id: "Q5",
        format: "story_problem",
        competencyCode: `TP-${grade}.3`,
        competencyName: "Pemecahan Masalah",
        difficulty: mode === "enrichment" ? "menantang" : "sedang",
        storyContext:
          "Dayu membeli 1 loyang martabak yang dipotong menjadi 8 potong sama besar. Dayu memakan 2 potong, dan adiknya memakan 3 potong.",
        prompt: "Berapa bagian martabak yang MASIH TERSISA?",
        options: ["2/8 bagian", "3/8 bagian", "5/8 bagian", "6/8 bagian"],
        correctAnswer: "3/8 bagian",
        hint: "Jumlahkan dulu yang sudah dimakan (2 + 3), lalu kurangi dari 8 potong total.",
        explanation:
          "Yang dimakan = 2 + 3 = 5 potong. Sisa = 8 - 5 = 3 potong dari 8, yaitu 3/8 bagian.",
        needsVisual: false,
      },
      {
        id: "Q6",
        format: "multiple_choice",
        type: "multiple_choice",
        competencyCode: `TP-${grade}.2`,
        competencyName: "Luas Bangun Datar",
        difficulty: "sedang",
        prompt:
          "Perhatikan gambar segitiga siku-siku di atas (alas 6 cm, tinggi 4 cm). Berapakah luas segitiga tersebut?",
        options: ["10 cm²", "12 cm²", "20 cm²", "24 cm²"],
        correctAnswer: "12 cm²",
        hint: "Luas segitiga = 1/2 × alas × tinggi.",
        explanation: "Luas segitiga = 1/2 × 6 × 4 = 12 cm².",
        needsVisual: true,
        illustration_id: "segitiga-siku-siku",
      },
    ],
    telemetry: {
      visualsRequested: 2,
      visualsGenerated: 2,
      generationTimeMs: 210,
    },
  };
}

function buildCatalogSubjectDemoSession(params: {
  schoolTrack: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  scopeKey: string;
  sessionNumber: number;
  mode: AdaptiveMode;
  adaptiveLabel: string;
  syllabus: SyllabusOutput;
  preferredApproach?: string;
}): QuizSessionPayload {
  const {
    schoolTrack,
    grade,
    subject,
    scopeKey,
    sessionNumber,
    mode,
    adaptiveLabel,
    syllabus,
    preferredApproach,
  } = params;
  const trackLabel = getTrackDisplayLabel(schoolTrack);
  const firstTp = syllabus.learningObjectives[0];
  const secondTp = syllabus.learningObjectives[1] ?? firstTp;
  const thirdTp = syllabus.learningObjectives[2] ?? firstTp;

  const presets: Partial<
    Record<
      SubjectName,
      {
        funFact: string;
        questions: QuizQuestionWithVisual[];
      }
    >
  > = {
    PJOK: {
      funFact: "Pemanasan 5 menit sebelum olahraga membantu otot siap bergerak dan mencegah cedera!",
      questions: [
        {
          id: "Q1",
          format: "multiple_choice",
          type: "multiple_choice",
          competencyCode: firstTp.code,
          competencyName: firstTp.subtopic,
          difficulty: "mudah",
          prompt: "Perhatikan diagram lintasan di atas! Manakah yang termasuk contoh gerak lokomotor (berpindah tempat)?",
          options: grade <= 2 ? ["Berlari", "Membungkuk", "Memutar lengan"] : ["Berlari", "Membungkuk", "Memutar lengan", "Mengayun di tempat"],
          correctAnswer: "Berlari",
          hint: "Lokomotor berarti tubuh berpindah dari satu tempat ke tempat lain.",
          explanation: "Berlari membuat tubuh berpindah posisi dari START ke FINISH, sehingga termasuk gerak lokomotor.",
          needsVisual: true,
          illustration_id: "lapangan-gerak-lokomotor",
        },
        {
          id: "Q2",
          format: "true_false",
          competencyCode: secondTp.code,
          competencyName: secondTp.subtopic,
          difficulty: "mudah",
          prompt: "Sebelum berolahraga, kita sebaiknya melakukan pemanasan terlebih dahulu.",
          options: ["Benar", "Salah"],
          correctAnswer: "Benar",
          hint: "Pemanasan membuat otot dan sendi lebih lentur.",
          explanation: "Benar! Pemanasan melancarkan aliran darah dan membantu mencegah cedera otot.",
          needsVisual: false,
        },
        {
          id: "Q3",
          format: "matching",
          competencyCode: thirdTp.code,
          competencyName: thirdTp.subtopic,
          difficulty: "sedang",
          prompt: "Jodohkan jenis gerak dasar dengan contohnya yang tepat!",
          correctAnswer: "MATCHED",
          matchingPairs: [
            { id: "p1", left: "Lokomotor", right: "Berjalan dan melompat" },
            { id: "p2", left: "Non-lokomotor", right: "Membungkuk di tempat" },
            { id: "p3", left: "Manipulatif", right: "Melempar bola" },
          ],
          hint: "Manipulatif selalu memakai alat seperti bola.",
          explanation: "Lokomotor berpindah tempat, non-lokomotor di tempat, dan manipulatif menggunakan benda.",
          needsVisual: false,
        },
        {
          id: "Q4",
          format: "short_answer",
          competencyCode: secondTp.code,
          competencyName: secondTp.subtopic,
          difficulty: "mudah",
          prompt: "Gerakan menendang dan menangkap bola termasuk gerak dasar ...",
          correctAnswer: "Manipulatif",
          acceptedAnswers: ["manipulatif", "gerak manipulatif"],
          hint: "Gerak yang melibatkan penggunaan benda seperti bola.",
          explanation: "Gerak menggunakan objek seperti bola disebut gerak manipulatif.",
          needsVisual: false,
        },
      ],
    },
    "Bahasa Arab": {
      funFact: "Dalam Bahasa Arab, teks dibaca dari kanan ke kiri, dan harakat membantu kita membaca bunyi hurufnya dengan tepat!",
      questions: [
        {
          id: "Q1",
          format: "multiple_choice",
          competencyCode: firstTp.code,
          competencyName: firstTp.subtopic,
          difficulty: "mudah",
          prompt: "Apa arti kata Bahasa Arab كِتَابٌ (kitābun) dalam Bahasa Indonesia?",
          options: grade <= 2 ? ["Buku", "Pensil", "Kursi"] : ["Buku", "Pensil", "Kursi", "Papan tulis"],
          correctAnswer: "Buku",
          hint: "Benda ini sering kita baca setiap hari di madrasah.",
          explanation: "كِتَابٌ (kitābun) artinya buku.",
          needsVisual: false,
        },
        {
          id: "Q2",
          format: "matching",
          competencyCode: secondTp.code,
          competencyName: secondTp.subtopic,
          difficulty: "sedang",
          prompt: "Jodohkan mufrodat Bahasa Arab di kiri dengan arti Bahasa Indonesia di kanan!",
          correctAnswer: "MATCHED",
          matchingPairs: [
            { id: "a1", left: "قَلَمٌ (qalamun)", right: "Pena / pulpen" },
            { id: "a2", left: "بَيْتٌ (baitun)", right: "Rumah" },
            { id: "a3", left: "مَدْرَسَةٌ (madrasatun)", right: "Sekolah / madrasah" },
          ],
          hint: "Kata madrasatun sangat mirip dengan istilah madrasah.",
          explanation: "قَلَمٌ = pena, بَيْتٌ = rumah, dan مَدْرَسَةٌ = sekolah/madrasah.",
          needsVisual: false,
        },
        {
          id: "Q3",
          format: "true_false",
          competencyCode: firstTp.code,
          competencyName: firstTp.subtopic,
          difficulty: "mudah",
          prompt: "Ungkapan صَبَاحُ الْخَيْرِ (ṣabāḥul khair) digunakan untuk menyapa 'Selamat pagi'.",
          options: ["Benar", "Salah"],
          correctAnswer: "Benar",
          hint: "Jawabannya adalah صَبَاحُ النُّوْرِ (ṣabāḥun nūr).",
          explanation: "Benar! صَبَاحُ الْخَيْرِ berarti selamat pagi.",
          needsVisual: false,
        },
        {
          id: "Q4",
          format: "short_answer",
          competencyCode: thirdTp.code,
          competencyName: thirdTp.subtopic,
          difficulty: "mudah",
          prompt: "Apa arti kata أُمٌّ (ummun) dalam Bahasa Indonesia?",
          correctAnswer: "Ibu",
          acceptedAnswers: ["ibu", "mama", "bunda"],
          hint: "Anggota keluarga yang melahirkan dan merawat kita.",
          explanation: "أُمٌّ (ummun) artinya ibu.",
          needsVisual: false,
        },
      ],
    },
    "Al-Qur'an Hadis": {
      funFact: "Membaca Al-Qur'an dengan tajwid yang tepat membuat bacaan terdengar indah dan maknanya terjaga.",
      questions: [
        {
          id: "Q1",
          format: "multiple_choice",
          competencyCode: firstTp.code,
          competencyName: firstTp.subtopic,
          difficulty: "mudah",
          prompt: "Surah pembuka dalam Al-Qur'an yang dibaca pada setiap rakaat salat adalah...",
          options: grade <= 2 ? ["Al-Fatihah", "An-Nas", "Al-Ikhlas"] : ["Al-Fatihah", "An-Nas", "Al-Falaq", "Al-Kautsar"],
          correctAnswer: "Al-Fatihah",
          hint: "Namanya berarti 'Pembukaan'.",
          explanation: "Surah Al-Fatihah adalah surah pertama (pembuka) dalam Al-Qur'an.",
          needsVisual: false,
        },
        {
          id: "Q2",
          format: "true_false",
          competencyCode: secondTp.code,
          competencyName: secondTp.subtopic,
          difficulty: "mudah",
          prompt: "Surah Al-Ikhlas mengajarkan tentang keesaan Allah SWT.",
          options: ["Benar", "Salah"],
          correctAnswer: "Benar",
          hint: "Ingat ayat pertama: قُلْ هُوَ اللّٰهُ أَحَدٌ.",
          explanation: "Benar! Surah Al-Ikhlas menegaskan bahwa Allah Maha Esa.",
          needsVisual: false,
        },
        {
          id: "Q3",
          format: "matching",
          competencyCode: thirdTp.code,
          competencyName: thirdTp.subtopic,
          difficulty: "sedang",
          prompt: "Jodohkan istilah dasar Al-Qur'an Hadis dengan artinya yang tepat!",
          correctAnswer: "MATCHED",
          matchingPairs: [
            { id: "q1", left: "Fathah (ـَ)", right: "Bunyi vokal 'a'" },
            { id: "q2", left: "Kasrah (ـِ)", right: "Bunyi vokal 'i'" },
            { id: "q3", left: "Dammah (ـُ)", right: "Bunyi vokal 'u'" },
          ],
          hint: "Fathah di atas, kasrah di bawah, dammah seperti huruf wawu kecil.",
          explanation: "Fathah berbunyi a, kasrah berbunyi i, dan dammah berbunyi u.",
          needsVisual: false,
        },
        {
          id: "Q4",
          format: "short_answer",
          competencyCode: firstTp.code,
          competencyName: firstTp.subtopic,
          difficulty: "mudah",
          prompt: "Berapa jumlah ayat dalam Surah Al-Fatihah?",
          correctAnswer: "7",
          acceptedAnswers: ["7", "tujuh", "7 ayat"],
          hint: "Hitung mulai dari Bismillah sampai Walad-dallin.",
          explanation: "Surah Al-Fatihah terdiri atas 7 ayat.",
          needsVisual: false,
        },
      ],
    },
    SKI: {
      funFact: "Nabi Muhammad SAW sejak muda mendapat gelar Al-Amin karena kejujuran dan sikap dapat dipercaya.",
      questions: [
        {
          id: "Q1",
          format: "multiple_choice",
          competencyCode: firstTp.code,
          competencyName: firstTp.subtopic,
          difficulty: "mudah",
          prompt: "Gelar yang diberikan masyarakat Makkah kepada Nabi Muhammad SAW karena sifat jujurnya adalah...",
          options: ["Al-Amin", "Al-Faruq", "As-Siddiq", "Dzunnurain"],
          correctAnswer: "Al-Amin",
          hint: "Artinya 'orang yang dapat dipercaya'.",
          explanation: "Al-Amin berarti orang yang sangat jujur dan dapat dipercaya.",
          needsVisual: false,
        },
        {
          id: "Q2",
          format: "true_false",
          competencyCode: secondTp.code,
          competencyName: secondTp.subtopic,
          difficulty: "mudah",
          prompt: "Nabi Muhammad SAW menerima wahyu pertama di Gua Hira.",
          options: ["Benar", "Salah"],
          correctAnswer: "Benar",
          hint: "Wahyu pertama adalah Surah Al-'Alaq ayat 1-5.",
          explanation: "Benar! Malaikat Jibril menyampaikan wahyu pertama di Gua Hira.",
          needsVisual: false,
        },
        {
          id: "Q3",
          format: "matching",
          competencyCode: thirdTp.code,
          competencyName: thirdTp.subtopic,
          difficulty: "sedang",
          prompt: "Jodohkan tokoh/peristiwa sejarah Islam dengan keterangan yang tepat!",
          correctAnswer: "MATCHED",
          matchingPairs: [
            { id: "s1", left: "Kota Yatsrib", right: "Nama lama kota Madinah" },
            { id: "s2", left: "Abu Bakar As-Siddiq", right: "Khalifah pertama Khulafaur Rasyidin" },
            { id: "s3", left: "Wali Songo", right: "Para ulama penyebar Islam di Jawa" },
            { id: "s4", left: "Piagam Madinah", right: "Perjanjian kerukunan penduduk Madinah" },
          ],
          hint: "Cocokkan tokoh dan tempat sesuai peran sejarahnya.",
          explanation: "Yatsrib adalah Madinah, Abu Bakar khalifah pertama, Wali Songo di Jawa, dan Piagam Madinah mengatur kerukunan.",
          needsVisual: false,
        },
        {
          id: "Q4",
          format: "short_answer",
          competencyCode: firstTp.code,
          competencyName: firstTp.subtopic,
          difficulty: "sedang",
          prompt: "Perpindahan Nabi Muhammad SAW dan kaum muslimin dari Makkah ke Madinah disebut peristiwa ...",
          correctAnswer: "Hijrah",
          acceptedAnswers: ["hijrah", "peristiwa hijrah"],
          hint: "Peristiwa ini juga menjadi awal kalender Hijriah.",
          explanation: "Perpindahan dari Makkah ke Madinah disebut Hijrah.",
          needsVisual: false,
        },
      ],
    },
    "Seni Tari": {
      funFact: "Pola lantai membantu formasi penari terlihat rapi, indah, dan tidak saling bertabrakan di atas panggung!",
      questions: [
        {
          id: "Q1",
          format: "multiple_choice",
          type: "multiple_choice",
          competencyCode: firstTp.code,
          competencyName: firstTp.subtopic,
          difficulty: "mudah",
          prompt: "Amati gambar formasi penari di atas! Pola lantai apakah yang ditunjukkan oleh barisan penari tersebut?",
          options: grade <= 2 ? ["Pola diagonal", "Pola melingkar", "Pola horizontal"] : ["Pola diagonal", "Pola melingkar", "Pola horizontal", "Pola zig-zag"],
          correctAnswer: "Pola diagonal",
          hint: "Barisan penari membentuk garis miring dari sudut kiri bawah ke kanan atas.",
          explanation: "Barisan miring menyudut dari kiri bawah ke kanan atas adalah pola lantai garis lurus diagonal.",
          needsVisual: true,
          illustration_id: "pola-lantai-tari-dasar",
        },
        {
          id: "Q2",
          format: "true_false",
          type: "true_false",
          competencyCode: secondTp.code,
          competencyName: secondTp.subtopic,
          difficulty: "mudah",
          prompt: "Tiga unsur utama dalam gerak tari adalah ruang, waktu, dan tenaga.",
          options: ["Benar", "Salah"],
          correctAnswer: "Benar",
          hint: "Ingat singkatan R-W-T pada Seni Tari.",
          explanation: "Benar! Ruang, waktu, dan tenaga adalah tiga unsur pokok gerak tari.",
          needsVisual: false,
        },
        {
          id: "Q3",
          format: "matching",
          type: "matching",
          competencyCode: thirdTp.code,
          competencyName: thirdTp.subtopic,
          difficulty: "sedang",
          prompt: "Jodohkan tari tradisional Nusantara dengan daerah asalnya!",
          correctAnswer: "MATCHED",
          matchingPairs: [
            { id: "st1", left: "Tari Saman", right: "Aceh" },
            { id: "st2", left: "Tari Piring", right: "Sumatera Barat" },
            { id: "st3", left: "Tari Kecak", right: "Bali" },
          ],
          hint: "Tari Piring berasal dari Minangkabau, Sumatera Barat.",
          explanation: "Tari Saman dari Aceh, Tari Piring dari Sumatera Barat, dan Tari Kecak dari Bali.",
          needsVisual: false,
        },
        {
          id: "Q4",
          format: "short_answer",
          type: "short_answer",
          competencyCode: secondTp.code,
          competencyName: secondTp.subtopic,
          difficulty: "mudah",
          prompt: "Iringan tari yang berasal dari tepuk tangan atau nyanyian penari sendiri disebut iringan ...",
          correctAnswer: "Internal",
          acceptedAnswers: ["internal", "iringan internal"],
          hint: "Lawan kata dari eksternal (dari luar tubuh penari).",
          explanation: "Iringan yang dihasilkan langsung oleh penari (tepukan, hentakan kaki, vokal) disebut iringan internal.",
          needsVisual: false,
        },
      ],
    },
    Fikih: {
      funFact: "Wudu harus dilakukan secara tertib (berurutan) agar ibadah salat kita sah dan tubuh terasa segar.",
      questions: [
        {
          id: "Q1",
          format: "multiple_choice",
          type: "multiple_choice",
          competencyCode: secondTp.code,
          competencyName: secondTp.subtopic,
          difficulty: "mudah",
          prompt: "Perhatikan diagram urutan rukun wudu di atas! Langkah nomor 3 (bertanda ?) setelah membasuh tangan sampai siku adalah...",
          options:
            grade <= 2
              ? ["Mengusap sebagian kepala", "Membasuh kaki", "Membaca doa tidur"]
              : ["Mengusap sebagian kepala", "Membasuh kedua kaki", "Berkumur-kumur", "Membaca iqamah"],
          correctAnswer: "Mengusap sebagian kepala",
          hint: "Dilakukan setelah membasuh kedua tangan sampai siku dan sebelum membasuh kaki.",
          explanation: "Urutan rukun wudu: niat & basuh muka -> basuh tangan sampai siku -> mengusap sebagian kepala -> basuh kaki sampai mata kaki -> tertib.",
          needsVisual: true,
          illustration_id: "tata-cara-wudhu-ringkas",
        },
        {
          id: "Q2",
          format: "true_false",
          type: "true_false",
          competencyCode: firstTp.code,
          competencyName: firstTp.subtopic,
          difficulty: "mudah",
          prompt: "Jika tidak ada air atau sedang sakit dan tidak boleh terkena air, kita boleh bersuci dengan tayamum memakai debu suci.",
          options: ["Benar", "Salah"],
          correctAnswer: "Benar",
          hint: "Tayamum adalah keringanan (rukhsah) bersuci dalam Islam.",
          explanation: "Benar! Tayamum menggunakan debu suci sebagai pengganti wudu saat darurat ketiadaan air atau uzur sakit.",
          needsVisual: false,
        },
        {
          id: "Q3",
          format: "matching",
          type: "matching",
          competencyCode: thirdTp.code,
          competencyName: thirdTp.subtopic,
          difficulty: "sedang",
          prompt: "Jodohkan salat fardu dengan jumlah rakaatnya yang tepat!",
          correctAnswer: "MATCHED",
          matchingPairs: [
            { id: "fk1", left: "Salat Subuh", right: "2 rakaat" },
            { id: "fk2", left: "Salat Magrib", right: "3 rakaat" },
            { id: "fk3", left: "Salat Zuhur", right: "4 rakaat" },
          ],
          hint: "Total rakaat salat fardu sehari semalam adalah 17 rakaat.",
          explanation: "Subuh 2 rakaat, Magrib 3 rakaat, dan Zuhur 4 rakaat.",
          needsVisual: false,
        },
        {
          id: "Q4",
          format: "short_answer",
          type: "short_answer",
          competencyCode: firstTp.code,
          competencyName: firstTp.subtopic,
          difficulty: "mudah",
          prompt: "Bersuci dari hadas dan najis sebelum beribadah dalam ilmu Fikih disebut ...",
          correctAnswer: "Taharah",
          acceptedAnswers: ["taharah", "thaharah", "bersuci"],
          hint: "Istilah Arab untuk bersuci (berawalan huruf T).",
          explanation: "Taharah (thaharah) artinya bersuci dari hadas dan najis.",
          needsVisual: false,
        },
      ],
    },
  };

  const specific = presets[subject];
  const fallbackQuestions: QuizQuestionWithVisual[] = specific?.questions ?? [
    {
      id: "Q1",
      format: "multiple_choice",
      competencyCode: firstTp.code,
      competencyName: firstTp.subtopic,
      difficulty: "mudah",
      prompt: `Manakah topik utama yang sedang kita pelajari pada mapel ${subject} Kelas ${grade}?`,
      options:
        grade <= 2
          ? [firstTp.subtopic, "Aljabar tingkat SMP", "Fisika nuklir"]
          : [firstTp.subtopic, "Aljabar tingkat SMP", "Fisika nuklir", "Kimia organik"],
      correctAnswer: firstTp.subtopic,
      hint: `Lihat ringkasan materi ${subject} yang baru kamu baca.`,
      explanation: `Pada sesi ${subject} (${trackLabel} Kelas ${grade}), kita mempelajari ${firstTp.subtopic}.`,
      needsVisual: false,
    },
    {
      id: "Q2",
      format: "true_false",
      competencyCode: secondTp.code,
      competencyName: secondTp.subtopic,
      difficulty: "mudah",
      prompt: `Mempelajari ${secondTp.subtopic} membantu kita menerapkan nilai dan keterampilan ${subject} sehari-hari.`,
      options: ["Benar", "Salah"],
      correctAnswer: "Benar",
      hint: "Setiap materi di sekolah bermanfaat untuk kehidupan nyata kita.",
      explanation: `Benar! ${secondTp.description}.`,
      needsVisual: false,
    },
    {
      id: "Q3",
      format: "matching",
      competencyCode: thirdTp.code,
      competencyName: thirdTp.subtopic,
      difficulty: "sedang",
      prompt: `Jodohkan kode kompetensi ${subject} dengan subtopiknya!`,
      correctAnswer: "MATCHED",
      matchingPairs: syllabus.learningObjectives.slice(0, grade <= 2 ? 3 : 4).map((tp, idx) => ({
        id: `tp-${idx + 1}`,
        left: tp.code,
        right: tp.subtopic,
      })),
      hint: "Perhatikan urutan poin materi yang sudah kita pelajari.",
      explanation: `Setiap tujuan pembelajaran ${subject} disusun berurutan sesuai ${syllabus.phase}.`,
      needsVisual: false,
    },
    {
      id: "Q4",
      format: "short_answer",
      competencyCode: firstTp.code,
      competencyName: firstTp.subtopic,
      difficulty: "mudah",
      prompt: `Tuliskan nama mata pelajaran yang sedang kamu latih pada sesi ini!`,
      correctAnswer: subject,
      acceptedAnswers: [subject, subject.toLowerCase()],
      hint: "Lihat judul materi di bagian atas halaman.",
      explanation: `Sesi ini adalah latihan contoh untuk mata pelajaran ${subject} (${trackLabel} Kelas ${grade}).`,
      needsVisual: false,
    },
  ];

  return {
    sessionId: `demo-${Date.now()}`,
    sessionNumber,
    schoolTrack,
    grade,
    subject,
    scopeKey,
    isDemoMode: true,
    syllabus,
    material: {
      title: `Ringkasan ${subject} (${trackLabel} Kelas ${grade})`,
      pedagogicalMode: mode,
      introMessage: `Halo teman hebat! Yuk baca ringkasan singkat ${subject} (${syllabus.phase}) sebelum berlatih soal.`,
      keyPoints: syllabus.learningObjectives.slice(0, 3).map((tp, idx) => ({
        title: `${idx + 1}. ${tp.subtopic}`,
        explanation: tp.description,
        example: `Contoh penerapan ${tp.subtopic} dalam kegiatan sehari-hari siswa ${schoolTrack} Kelas ${grade}.`,
      })),
      funFact:
        specific?.funFact ??
        `Belajar ${subject} secara rutin 10 menit sehari membuat pemahamanmu makin kuat!`,
      remedialSpotlight:
        mode !== "normal"
          ? `Penyesuaian sesi #${sessionNumber}: ${preferredApproach || "Kita ulangi konsep inti dengan langkah lebih mudah."}`
          : undefined,
    },
    adaptiveStrategyUsed: adaptiveLabel,
    questions: fallbackQuestions,
    telemetry: {
      visualsRequested: 0,
      visualsGenerated: 0,
      generationTimeMs: 90,
    },
  };
}

export function buildDemoEvaluationReport(
  grade: GradeLevel,
  subject: SubjectName,
  items: DeterministicGradeItem[],
  score: number,
  correctCount: number,
  schoolTrack: SchoolTrack = "SD"
): EvaluationReportOutput {
  const starRating: 1 | 2 | 3 = score >= 85 ? 3 : score >= 60 ? 2 : 1;
  const mode = score < 60 ? "remedial" : score < 85 ? "reinforce" : "enrichment";
  const nextDifficulty = score < 60 ? "mudah" : score < 85 ? "sedang" : "menantang";
  const partialCount = items.filter((i) => i.status === "partial").length;
  const exactScore =
    items.length > 0
      ? Math.round((items.filter((i) => i.creditPercent === 100).length / items.length) * 100)
      : 0;
  const partialBonusPoints = Math.max(0, score - exactScore);

  // Agregasi akurasi per kompetensi (memperhitungkan nilai parsial)
  const compMap = new Map<
    string,
    { code: string; name: string; total: number; creditSum: number }
  >();
  for (const item of items) {
    const existing = compMap.get(item.competencyCode) ?? {
      code: item.competencyCode,
      name: item.competencyName,
      total: 0,
      creditSum: 0,
    };
    existing.total += 1;
    existing.creditSum += item.creditPercent;
    compMap.set(item.competencyCode, existing);
  }

  const competencyAnalysis = Array.from(compMap.values()).map((c) => {
    const acc = Math.round(c.creditSum / c.total);
    const masteryLevel =
      acc >= 80 ? "mahir" : acc >= 50 ? "mulai_berkembang" : "belum_menguasai";
    return {
      competencyCode: c.code,
      competencyName: c.name,
      masteryLevel: masteryLevel as "belum_menguasai" | "mulai_berkembang" | "mahir",
      accuracyPercent: acc,
      insight:
        masteryLevel === "mahir"
          ? `Bagus sekali! Kamu sudah memahami bagian ${c.name} dengan kuat.`
          : `Yuk kita perkuat lagi konsep ${c.name} dengan contoh langkah demi langkah.`,
    };
  });

  const weakComps = competencyAnalysis
    .filter((c) => c.masteryLevel !== "mahir")
    .map((c) => c.competencyName);
  const strongComps = competencyAnalysis
    .filter((c) => c.masteryLevel === "mahir")
    .map((c) => c.competencyName);

  return {
    score,
    exactScore,
    partialBonusPoints,
    correctCount,
    partialCount,
    totalQuestions: items.length,
    starRating,
    badgeTitle:
      starRating === 3
        ? `Juara Bintang ${subject}!`
        : starRating === 2
          ? "Penjelajah Pintar!"
          : "Pejuang Semangat!",
    kidFriendlySummary:
      starRating === 3
        ? `Luar biasa! Kamu mendapat nilai ${score} dengan ${correctCount} jawaban benar penuh${partialCount > 0 ? ` dan ${partialCount} jawaban benar sebagian` : ""}. Siap naik ke tantangan berikutnya?`
        : starRating === 2
          ? `Usaha yang hebat! Kamu mendapat nilai ${score}${partialBonusPoints > 0 ? ` (termasuk +${partialBonusPoints} poin tambahan dari jawaban benar sebagian)` : ""}. Sedikit latihan lagi pasti makin mantap!`
          : `Terima kasih sudah berani mencoba! Belajar itu bertahap, yuk kita ulangi bagian yang masih sulit bersama-sama dengan cara yang lebih mudah.`,
    parentTeacherNote: `Ananda ${getTrackDisplayLabel(schoolTrack)} kelas ${grade} menunjukkan capaian ${score}% pada sesi ${subject}. ${
      weakComps.length > 0
        ? `Disarankan mendampingi latihan singkat 10 menit pada topik: ${weakComps.join(", ")} menggunakan contoh sehari-hari di rumah.`
        : "Pemahaman konsep dasar sudah sangat baik; ananda siap diberikan latihan pengayaan pada sesi berikutnya."
    }`,
    strengths:
      strongComps.length > 0
        ? strongComps.map((s) => `Sudah memahami kompetensi ${s} dengan baik`)
        : ["Berani menyelesaikan seluruh latihan sampai selesai"],
    areasToImprove:
      weakComps.length > 0
        ? weakComps.map((w) => `Perlu penguatan bertahap pada topik ${w}`)
        : ["Tingkatkan ketelitian pada soal cerita analitis tingkat lanjut"],
    competencyAnalysis,
    questionReviews: items.map((item) => ({
      questionId: item.questionId,
      isCorrect: item.isCorrect,
      status: item.status,
      creditPercent: item.creditPercent,
      partialCreditReason:
        item.status === "partial"
          ? `Sebagian jawabanmu sudah tepat sehingga mendapat nilai ${item.creditPercent}%.`
          : undefined,
      studentAnswerDisplay: item.studentAnswerDisplay,
      correctAnswerDisplay: item.correctAnswerDisplay,
      friendlyFeedback:
        item.status === "correct"
          ? "Tepat sekali! Jawabanmu sudah benar."
          : item.status === "partial"
            ? `Bagus, jawabanmu sudah benar sebagian (${item.creditPercent}%)! Kunci lengkapnya adalah ${item.correctAnswerDisplay}. ${item.explanation}`
            : `Belum tepat. Kunci jawaban yang benar adalah ${item.correctAnswerDisplay}. ${item.explanation}`,
      studyTip:
        item.status === "correct"
          ? "Pertahankan ketelitianmu saat membaca soal ya!"
          : `Ingat kata kuncinya: ${item.explanation}`,
    })),
    feedbackForAgent2: {
      mode,
      topicsToReexplain:
        weakComps.length > 0 ? weakComps : [`Pengayaan ${subject} Kelas ${grade}`],
      misconceptionsDetected:
        weakComps.length > 0
          ? [`Masih perlu ketelitian menerapkan langkah pada ${weakComps[0]}`]
          : ["Tidak ada miskonsepsi utama; siap naik level pengayaan"],
      preferredApproach:
        mode === "remedial"
          ? "Gunakan analogi benda sehari-hari yang lebih sederhana dengan langkah hitung 1-per-1"
          : mode === "reinforce"
            ? "Berikan contoh bervariasi baru pada subtopik yang masih keliru"
            : "Perluas konsep ke studi kasus kehidupan nyata dan trik berpikir cepat",
      focusSubtopics: weakComps.length > 0 ? weakComps : strongComps,
    },
    feedbackForAgent3: {
      nextDifficulty,
      targetCompetencies:
        weakComps.length > 0 ? weakComps : [`Pengayaan ${subject} Kelas ${grade}`],
      prioritizedFormats:
        mode === "remedial"
          ? ["multiple_choice", "true_false", "matching", "story_problem"]
          : ["story_problem", "short_answer", "matching", "multiple_choice"],
      scaffoldingLevel: mode === "remedial" ? "tinggi" : mode === "reinforce" ? "sedang" : "rendah",
      avoidRepetitionNote:
        "Ganti semua angka, konteks cerita, dan pasangan menjodohkan agar anak mendapat pengalaman segar.",
      recommendedActionLabel:
        mode === "remedial"
          ? "Latihan Penguatan Mudah & Seru"
          : mode === "reinforce"
            ? "Latihan Pemantapan Topik Lemah"
            : "Tantangan Pengayaan Level Berikutnya",
    },
  };
}
