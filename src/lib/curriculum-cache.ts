import type { CurriculumPhase, GradeLevel, SubjectName, SyllabusOutput } from "@/types/agents";

function getPhase(grade: GradeLevel): CurriculumPhase {
  if (grade <= 2) return "Fase A (Kelas 1-2)";
  if (grade <= 4) return "Fase B (Kelas 3-4)";
  return "Fase C (Kelas 5-6)";
}

function getAgeGuideline(grade: GradeLevel): string {
  if (grade <= 2) {
    return "Kalimat pendek (8-12 kata), kosakata konkret sehari-hari, 3 opsi pilihan ganda dan 3 pasangan menjodohkan.";
  }
  if (grade <= 4) {
    return "Bahasa terstruktur langkah demi langkah dengan contoh kontekstual, 4 opsi pilihan ganda dan 4 pasangan menjodohkan.";
  }
  return "Bahasa komunikatif analitis untuk penalaran sebab-akibat dan studi kasus nyata, 4 opsi pilihan ganda dan 4 pasangan menjodohkan.";
}

interface PresetTopic {
  mainTopic: string;
  cp: string;
  objectives: {
    code: string;
    description: string;
    subtopic: string;
    cognitiveLevel: string;
  }[];
}

const CURRICULUM_PRESETS: Record<SubjectName, Record<"A" | "B" | "C", PresetTopic>> = {
  Matematika: {
    A: {
      mainTopic: "Bilangan Cacah, Penjumlahan, dan Bangun Datar Sederhana",
      cp: "Peserta didik mampu membilang, menjumlahkan dan mengurangkan bilangan cacah hingga 20, serta mengenal bangun datar di sekitar rumah.",
      objectives: [
        { code: "MTK-A1", description: "Membilang dan membandingkan jumlah benda konkret", subtopic: "Membilang Bilangan", cognitiveLevel: "C1 Mengingat" },
        { code: "MTK-A2", description: "Menghitung penjumlahan dan pengurangan sederhana", subtopic: "Penjumlahan & Pengurangan", cognitiveLevel: "C2 Memahami" },
        { code: "MTK-A3", description: "Mengenal bentuk segitiga, segiempat, dan lingkaran", subtopic: "Bangun Datar Dasar", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Pecahan Sederhana, Perkalian, dan Keliling Bangun Datar",
      cp: "Peserta didik mampu memodelkan pecahan sederhana, menyelesaikan operasi perkalian/pembagian, serta menghitung keliling bangun datar.",
      objectives: [
        { code: "MTK-B1", description: "Mengenal dan membandingkan pecahan senilai sederhana", subtopic: "Konsep Pecahan", cognitiveLevel: "C2 Memahami" },
        { code: "MTK-B2", description: "Menghitung keliling persegi dan persegi panjang", subtopic: "Keliling Bangun Datar", cognitiveLevel: "C3 Menerapkan" },
        { code: "MTK-B3", description: "Menyelesaikan soal cerita operasi hitung sehari-hari", subtopic: "Soal Cerita Hitung", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Operasi Pecahan, Desimal, Luas Bangun, dan Penalaran Data",
      cp: "Peserta didik mampu menyelesaikan operasi pecahan/desimal, menghitung luas bangun datar, serta menganalisis masalah kontekstual dua langkah.",
      objectives: [
        { code: "MTK-C1", description: "Menyelesaikan operasi penjumlahan dan perbandingan pecahan/desimal", subtopic: "Pecahan & Desimal", cognitiveLevel: "C3 Menerapkan" },
        { code: "MTK-C2", description: "Menghitung luas dan keliling gabungan bangun datar sederhana", subtopic: "Luas & Keliling", cognitiveLevel: "C3 Menerapkan" },
        { code: "MTK-C3", description: "Menganalisis masalah perbandingan dan rata-rata sederhana", subtopic: "Pemecahan Masalah", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Bahasa Indonesia": {
    A: {
      mainTopic: "Membaca Kalimat Sederhana, Kosakata, dan Tanda Baca Dasar",
      cp: "Peserta didik mampu memahami informasi singkat dari cerita sederhana, mengenal suku kata, dan menggunakan huruf kapital serta tanda titik.",
      objectives: [
        { code: "BIN-A1", description: "Memahami isi teks pendek tentang kegiatan sehari-hari", subtopic: "Memahami Bacaan", cognitiveLevel: "C2 Memahami" },
        { code: "BIN-A2", description: "Menggunakan huruf kapital di awal kalimat dan nama orang", subtopic: "Huruf Kapital", cognitiveLevel: "C2 Memahami" },
        { code: "BIN-A3", description: "Mengenal kata benda dan kata kerja sederhana", subtopic: "Kosakata Dasar", cognitiveLevel: "C1 Mengingat" },
      ],
    },
    B: {
      mainTopic: "Ide Pokok Paragraf, Kalimat Efektif, dan Makna Kata",
      cp: "Peserta didik mampu menemukan ide pokok paragraf, menyusun kalimat efektif, serta memahami sinonim/antonim dalam teks narasi.",
      objectives: [
        { code: "BIN-B1", description: "Menentukan ide pokok dan kalimat utama paragraf", subtopic: "Ide Pokok", cognitiveLevel: "C2 Memahami" },
        { code: "BIN-B2", description: "Membedakan penggunaan tanda baca dan kalimat efektif", subtopic: "Kalimat Efektif", cognitiveLevel: "C3 Menerapkan" },
        { code: "BIN-B3", description: "Menemukan makna kata dan pesan cerita pendek", subtopic: "Makna & Pesan Teks", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Teks Eksplanasi, Fakta vs Opini, dan Struktur Paragraf",
      cp: "Peserta didik mampu menganalisis informasi tersurat/tersirat, membedakan fakta dan opini, serta menyimpulkan isi bacaan.",
      objectives: [
        { code: "BIN-C1", description: "Membedakan kalimat fakta dan opini dalam paragraf", subtopic: "Fakta & Opini", cognitiveLevel: "C4 Menganalisis" },
        { code: "BIN-C2", description: "Menyimpulkan isi dan amanat teks narasi atau eksplanasi", subtopic: "Menyimpulkan Bacaan", cognitiveLevel: "C4 Menganalisis" },
        { code: "BIN-C3", description: "Menggunakan kata hubung dan ejaan baku dengan tepat", subtopic: "Ejaan & Konjungsi", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
  },
  IPAS: {
    A: {
      mainTopic: "Panca Indra, Hewan, Tumbuhan, dan Lingkungan Sekitar",
      cp: "Peserta didik mampu mengenali fungsi bagian tubuh, kebutuhan makhluk hidup, serta cara menjaga kebersihan lingkungan sekitar.",
      objectives: [
        { code: "IPAS-A1", description: "Mengenal fungsi panca indra manusia", subtopic: "Panca Indra", cognitiveLevel: "C1 Mengingat" },
        { code: "IPAS-A2", description: "Mengidentifikasi ciri hewan dan tumbuhan di sekitar rumah", subtopic: "Makhluk Hidup", cognitiveLevel: "C2 Memahami" },
        { code: "IPAS-A3", description: "Menunjukkan cara merawat lingkungan sekitar", subtopic: "Lingkungan Sehat", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Bagian Tumbuhan, Wujud Zat, dan Bentuk Energi",
      cp: "Peserta didik mampu menjelaskan fungsi bagian tumbuhan, perubahan wujud benda, serta pemanfaatan sumber energi sehari-hari.",
      objectives: [
        { code: "IPAS-B1", description: "Menjelaskan fungsi akar, batang, daun, dan bunga tumbuhan", subtopic: "Bagian Tumbuhan", cognitiveLevel: "C2 Memahami" },
        { code: "IPAS-B2", description: "Mengidentifikasi perubahan wujud padat, cair, dan gas", subtopic: "Perubahan Wujud Zat", cognitiveLevel: "C3 Menerapkan" },
        { code: "IPAS-B3", description: "Menjelaskan perubahan bentuk energi dalam aktivitas harian", subtopic: "Transformasi Energi", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Ekosistem, Siklus Air, Sistem Organ, dan Tata Surya",
      cp: "Peserta didik mampu menganalisis hubungan rantai makanan, tahapan siklus air, serta dampak aktivitas manusia terhadap keseimbangan alam.",
      objectives: [
        { code: "IPAS-C1", description: "Menganalisis peran produsen, konsumen, dan pengurai", subtopic: "Rantai Makanan", cognitiveLevel: "C4 Menganalisis" },
        { code: "IPAS-C2", description: "Menjelaskan proses evaporasi, kondensasi, dan presipitasi", subtopic: "Siklus Air", cognitiveLevel: "C3 Menerapkan" },
        { code: "IPAS-C3", description: "Menganalisis cara menjaga keseimbangan ekosistem", subtopic: "Pelestarian Alam", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Pendidikan Pancasila": {
    A: {
      mainTopic: "Simbol Sila Pancasila, Aturan di Rumah, dan Sikap Rukun",
      cp: "Peserta didik mampu mengenal simbol sila Pancasila, mematuhi aturan di rumah/sekolah, dan menunjukkan sikap hidup rukun.",
      objectives: [
        { code: "PP-A1", description: "Mengenal lambang dan bunyi sila-sila Pancasila", subtopic: "Simbol Pancasila", cognitiveLevel: "C1 Mengingat" },
        { code: "PP-A2", description: "Menunjukkan contoh sikap rukun di rumah dan sekolah", subtopic: "Hidup Rukun", cognitiveLevel: "C2 Memahami" },
        { code: "PP-A3", description: "Mengidentifikasi aturan sederhana di keluarga", subtopic: "Aturan di Rumah", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Hak dan Kewajiban, Keberagaman Budaya, serta Gotong Royong",
      cp: "Peserta didik mampu membedakan hak dan kewajiban sebagai anggota keluarga/sekolah serta menghargai keberagaman budaya Indonesia.",
      objectives: [
        { code: "PP-B1", description: "Membedakan contoh hak dan kewajiban anak di rumah dan sekolah", subtopic: "Hak & Kewajiban", cognitiveLevel: "C2 Memahami" },
        { code: "PP-B2", description: "Menerapkan sikap toleransi terhadap keberagaman budaya", subtopic: "Keberagaman Indonesia", cognitiveLevel: "C3 Menerapkan" },
        { code: "PP-B3", description: "Menjelaskan manfaat gotong royong di lingkungan sekitar", subtopic: "Gotong Royong", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Penerapan Nilai Pancasila, Musyawarah, dan Norma Masyarakat",
      cp: "Peserta didik mampu menganalisis penerapan nilai Pancasila dalam kehidupan bermasyarakat serta menyelesaikan masalah melalui musyawarah.",
      objectives: [
        { code: "PP-C1", description: "Menganalisis perilaku sehari-hari sesuai nilai sila Pancasila", subtopic: "Nilai Pancasila", cognitiveLevel: "C4 Menganalisis" },
        { code: "PP-C2", description: "Membedakan norma agama, kesopanan, kesusilaan, dan hukum", subtopic: "Macam-Macam Norma", cognitiveLevel: "C3 Menerapkan" },
        { code: "PP-C3", description: "Menerapkan prinsip musyawarah untuk mufakat", subtopic: "Musyawarah Mufakat", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Bahasa Inggris": {
    A: {
      mainTopic: "Greetings, Numbers 1-20, Colors, and Family",
      cp: "Students can recognize and use simple English greetings, numbers, colors, and family vocabulary in daily interactions.",
      objectives: [
        { code: "ENG-A1", description: "Using simple greetings like Good morning and Thank you", subtopic: "Greetings", cognitiveLevel: "C1 Mengingat" },
        { code: "ENG-A2", description: "Identifying numbers 1-20 and basic colors", subtopic: "Numbers & Colors", cognitiveLevel: "C2 Memahami" },
        { code: "ENG-A3", description: "Naming family members and classroom objects", subtopic: "Family & Objects", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Daily Activities, Food & Drinks, and Simple Present",
      cp: "Students can understand short sentences about daily routines, food preferences, and telling time in simple English.",
      objectives: [
        { code: "ENG-B1", description: "Matching daily activities with simple English verbs", subtopic: "Daily Activities", cognitiveLevel: "C2 Memahami" },
        { code: "ENG-B2", description: "Expressing likes and dislikes about food and drinks", subtopic: "Food & Drinks", cognitiveLevel: "C3 Menerapkan" },
        { code: "ENG-B3", description: "Reading short sentences about school schedules", subtopic: "Short Reading", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Short Stories, Simple Past Tense, and Describing Places",
      cp: "Students can read short functional texts, use basic past/present tense verbs, and answer comprehension questions accurately.",
      objectives: [
        { code: "ENG-C1", description: "Identifying regular/irregular verbs in simple past sentences", subtopic: "Simple Past Tense", cognitiveLevel: "C3 Menerapkan" },
        { code: "ENG-C2", description: "Understanding details in short descriptive paragraphs", subtopic: "Reading Comprehension", cognitiveLevel: "C4 Menganalisis" },
        { code: "ENG-C3", description: "Using adjectives to describe people and places", subtopic: "Describing Places", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
  },
};

/**
 * Fast Local Syllabus Retriever (Agent 1 Cache):
 * Menghilangkan 1 panggilan jaringan penuh ke Gemini pada sesi awal tanpa topik kustom,
 * sambil tetap menjaga struktur Kurikulum Merdeka Fase A/B/C yang akurat.
 */
export function getCachedSyllabus(
  grade: GradeLevel,
  subject: SubjectName
): SyllabusOutput {
  const phaseKey: "A" | "B" | "C" = grade <= 2 ? "A" : grade <= 4 ? "B" : "C";
  const preset = CURRICULUM_PRESETS[subject][phaseKey];

  return {
    grade,
    phase: getPhase(grade),
    subject,
    mainTopic: `${preset.mainTopic} (Kelas ${grade})`,
    capaianPembelajaran: preset.cp,
    learningObjectives: preset.objectives,
    ageLanguageGuidelines: getAgeGuideline(grade),
  };
}
