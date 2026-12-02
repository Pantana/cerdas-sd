import type {
  CurriculumPhase,
  GradeLevel,
  LearningObjective,
  SchoolTrack,
  SubjectName,
  SyllabusOutput,
} from "@/types/agents";

function getPhase(grade: GradeLevel): CurriculumPhase {
  if (grade <= 2) return "Fase A (Kelas 1-2)";
  if (grade <= 4) return "Fase B (Kelas 3-4)";
  return "Fase C (Kelas 5-6)";
}

function getAgeGuideline(grade: GradeLevel): string {
  if (grade <= 2) {
    return "Kalimat pendek (5-10 kata), kosakata konkret sehari-hari, 3 opsi pilihan ganda dan 3 pasangan menjodohkan.";
  }
  if (grade <= 4) {
    return "Bahasa terstruktur langkah demi langkah dengan contoh kontekstual, 4 opsi pilihan ganda dan 4 pasangan menjodohkan.";
  }
  return "Bahasa komunikatif analitis untuk penalaran sebab-akibat dan studi kasus nyata, 4 opsi pilihan ganda dan 4 pasangan menjodohkan.";
}

interface PresetTopic {
  mainTopic: string;
  cp: string;
  objectives: LearningObjective[];
}

const CURRICULUM_PRESETS: Record<SubjectName, Partial<Record<"A" | "B" | "C", PresetTopic>>> = {
  // ==========================================================================
  // MAPEL INTI (SD & MI)
  // ==========================================================================
  Matematika: {
    A: {
      mainTopic: "Bilangan Cacah, Operasi Hitung Dasar, Waktu, dan Bangun Datar",
      cp: "Peserta didik mampu membilang, memahami nilai tempat, menyelesaikan penjumlahan dan pengurangan, mengenal pola serta pengukuran sederhana, dan mengidentifikasi bangun datar di sekitar rumah.",
      objectives: [
        { code: "MTK-A1", description: "Membilang, membaca, dan membandingkan jumlah benda konkret hingga 20 atau 100", subtopic: "Membilang Bilangan", cognitiveLevel: "C1 Mengingat" },
        { code: "MTK-A2", description: "Menentukan nilai tempat puluhan dan satuan pada bilangan dua angka", subtopic: "Nilai Tempat", cognitiveLevel: "C2 Memahami" },
        { code: "MTK-A3", description: "Menghitung penjumlahan dan pengurangan bilangan cacah sederhana", subtopic: "Penjumlahan & Pengurangan", cognitiveLevel: "C2 Memahami" },
        { code: "MTK-A4", description: "Mengenal bentuk segitiga, segiempat, persegi, dan lingkaran di lingkungan sekitar", subtopic: "Bangun Datar Dasar", cognitiveLevel: "C2 Memahami" },
        { code: "MTK-A5", description: "Melanjutkan pola gambar, warna, dan bilangan berulang sederhana", subtopic: "Pola Bilangan & Gambar", cognitiveLevel: "C2 Memahami" },
        { code: "MTK-A6", description: "Membandingkan panjang, berat, dan isi benda menggunakan satuan tak baku", subtopic: "Pengukuran Tak Baku", cognitiveLevel: "C2 Memahami" },
        { code: "MTK-A7", description: "Membaca jam analog tepat dan setengah jam dalam kegiatan sehari-hari", subtopic: "Membaca Jam & Waktu", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Pecahan, Perkalian-Pembagian, Keliling-Luas, dan Pengolahan Data",
      cp: "Peserta didik mampu memodelkan pecahan senilai, menyelesaikan perkalian/pembagian, menentukan faktor-kelipatan, menghitung keliling dan luas bangun datar, serta membaca piktogram dan diagram batang.",
      objectives: [
        { code: "MTK-B1", description: "Mengenal, membandingkan, dan menentukan pecahan senilai sederhana", subtopic: "Pecahan Sederhana & Senilai", cognitiveLevel: "C2 Memahami" },
        { code: "MTK-B2", description: "Menyelesaikan perkalian dan pembagian bersusun bilangan cacah", subtopic: "Perkalian & Pembagian", cognitiveLevel: "C3 Menerapkan" },
        { code: "MTK-B3", description: "Menentukan faktor, kelipatan bilangan, serta dasar KPK dan FPB", subtopic: "Faktor & Kelipatan", cognitiveLevel: "C3 Menerapkan" },
        { code: "MTK-B4", description: "Menghitung keliling dan luas persegi serta persegi panjang", subtopic: "Keliling & Luas Bangun", cognitiveLevel: "C3 Menerapkan" },
        { code: "MTK-B5", description: "Mengidentifikasi jenis sudut lancip, siku-siku, tumpul, dan ciri bangun datar", subtopic: "Sudut & Ciri Bangun", cognitiveLevel: "C2 Memahami" },
        { code: "MTK-B6", description: "Mengonversi satuan panjang (cm, m), berat (g, kg), dan waktu (jam, menit)", subtopic: "Satuan Panjang, Berat, Waktu", cognitiveLevel: "C3 Menerapkan" },
        { code: "MTK-B7", description: "Membaca dan menafsirkan data pada tabel, piktogram, dan diagram batang", subtopic: "Piktogram & Diagram Batang", cognitiveLevel: "C3 Menerapkan" },
        { code: "MTK-B8", description: "Menyelesaikan soal cerita operasi hitung campuran dalam kehidupan sehari-hari", subtopic: "Soal Cerita Operasi Hitung", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Pecahan-Desimal, Rasio, Bangun Ruang, Kecepatan, dan Statistika Dasar",
      cp: "Peserta didik mampu menyelesaikan operasi pecahan/desimal/persen, KPK-FPB, luas gabungan dan volume bangun ruang, rasio serta kecepatan, dan menganalisis mean, median, modus.",
      objectives: [
        { code: "MTK-C1", description: "Menyelesaikan penjumlahan, pengurangan, perkalian, dan pembagian pecahan serta desimal", subtopic: "Operasi Pecahan & Desimal", cognitiveLevel: "C3 Menerapkan" },
        { code: "MTK-C2", description: "Menghitung persen, diskon sederhana, skala peta, dan perbandingan rasio", subtopic: "Persen, Skala & Rasio", cognitiveLevel: "C3 Menerapkan" },
        { code: "MTK-C3", description: "Memecahkan soal cerita kehidupan nyata menggunakan KPK dan FPB", subtopic: "Soal Cerita KPK & FPB", cognitiveLevel: "C4 Menganalisis" },
        { code: "MTK-C4", description: "Menghitung luas dan keliling gabungan bangun datar termasuk lingkaran", subtopic: "Luas & Keliling Gabungan", cognitiveLevel: "C3 Menerapkan" },
        { code: "MTK-C5", description: "Menghitung volume serta mengenali jaring-jaring kubus, balok, dan prisma", subtopic: "Volume & Jaring Bangun Ruang", cognitiveLevel: "C3 Menerapkan" },
        { code: "MTK-C6", description: "Menghitung rata-rata (mean), median, dan modus dari sekumpulan data", subtopic: "Mean, Median & Modus", cognitiveLevel: "C4 Menganalisis" },
        { code: "MTK-C7", description: "Menyelesaikan masalah hubungan kecepatan, jarak tempuh, dan waktu", subtopic: "Kecepatan, Jarak & Waktu", cognitiveLevel: "C4 Menganalisis" },
        { code: "MTK-C8", description: "Menentukan letak titik koordinat sederhana serta simetri lipat dan putar", subtopic: "Koordinat & Simetri", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
  },
  "Bahasa Indonesia": {
    A: {
      mainTopic: "Membaca Kalimat Sederhana, Suku Kata, Kosakata, dan Tanda Baca Dasar",
      cp: "Peserta didik mampu memahami cerita pendek, mengeja suku kata, menggunakan huruf kapital dan tanda titik/tanya, serta membedakan kosakata sehari-hari.",
      objectives: [
        { code: "BIN-A1", description: "Memahami informasi pokok dari teks cerita pendek kegiatan sehari-hari", subtopic: "Memahami Cerita Pendek", cognitiveLevel: "C2 Memahami" },
        { code: "BIN-A2", description: "Menggunakan huruf kapital di awal kalimat dan penulisan nama orang", subtopic: "Huruf Kapital & Tanda Titik", cognitiveLevel: "C2 Memahami" },
        { code: "BIN-A3", description: "Memisahkan dan merangkai suku kata menjadi kata bermakna", subtopic: "Suku Kata & Ejaan Dasar", cognitiveLevel: "C1 Mengingat" },
        { code: "BIN-A4", description: "Mengenal kata benda, kata kerja, dan kata sifat di sekitar rumah/sekolah", subtopic: "Kosakata Dasar", cognitiveLevel: "C2 Memahami" },
        { code: "BIN-A5", description: "Membedakan kalimat berita, kalimat tanya, dan kalimat perintah sederhana", subtopic: "Kalimat Tanya & Perintah", cognitiveLevel: "C2 Memahami" },
        { code: "BIN-A6", description: "Menyusun kalimat sederhana untuk mendeskripsikan gambar atau anggota keluarga", subtopic: "Deskripsi Gambar & Keluarga", cognitiveLevel: "C2 Memahami" },
        { code: "BIN-A7", description: "Menemukan pesan baik atau nasihat dari dongeng pendek anak", subtopic: "Pesan Cerita Anak", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Ide Pokok, Kalimat Efektif, Imbuhan, Teks Petunjuk, dan Unsur Cerita",
      cp: "Peserta didik mampu menemukan ide pokok paragraf, menyusun kalimat efektif berpola SPOK, memahami sinonim/antonim/imbuhan, membaca teks petunjuk, serta mengidentifikasi unsur cerita.",
      objectives: [
        { code: "BIN-B1", description: "Menentukan ide pokok, kalimat utama, dan kalimat penjelas paragraf", subtopic: "Ide Pokok & Kalimat Utama", cognitiveLevel: "C2 Memahami" },
        { code: "BIN-B2", description: "Menyusun kalimat efektif dan mengenali unsur SPOK dasar", subtopic: "Kalimat Efektif & SPOK", cognitiveLevel: "C3 Menerapkan" },
        { code: "BIN-B3", description: "Menentukan sinonim, antonim, serta makna kata berimbuhan me- dan ber-", subtopic: "Sinonim, Antonim & Imbuhan", cognitiveLevel: "C3 Menerapkan" },
        { code: "BIN-B4", description: "Menggunakan tanda baca koma, tanda petik dialog, dan tanda seru dengan tepat", subtopic: "Tanda Baca & Dialog", cognitiveLevel: "C3 Menerapkan" },
        { code: "BIN-B5", description: "Memahami urutan langkah pada teks petunjuk atau prosedur sederhana", subtopic: "Teks Petunjuk / Prosedur", cognitiveLevel: "C3 Menerapkan" },
        { code: "BIN-B6", description: "Mengidentifikasi tokoh, watak, latar, dan amanat dalam cerita fiksi", subtopic: "Unsur Intrinsik Cerita", cognitiveLevel: "C3 Menerapkan" },
        { code: "BIN-B7", description: "Membuat ringkasan singkat dan menjawab pertanyaan ADIKSIMBA dari bacaan", subtopic: "Ringkasan & ADIKSIMBA", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Teks Eksplanasi, Fakta vs Opini, Majas, Pidato, Surat, dan EYD",
      cp: "Peserta didik mampu membedakan fakta dan opini, menganalisis teks eksplanasi dan informasi tersirat, mengenali majas/peribahasa, serta menerapkan ejaan baku dan teks fungsional.",
      objectives: [
        { code: "BIN-C1", description: "Membedakan kalimat fakta dan kalimat opini dalam teks berita atau artikel", subtopic: "Fakta & Opini", cognitiveLevel: "C4 Menganalisis" },
        { code: "BIN-C2", description: "Menganalisis struktur pernyataan umum, deretan penjelas, dan simpulan teks eksplanasi", subtopic: "Teks Eksplanasi Ilmiah", cognitiveLevel: "C4 Menganalisis" },
        { code: "BIN-C3", description: "Menyimpulkan isi tersurat, informasi tersirat, dan amanat teks panjang", subtopic: "Simpulan & Makna Tersirat", cognitiveLevel: "C4 Menganalisis" },
        { code: "BIN-C4", description: "Memahami makna majas (metafora, personifikasi, hiperbola) dan peribahasa", subtopic: "Majas & Peribahasa", cognitiveLevel: "C3 Menerapkan" },
        { code: "BIN-C5", description: "Menggunakan kata baku (EYD), kata serapan, dan konjungsi antarkalimat dengan tepat", subtopic: "Kata Baku & Konjungsi", cognitiveLevel: "C3 Menerapkan" },
        { code: "BIN-C6", description: "Mengidentifikasi bagian teks pidato persuasif serta perbedaan surat resmi dan pribadi", subtopic: "Pidato & Surat Resmi", cognitiveLevel: "C3 Menerapkan" },
        { code: "BIN-C7", description: "Melengkapi isian formulir pendaftaran, kuitansi, dan daftar riwayat hidup", subtopic: "Formulir & Daftar Riwayat", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
  },
  IPAS: {
    A: {
      mainTopic: "Pengenalan Panca Indra, Hewan, Tumbuhan, Benda, Cuaca, dan Lingkungan Sehat",
      cp: "Peserta didik mengenal secara ringan fungsi panca indra, ciri hewan dan tumbuhan sekitar, sifat benda, perubahan siang-malam dan cuaca, serta menjaga lingkungan sehat.",
      objectives: [
        { code: "IPAS-A1", description: "Mengenal fungsi panca indra manusia dan cara merawat kesehatan tubuh", subtopic: "Panca Indra & Tubuh", cognitiveLevel: "C1 Mengingat" },
        { code: "IPAS-A2", description: "Mengidentifikasi ciri tubuh, makanan, dan tempat hidup hewan di sekitar", subtopic: "Ciri & Habitat Hewan", cognitiveLevel: "C2 Memahami" },
        { code: "IPAS-A3", description: "Mengenal bagian utama tumbuhan dan kebutuhan air serta cahaya untuk tumbuh", subtopic: "Pertumbuhan Tumbuhan", cognitiveLevel: "C2 Memahami" },
        { code: "IPAS-A4", description: "Membedakan benda padat dan cair berdasarkan bentuk dan kegunaannya", subtopic: "Benda di Sekitar", cognitiveLevel: "C2 Memahami" },
        { code: "IPAS-A5", description: "Membedakan ciri waktu siang-malam serta jenis cuaca cerah, berawan, dan hujan", subtopic: "Siang-Malam & Cuaca", cognitiveLevel: "C2 Memahami" },
        { code: "IPAS-A6", description: "Mengenal peran anggota keluarga serta arah denah rumah dan sekolah", subtopic: "Keluarga & Denah", cognitiveLevel: "C2 Memahami" },
        { code: "IPAS-A7", description: "Menunjukkan kebiasaan merawat kebersihan rumah, sekolah, dan lingkungan", subtopic: "Lingkungan Sehat", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Tumbuhan, Metamorfosis, Wujud Zat, Gaya, Energi, dan Keragaman Daerah",
      cp: "Peserta didik mampu menjelaskan bagian tumbuhan dan fotosintesis, daur hidup hewan, perubahan wujud zat, gaya dan energi, serta kearifan lokal dan kegiatan ekonomi.",
      objectives: [
        { code: "IPAS-B1", description: "Menjelaskan fungsi akar, batang, daun, bunga, dan proses fotosintesis", subtopic: "Bagian Tumbuhan & Fotosintesis", cognitiveLevel: "C2 Memahami" },
        { code: "IPAS-B2", description: "Membedakan daur hidup hewan dengan metamorfosis sempurna dan tidak sempurna", subtopic: "Metamorfosis Hewan", cognitiveLevel: "C2 Memahami" },
        { code: "IPAS-B3", description: "Mengidentifikasi mencair, membeku, menguap, mengembun, dan menyublim", subtopic: "Perubahan Wujud Zat", cognitiveLevel: "C3 Menerapkan" },
        { code: "IPAS-B4", description: "Menjelaskan pengaruh gaya otot, gesek, magnet, pegas, dan gravitasi pada benda", subtopic: "Gaya & Gerak Benda", cognitiveLevel: "C3 Menerapkan" },
        { code: "IPAS-B5", description: "Menjelaskan perubahan bentuk energi dan sumber energi alternatif sehari-hari", subtopic: "Transformasi Energi", cognitiveLevel: "C3 Menerapkan" },
        { code: "IPAS-B6", description: "Mengenal bentang alam, kearifan lokal, dan keragaman budaya daerah", subtopic: "Bentang Alam & Kearifan Lokal", cognitiveLevel: "C2 Memahami" },
        { code: "IPAS-B7", description: "Membedakan kegiatan produksi, distribusi, dan konsumsi serta jenis pekerjaan", subtopic: "Kegiatan Ekonomi", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Ekosistem, Siklus Air, Sistem Organ, Listrik-Cahaya, Tata Surya, dan Sejarah",
      cp: "Peserta didik mampu menganalisis rantai makanan, siklus air, sistem organ manusia, listrik/cahaya/bunyi, tata surya, serta kondisi geografis dan sejarah perjuangan Indonesia.",
      objectives: [
        { code: "IPAS-C1", description: "Menganalisis peran produsen, konsumen, pengurai, dan keseimbangan jaring makanan", subtopic: "Rantai & Jaring Makanan", cognitiveLevel: "C4 Menganalisis" },
        { code: "IPAS-C2", description: "Menjelaskan tahapan evaporasi, kondensasi, presipitasi, dan dampak perilaku manusia", subtopic: "Siklus Air & Konservasi", cognitiveLevel: "C3 Menerapkan" },
        { code: "IPAS-C3", description: "Menjelaskan fungsi organ pernapasan dan pencernaan manusia serta cara menjaganya", subtopic: "Pernapasan & Pencernaan", cognitiveLevel: "C3 Menerapkan" },
        { code: "IPAS-C4", description: "Menjelaskan fungsi rangka, sendi, otot, dan sistem peredaran darah manusia", subtopic: "Rangka & Peredaran Darah", cognitiveLevel: "C3 Menerapkan" },
        { code: "IPAS-C5", description: "Menganalisis rangkaian listrik seri-paralel serta sifat cahaya dan bunyi", subtopic: "Listrik, Cahaya & Bunyi", cognitiveLevel: "C4 Menganalisis" },
        { code: "IPAS-C6", description: "Menjelaskan ciri planet tata surya serta akibat rotasi dan revolusi Bumi", subtopic: "Tata Surya & Gerak Bumi", cognitiveLevel: "C3 Menerapkan" },
        { code: "IPAS-C7", description: "Menganalisis letak geografis Indonesia dan makna perjuangan kemerdekaan", subtopic: "Geografi & Sejarah Indonesia", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Pendidikan Pancasila": {
    A: {
      mainTopic: "Simbol Pancasila, Hidup Rukun, Aturan Rumah, Identitas, dan Simbol Negara",
      cp: "Peserta didik mampu mengenal lambang dan bunyi sila Pancasila, mematuhi aturan keluarga/sekolah, mengenal identitas diri, bekerja sama, dan mengenal simbol negara.",
      objectives: [
        { code: "PP-A1", description: "Mengenal lambang dan bunyi sila pertama hingga kelima Pancasila", subtopic: "Simbol & Bunyi Pancasila", cognitiveLevel: "C1 Mengingat" },
        { code: "PP-A2", description: "Menunjukkan contoh sikap hidup rukun di rumah dan bersama teman sekolah", subtopic: "Hidup Rukun", cognitiveLevel: "C2 Memahami" },
        { code: "PP-A3", description: "Mengidentifikasi aturan dan tata tertib sederhana di rumah dan kelas", subtopic: "Aturan Rumah & Sekolah", cognitiveLevel: "C2 Memahami" },
        { code: "PP-A4", description: "Mengenal identitas diri, hobi, dan menghargai perbedaan ciri fisik teman", subtopic: "Identitas Diri & Teman", cognitiveLevel: "C2 Memahami" },
        { code: "PP-A5", description: "Menunjukkan contoh kerja sama dan saling membantu dalam tugas bersama", subtopic: "Kerja Sama Sederhana", cognitiveLevel: "C2 Memahami" },
        { code: "PP-A6", description: "Mengenal Bendera Merah Putih, lagu Indonesia Raya, dan Garuda Pancasila", subtopic: "Simbol Negara Indonesia", cognitiveLevel: "C1 Mengingat" },
        { code: "PP-A7", description: "Membiasakan ucapan terima kasih, maaf, tolong, serta sikap jujur", subtopic: "Sopan Santun & Jujur", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Hak & Kewajiban, Bhinneka Tunggal Ika, Gotong Royong, dan Musyawarah Kelas",
      cp: "Peserta didik mampu membedakan hak dan kewajiban, menerapkan sikap toleransi keberagaman budaya, bergotong royong, bermusyawarah, serta mematuhi norma sekolah.",
      objectives: [
        { code: "PP-B1", description: "Membedakan contoh hak dan kewajiban anak di rumah dan di sekolah", subtopic: "Hak & Kewajiban Anak", cognitiveLevel: "C2 Memahami" },
        { code: "PP-B2", description: "Menjelaskan makna semboyan Bhinneka Tunggal Ika dalam kehidupan sehari-hari", subtopic: "Bhinneka Tunggal Ika", cognitiveLevel: "C2 Memahami" },
        { code: "PP-B3", description: "Menghargai keberagaman suku, bahasa daerah, rumah adat, dan tarian Nusantara", subtopic: "Keberagaman Budaya", cognitiveLevel: "C3 Menerapkan" },
        { code: "PP-B4", description: "Menjelaskan manfaat dan contoh nyata gotong royong di lingkungan sekitar", subtopic: "Gotong Royong", cognitiveLevel: "C3 Menerapkan" },
        { code: "PP-B5", description: "Menerapkan tata cara musyawarah sederhana untuk mengambil keputusan kelas", subtopic: "Musyawarah di Kelas", cognitiveLevel: "C3 Menerapkan" },
        { code: "PP-B6", description: "Mematuhi norma dan aturan tertulis maupun tidak tertulis di sekolah", subtopic: "Norma & Aturan Sekolah", cognitiveLevel: "C2 Memahami" },
        { code: "PP-B7", description: "Mengaitkan tindakan sehari-hari dengan nilai tiap sila Pancasila", subtopic: "Nilai Pancasila Harian", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Penerapan Sila Pancasila, 4 Norma, Musyawarah, Sejarah Perumusan, dan NKRI",
      cp: "Peserta didik mampu menganalisis penerapan Pancasila, membedakan empat norma masyarakat, menerapkan musyawarah mufakat, memahami sejarah perumusan Pancasila, serta menjaga persatuan NKRI.",
      objectives: [
        { code: "PP-C1", description: "Menganalisis studi kasus perilaku masyarakat sesuai nilai sila 1 sampai 5", subtopic: "Penerapan Sila 1-5", cognitiveLevel: "C4 Menganalisis" },
        { code: "PP-C2", description: "Membedakan norma agama, kesopanan, kesusilaan, dan hukum beserta sanksinya", subtopic: "Macam-Macam Norma", cognitiveLevel: "C3 Menerapkan" },
        { code: "PP-C3", description: "Menerapkan prinsip musyawarah mufakat, menghargai suara terbanyak, dan demokrasi", subtopic: "Musyawarah & Demokrasi", cognitiveLevel: "C4 Menganalisis" },
        { code: "PP-C4", description: "Menjelaskan sejarah perumusan Pancasila (BPUPKI, Panitia Sembilan, 1 Juni)", subtopic: "Sejarah Perumusan Pancasila", cognitiveLevel: "C3 Menerapkan" },
        { code: "PP-C5", description: "Menganalisis sikap menjaga persatuan dan keutuhan wilayah NKRI di era modern", subtopic: "Persatuan & Keutuhan NKRI", cognitiveLevel: "C4 Menganalisis" },
        { code: "PP-C6", description: "Menyeimbangkan pelaksanaan hak dan kewajiban sebagai warga negara Indonesia", subtopic: "Hak & Kewajiban Warga Negara", cognitiveLevel: "C3 Menerapkan" },
        { code: "PP-C7", description: "Menunjukkan wujud bela negara pelajar dan sikap bangga memakai produk dalam negeri", subtopic: "Bela Negara & Cinta Produk RI", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
  },
  "Bahasa Inggris": {
    A: {
      mainTopic: "Pengenalan Greetings, Numbers, Colors, Family, Classroom, Animals, dan Body Parts",
      cp: "Students can recognize and use simple English greetings, numbers 1-20, colors, family members, classroom objects, animals/fruits, and body parts.",
      objectives: [
        { code: "ENG-A1", description: "Using simple greetings and polite phrases like Good morning and Thank you", subtopic: "Greetings & Partings", cognitiveLevel: "C1 Mengingat" },
        { code: "ENG-A2", description: "Counting, reading, and spelling numbers 1 to 20 in English", subtopic: "Numbers 1 to 20", cognitiveLevel: "C2 Memahami" },
        { code: "ENG-A3", description: "Identifying basic colors and simple shapes around the classroom", subtopic: "Colors & Shapes", cognitiveLevel: "C1 Mengingat" },
        { code: "ENG-A4", description: "Naming core family members such as father, mother, brother, and sister", subtopic: "Family Members", cognitiveLevel: "C2 Memahami" },
        { code: "ENG-A5", description: "Identifying classroom objects using This is and That is", subtopic: "Classroom Objects", cognitiveLevel: "C2 Memahami" },
        { code: "ENG-A6", description: "Recognizing common animals and fruits vocabulary with simple pictures", subtopic: "Animals & Fruits", cognitiveLevel: "C2 Memahami" },
        { code: "ENG-A7", description: "Naming parts of the body and simple actions like touch and point", subtopic: "Parts of the Body", cognitiveLevel: "C1 Mengingat" },
      ],
    },
    B: {
      mainTopic: "Daily Routines, Food, Time, House Rooms, Weather, Hobbies, and Present Tense",
      cp: "Students can understand and build simple sentences about daily activities, food preferences, time/days, rooms with prepositions, clothes/weather, hobbies, and simple present.",
      objectives: [
        { code: "ENG-B1", description: "Matching and describing daily routines with simple English verbs", subtopic: "Daily Activities", cognitiveLevel: "C2 Memahami" },
        { code: "ENG-B2", description: "Expressing likes and dislikes about food and drinks", subtopic: "Food & Drinks", cognitiveLevel: "C3 Menerapkan" },
        { code: "ENG-B3", description: "Telling time (o'clock, half past) and reading school day schedules", subtopic: "Telling Time & Days", cognitiveLevel: "C3 Menerapkan" },
        { code: "ENG-B4", description: "Naming rooms in the house and using prepositions in, on, under, next to", subtopic: "Rooms & Prepositions", cognitiveLevel: "C3 Menerapkan" },
        { code: "ENG-B5", description: "Identifying vocabulary for clothes and weather conditions", subtopic: "Clothes & Weather", cognitiveLevel: "C2 Memahami" },
        { code: "ENG-B6", description: "Talking about hobbies, sports, and abilities using can/can't", subtopic: "Hobbies & Abilities", cognitiveLevel: "C3 Menerapkan" },
        { code: "ENG-B7", description: "Completing simple present sentences with correct verb forms (s/es)", subtopic: "Simple Present Tense", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Past Tense, Adjectives, Reading, Directions, Comparisons, and Future Plans",
      cp: "Students can use past/future tenses, comparative adjectives, give simple directions, and analyze short stories and functional texts accurately.",
      objectives: [
        { code: "ENG-C1", description: "Using regular and irregular verbs accurately in Simple Past Tense", subtopic: "Simple Past Tense", cognitiveLevel: "C3 Menerapkan" },
        { code: "ENG-C2", description: "Describing people, animals, and places with appropriate adjectives", subtopic: "Describing People & Places", cognitiveLevel: "C3 Menerapkan" },
        { code: "ENG-C3", description: "Answering explicit and implicit questions from short narrative texts", subtopic: "Reading Comprehension", cognitiveLevel: "C4 Menganalisis" },
        { code: "ENG-C4", description: "Naming public places and understanding simple directions (turn left/right)", subtopic: "Public Places & Directions", cognitiveLevel: "C3 Menerapkan" },
        { code: "ENG-C5", description: "Comparing objects using comparative (-er/more) and superlative (-est/most)", subtopic: "Comparative & Superlative", cognitiveLevel: "C3 Menerapkan" },
        { code: "ENG-C6", description: "Expressing future holiday or study plans using will and be going to", subtopic: "Future Plans (will/going to)", cognitiveLevel: "C3 Menerapkan" },
        { code: "ENG-C7", description: "Interpreting short functional texts such as notices, invitations, and timetables", subtopic: "Functional Texts", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },

  // ==========================================================================
  // PJOK (SD & MI)
  // ==========================================================================
  PJOK: {
    A: {
      mainTopic: "Gerak Dasar Lokomotor, Non-Lokomotor, Manipulatif, dan Kebersihan Diri",
      cp: "Peserta didik mampu membedakan gerak lokomotor, non-lokomotor, dan manipulatif sederhana, menjaga keseimbangan tubuh, serta menerapkan kebiasaan hidup bersih dan sehat.",
      objectives: [
        { code: "PJOK-A1", description: "Mengenal contoh gerak lokomotor (berjalan, berlari, melompat) dalam permainan", subtopic: "Gerak Lokomotor", cognitiveLevel: "C1 Mengingat" },
        { code: "PJOK-A2", description: "Mengenal contoh gerak non-lokomotor (membungkuk, memutar, mengayun di tempat)", subtopic: "Gerak Non-Lokomotor", cognitiveLevel: "C2 Memahami" },
        { code: "PJOK-A3", description: "Mengenal contoh gerak manipulatif (melempar, menangkap, menendang bola)", subtopic: "Gerak Manipulatif", cognitiveLevel: "C2 Memahami" },
        { code: "PJOK-A4", description: "Memahami pentingnya pemanasan, keseimbangan tubuh, dan menjaga kebersihan gigi/tangan", subtopic: "Keseimbangan & Kebersihan Diri", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Permainan Bola, Senam Lantai Dasar, Atletik, Keselamatan Air, dan Gizi Seimbang",
      cp: "Peserta didik mampu memahami variasi gerak permainan bola kecil/besar, senam lantai dan gerak berirama dasar, keselamatan di kolam renang, serta pola makan bergizi seimbang.",
      objectives: [
        { code: "PJOK-B1", description: "Menjelaskan variasi gerak melempar, menangkap, dan menendang pada permainan kasti/sepak bola", subtopic: "Permainan Bola Besar & Kecil", cognitiveLevel: "C2 Memahami" },
        { code: "PJOK-B2", description: "Memahami gerakan senam lantai dasar (berguling depan, sikap lilin, keseimbangan) dan keselamatan matras", subtopic: "Senam Lantai & Irama", cognitiveLevel: "C3 Menerapkan" },
        { code: "PJOK-B3", description: "Menjelaskan aturan keselamatan di air serta latihan daya tahan dan kelenturan tubuh", subtopic: "Keselamatan Air & Kebugaran", cognitiveLevel: "C2 Memahami" },
        { code: "PJOK-B4", description: "Mengidentifikasi makanan bergizi seimbang, manfaat istirahat, dan pencegahan cedera ringan", subtopic: "Gizi Seimbang & Hidup Sehat", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Kombinasi Gerak Olahraga, Kebugaran Jasmani, Pencak Silat, P3K, dan Kesehatan Diri",
      cp: "Peserta didik mampu menganalisis kombinasi teknik dasar permainan olahraga, unsur kebugaran jasmani, gerak dasar bela diri pencak silat, pertolongan pertama cedera ringan, serta pemeliharaan kesehatan diri.",
      objectives: [
        { code: "PJOK-C1", description: "Menganalisis kombinasi gerak lokomotor, non-lokomotor, dan manipulatif pada sepak bola, bola voli, atau bulu tangkis", subtopic: "Kombinasi Permainan Olahraga", cognitiveLevel: "C3 Menerapkan" },
        { code: "PJOK-C2", description: "Mengenal gerak dasar kuda-kuda, pukulan, dan tangkisan dalam pencak silat serta sportivitas", subtopic: "Gerak Dasar Pencak Silat", cognitiveLevel: "C2 Memahami" },
        { code: "PJOK-C3", description: "Menjelaskan komponen kebugaran jasmani (kekuatan, daya tahan, kelenturan, kecepatan) dan cara melatihnya", subtopic: "Kebugaran Jasmani", cognitiveLevel: "C3 Menerapkan" },
        { code: "PJOK-C4", description: "Menerapkan langkah P3K cedera ringan, bahaya rokok, dan kebersihan diri masa pubertas", subtopic: "P3K & Kesehatan Remaja Awal", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },

  // ==========================================================================
  // KESENIAN - 4 CABANG TERPISAH (SD & MI)
  // ==========================================================================
  "Seni Rupa": {
    A: {
      mainTopic: "Garis, Bentuk Dasar, Warna Primer, Menggambar Ekspresif, dan Kolase",
      cp: "Peserta didik mampu mengenali unsur rupa dasar (garis, bentuk, warna primer) serta memahami cara membuat gambar ekspresif dan karya tempel sederhana.",
      objectives: [
        { code: "SR-A1", description: "Mengenal macam garis (lurus, lengkung, zigzag, gelombang) dan bentuk dasar", subtopic: "Garis & Bentuk Dasar", cognitiveLevel: "C1 Mengingat" },
        { code: "SR-A2", description: "Mengenal tiga warna primer (merah, kuning, biru) pada benda sekitar", subtopic: "Warna Primer", cognitiveLevel: "C1 Mengingat" },
        { code: "SR-A3", description: "Membedakan alat gambar (pensil warna, krayon, spidol) dan teknik kolase gunting-tempel", subtopic: "Alat Gambar & Kolase", cognitiveLevel: "C2 Memahami" },
        { code: "SR-A4", description: "Mengenal karya 2 dimensi (gambar/lukisan) dan 3 dimensi (plastisin/lipat kertas)", subtopic: "Karya 2D & 3D Dasar", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Warna Sekunder, Tekstur, Komposisi, Prinsip Pola, dan Kriya Daur Ulang",
      cp: "Peserta didik mampu memahami pencampuran warna sekunder, jenis tekstur nyata/semu, komposisi keseimbangan, serta pembuatan karya kriya sederhana dari bahan sekitar.",
      objectives: [
        { code: "SR-B1", description: "Menentukan hasil pencampuran warna primer menjadi warna sekunder (hijau, oranye, ungu)", subtopic: "Warna Sekunder", cognitiveLevel: "C2 Memahami" },
        { code: "SR-B2", description: "Membedakan tekstur kasar, halus, licin serta tekstur nyata dan semu pada karya rupa", subtopic: "Tekstur & Permukaan", cognitiveLevel: "C2 Memahami" },
        { code: "SR-B3", description: "Menerapkan pola pengulangan (ritme) dan keseimbangan sederhana dalam menggambar", subtopic: "Pola & Komposisi", cognitiveLevel: "C3 Menerapkan" },
        { code: "SR-B4", description: "Memahami pemanfaatan bahan bekas/alam untuk karya kriya dan mozaik 3D", subtopic: "Kriya & Bahan Daur Ulang", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Ragam Hias Nusantara, Ritme & Keseimbangan, Perspektif, dan Anyaman/Makrame",
      cp: "Peserta didik mampu menganalisis unsur dan prinsip seni rupa pada ragam hias Nusantara, teknik anyaman/makrame, proporsi dan perspektif dasar, serta apresiasi karya seni.",
      objectives: [
        { code: "SR-C1", description: "Mengidentifikasi motif ragam hias flora, fauna, geometris, dan figuratif Nusantara", subtopic: "Ragam Hias Nusantara", cognitiveLevel: "C3 Menerapkan" },
        { code: "SR-C2", description: "Menganalisis prinsip keseimbangan simetris/asimetris, proporsi, dan kontras warna", subtopic: "Prinsip Desain & Kontras", cognitiveLevel: "C4 Menganalisis" },
        { code: "SR-C3", description: "Memahami teknik dasar anyaman (tunggal/ganda), simpul makrame, dan batik sederhana", subtopic: "Anyaman & Kriya Tradisional", cognitiveLevel: "C3 Menerapkan" },
        { code: "SR-C4", description: "Menjelaskan cara mengapresiasi karya seni rupa dan makna poster/ilustrasi visual", subtopic: "Apresiasi & Ilustrasi", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Seni Musik": {
    A: {
      mainTopic: "Sumber Bunyi, Tempo Cepat-Lambat, Ketukan Sederhana, dan Lagu Anak",
      cp: "Peserta didik mampu membedakan bunyi alam dan bunyi buatan, mengenali tempo cepat-lambat, mengikuti ketukan sederhana, dan mengenal lagu anak Indonesia.",
      objectives: [
        { code: "SM-A1", description: "Membedakan bunyi alam (hujan, burung, angin) dan bunyi buatan (tepuk tangan, gendang, peluit)", subtopic: "Sumber Bunyi", cognitiveLevel: "C1 Mengingat" },
        { code: "SM-A2", description: "Membedakan tempo cepat dan tempo lambat serta suara keras dan pelan", subtopic: "Tempo & Kuat-Lemah Bunyi", cognitiveLevel: "C2 Memahami" },
        { code: "SM-A3", description: "Mengenal pola ketukan teratur dan menyanyikan lagu anak sederhana dengan ceria", subtopic: "Ketukan & Lagu Anak", cognitiveLevel: "C2 Memahami" },
        { code: "SM-A4", description: "Mengenal contoh alat musik sederhana yang dipukul, ditiup, atau dipetik", subtopic: "Cara Memainkan Alat Musik", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Tinggi-Rendah Nada, Birama, Alat Musik Ritmis-Melodis, dan Lagu Daerah",
      cp: "Peserta didik mampu memahami tinggi-rendah nada, pola birama 2/4, 3/4, dan 4/4, membedakan alat musik ritmis dan melodis, serta mengenal lagu daerah dan wajib nasional.",
      objectives: [
        { code: "SM-B1", description: "Membaca urutan notasi angka dasar (1=do sampai 7=si) dan membedakan tinggi-rendah nada", subtopic: "Notasi Angka & Nada", cognitiveLevel: "C2 Memahami" },
        { code: "SM-B2", description: "Mengidentifikasi pola birama 2/4, 3/4, dan 4/4 pada lagu anak dan daerah", subtopic: "Birama & Pola Irama", cognitiveLevel: "C3 Menerapkan" },
        { code: "SM-B3", description: "Membedakan alat musik ritmis (gendang, marakas, triangle) dan melodis (pianika, angklung, rekorder)", subtopic: "Alat Musik Ritmis & Melodis", cognitiveLevel: "C2 Memahami" },
        { code: "SM-B4", description: "Mengenal asal daerah dan makna sederhana lagu daerah serta lagu wajib nasional", subtopic: "Lagu Daerah & Nasional", cognitiveLevel: "C2 Memahami" },
      ],
    },
    C: {
      mainTopic: "Tangga Nada Diatonis-Pentatonis, Dinamika, Alat Musik Nusantara, dan Ansambel",
      cp: "Peserta didik mampu menganalisis tangga nada mayor/minor dan pentatonis, tanda dinamika dan tempo, klasifikasi alat musik tradisional Nusantara, serta harmoni ansambel sederhana.",
      objectives: [
        { code: "SM-C1", description: "Membedakan ciri tangga nada diatonis mayor (riang), minor (khidmat/sedih), dan pentatonis (slendro/pelog)", subtopic: "Tangga Nada Mayor, Minor & Pentatonis", cognitiveLevel: "C3 Menerapkan" },
        { code: "SM-C2", description: "Mengidentifikasi istilah dinamika (forte, piano, crescendo) dan tempo (allegro, andante, moderato)", subtopic: "Tanda Dinamika & Tempo", cognitiveLevel: "C3 Menerapkan" },
        { code: "SM-C3", description: "Mengklarifikasi alat musik tradisional Nusantara (angklung, sasando, kolintang, gamelan, tifa) dan cara mainnya", subtopic: "Alat Musik Tradisional Nusantara", cognitiveLevel: "C3 Menerapkan" },
        { code: "SM-C4", description: "Memahami peran kelompok alat musik dalam pertunjukan ansambel sejenis dan campuran", subtopic: "Ansambel & Harmoni", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Seni Tari": {
    A: {
      mainTopic: "Gerak Tubuh Meniru Alam, Arah Gerak Dasar, dan Ekspresi Tari",
      cp: "Peserta didik mampu mengenali gerak kepala, tangan, dan kaki meniru alam atau hewan, arah gerak dasar, serta ekspresi wajah ceria saat menari.",
      objectives: [
        { code: "ST-A1", description: "Mengenal gerak tari sederhana yang meniru hewan (kupu-kupu, kelinci) dan alam (pohon tertiup angin)", subtopic: "Gerak Meniru Alam & Hewan", cognitiveLevel: "C1 Mengingat" },
        { code: "ST-A2", description: "Mengidentifikasi gerak bagian tubuh (kepala, tangan, kaki) secara terkoordinasi", subtopic: "Gerak Anggota Tubuh", cognitiveLevel: "C2 Memahami" },
        { code: "ST-A3", description: "Membedakan arah gerak maju, mundur, ke kanan, ke kiri, serta level tinggi-rendah", subtopic: "Arah & Level Gerak", cognitiveLevel: "C2 Memahami" },
        { code: "ST-A4", description: "Menunjukkan kesesuaian ekspresi wajah dan iringan tepuk tangan dengan gerak tari", subtopic: "Ekspresi & Iringan Dasar", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Unsur Ruang-Waktu-Tenaga, Properti Tari, dan Tari Daerah Nusantara",
      cp: "Peserta didik mampu memahami unsur utama tari (ruang, waktu, tenaga), penggunaan properti dan kostum tari, serta mengenali beberapa tari tradisional daerah Indonesia.",
      objectives: [
        { code: "ST-B1", description: "Menjelaskan perbedaan unsur ruang (luas/sempit), waktu (cepat/lambat), dan tenaga (kuat/lemah) dalam tari", subtopic: "Ruang, Waktu & Tenaga", cognitiveLevel: "C2 Memahami" },
        { code: "ST-B2", description: "Mengidentifikasi properti khas tari daerah (piring, kipas, selendang, payung, topeng)", subtopic: "Properti & Kostum Tari", cognitiveLevel: "C2 Memahami" },
        { code: "ST-B3", description: "Menjodohkan tari tradisional Nusantara (Tari Saman, Tari Piring, Tari Kecak, Tari Jaipong) dengan daerah asalnya", subtopic: "Tari Tradisional Nusantara", cognitiveLevel: "C2 Memahami" },
        { code: "ST-B4", description: "Membedakan gerak murni dan gerak maknawi serta kekompakan tari kelompok", subtopic: "Gerak Murni & Maknawi", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Pola Lantai Tari, Jenis Tari Tradisional, Iringan, dan Kreasi Kelompok",
      cp: "Peserta didik mampu menganalisis pola lantai tari (lurus, vertikal, horizontal, diagonal, melingkar), fungsi iringan internal/eksternal, serta merancang unsur tari kreasi daerah.",
      objectives: [
        { code: "ST-C1", description: "Mengidentifikasi pola lantai garis lurus (vertikal, horizontal, diagonal, huruf V) dan garis lengkung (lingkaran)", subtopic: "Pola Lantai Tari", cognitiveLevel: "C3 Menerapkan" },
        { code: "ST-C2", description: "Membedakan tari tunggal, tari berpasangan, dan tari berkelompok beserta contohnya di Indonesia", subtopic: "Jenis Penyajian Tari", cognitiveLevel: "C3 Menerapkan" },
        { code: "ST-C3", description: "Membedakan iringan tari internal (tepuk tangan, hentakan kaki, nyanyian penari) dan eksternal (alat musik)", subtopic: "Iringan Internal & Eksternal", cognitiveLevel: "C3 Menerapkan" },
        { code: "ST-C4", description: "Menganalisis makna budaya, tata rias, dan keserasian pola lantai pada tari kreasi Nusantara", subtopic: "Apresiasi & Kreasi Tari", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Seni Teater": {
    A: {
      mainTopic: "Mimik Wajah, Gerak Pantomim Sederhana, dan Bermain Peran Fabel",
      cp: "Peserta didik mampu mengenali ekspresi wajah emosi dasar, memahami gerak pantomim tanpa suara, serta menirukan karakter tokoh fabel sederhana.",
      objectives: [
        { code: "STE-A1", description: "Mengenali ekspresi wajah (senang, sedih, kaget, marah) saat bermain peran", subtopic: "Mimik & Ekspresi Emosi", cognitiveLevel: "C1 Mengingat" },
        { code: "STE-A2", description: "Memahami pantomim sebagai pertunjukan gerak tubuh dan ekspresi tanpa ucapan", subtopic: "Pantomim Dasar", cognitiveLevel: "C2 Memahami" },
        { code: "STE-A3", description: "Menirukan suara dan perilaku tokoh cerita anak atau fabel sederhana", subtopic: "Bermain Peran Fabel", cognitiveLevel: "C2 Memahami" },
        { code: "STE-A4", description: "Mengenal sikap percaya diri dan menghargai teman yang tampil di depan kelas", subtopic: "Percaya Diri & Apresiasi", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Olah Suara, Dialog Pendek, Tokoh & Watak, serta Latar Panggung",
      cp: "Peserta didik mampu memahami teknik olah suara (artikulasi, intonasi, volume), mengenali watak tokoh dan latar cerita, serta menyusun dialog pendek sederhana.",
      objectives: [
        { code: "STE-B1", description: "Membedakan artikulasi (kejelasan ucapan), intonasi (nada bicara), dan volume suara saat berdialog", subtopic: "Olah Suara & Artikulasi", cognitiveLevel: "C2 Memahami" },
        { code: "STE-B2", description: "Mengidentifikasi tokoh protagonis (baik), antagonis, serta latar tempat/waktu dalam drama pendek", subtopic: "Tokoh, Watak & Latar", cognitiveLevel: "C2 Memahami" },
        { code: "STE-B3", description: "Memilih kalimat dialog yang sesuai dengan emosi dan situasi tokoh cerita", subtopic: "Dialog & Situasi Cerita", cognitiveLevel: "C3 Menerapkan" },
        { code: "STE-B4", description: "Mengenal fungsi properti sederhana dan gestur tubuh untuk memperjelas peran", subtopic: "Gestur & Properti Peran", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Struktur Naskah Drama, Bloking Panggung, Improvisasi, dan Kerja Sama Pementasan",
      cp: "Peserta didik mampu menganalisis struktur naskah drama (alur, konflik, penyelesaian), aturan bloking panggung, teknik improvisasi, serta pembagian peran tim pementasan.",
      objectives: [
        { code: "STE-C1", description: "Mengidentifikasi bagian naskah drama (prolog, dialog, kramagung/petunjuk laku, epilog)", subtopic: "Struktur Naskah Drama", cognitiveLevel: "C3 Menerapkan" },
        { code: "STE-C2", description: "Memahami prinsip bloking panggung (tidak membelakangi penonton, menjaga ruang gerak)", subtopic: "Bloking & Tata Panggung", cognitiveLevel: "C3 Menerapkan" },
        { code: "STE-C3", description: "Menerapkan teknik improvisasi logis ketika menghadapi situasi tak terduga saat berperan", subtopic: "Improvisasi & Spontanitas", cognitiveLevel: "C4 Menganalisis" },
        { code: "STE-C4", description: "Menjelaskan peran sutradara, pemain, penata properti, dan penata suara dalam kerja sama teater", subtopic: "Tim & Manajemen Pementasan", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
  },

  // ==========================================================================
  // PENDIDIKAN AGAMA SD NEGERI - 6 AGAMA RESMI (EKSKLUSIF SD)
  // ==========================================================================
  "Pendidikan Agama Islam": {
    A: {
      mainTopic: "Surah Pendek, Rukun Iman & Islam, Wudu, Salat Dasar, dan Akhlak Mulia",
      cp: "Peserta didik mampu mengenal huruf hijaiyah dan surah pendek pilihan, Rukun Iman dan Rukun Islam, tata cara wudu dan salat dasar, serta adab hormat kepada orang tua dan guru.",
      objectives: [
        { code: "PAI-A1", description: "Mengenal huruf hijaiyah, harakat dasar, dan isi pokok Surah Al-Fatihah, Al-Ikhlas, dan An-Nas", subtopic: "Huruf Hijaiyah & Surah Pendek", cognitiveLevel: "C1 Mengingat" },
        { code: "PAI-A2", description: "Menyebutkan 6 Rukun Iman, 5 Rukun Islam, dan dua kalimat syahadat secara sederhana", subtopic: "Rukun Iman & Rukun Islam", cognitiveLevel: "C1 Mengingat" },
        { code: "PAI-A3", description: "Mengenal urutan wudu, nama 5 salat fardu beserta jumlah rakaatnya, dan doa harian", subtopic: "Wudu & Salat Fardu Dasar", cognitiveLevel: "C2 Memahami" },
        { code: "PAI-A4", description: "Menunjukkan sikap jujur, kasih sayang, kebersihan, dan hormat kepada orang tua dan guru", subtopic: "Akhlak Mulia Sehari-hari", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Surah Pilihan, Asmaul Husna, Salat Berjamaah, Puasa, dan Teladan Nabi",
      cp: "Peserta didik mampu memahami pesan Surah Al-Asr/Al-Hujurat:13, makna Asmaul Husna, ketentuan puasa Ramadan dan salat berjamaah, serta meneladani kisah Nabi Muhammad SAW.",
      objectives: [
        { code: "PAI-B1", description: "Memahami pesan pokok Surah Al-Asr, Al-Falaq, dan Al-Hujurat ayat 13 tentang saling menghargai", subtopic: "Pesan Surah Pilihan", cognitiveLevel: "C2 Memahami" },
        { code: "PAI-B2", description: "Menjelaskan arti Asmaul Husna (Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu'min) dan iman kepada Rasul", subtopic: "Asmaul Husna & Iman Rasul", cognitiveLevel: "C2 Memahami" },
        { code: "PAI-B3", description: "Menjelaskan syarat, rukun, dan hikmah puasa Ramadan serta keutamaan salat berjamaah dan tanda balig", subtopic: "Puasa Ramadan & Ibadah", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAI-B4", description: "Menerapkan sikap amanah, toleransi dalam keragaman, dan meneladani kisah hijrah Nabi Muhammad SAW", subtopic: "Toleransi & Kisah Nabi", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Surah Al-Ma'un & Ad-Duha, Hari Akhir, Zakat-Infak, Halal-Haram, dan Khulafaur Rasyidin",
      cp: "Peserta didik mampu menganalisis pesan Surah Al-Ma'un/Ad-Duha, makna iman kepada Hari Akhir dan Qada-Qadar, ketentuan zakat/infak/sedekah serta halal-haram, dan keteladanan Khulafaur Rasyidin.",
      objectives: [
        { code: "PAI-C1", description: "Menganalisis pesan kepedulian sosial dalam Surah Al-Ma'un, Ad-Duha, dan Al-A'la", subtopic: "Surah Al-Ma'un & Ad-Duha", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAI-C2", description: "Menjelaskan makna iman kepada Hari Akhir serta Qada dan Qadar dalam sikap tawakal dan ikhtiar", subtopic: "Hari Akhir & Qada-Qadar", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAI-C3", description: "Membedakan zakat fitrah, infak, sedekah, serta prinsip makanan dan perbuatan halal-haram", subtopic: "Zakat, Infak & Halal-Haram", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAI-C4", description: "Meneladani kepemimpinan Khulafaur Rasyidin dan menerapkan sikap ukhuwah serta menjaga lingkungan", subtopic: "Khulafaur Rasyidin & Ukhuwah", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Pendidikan Agama Kristen": {
    A: {
      mainTopic: "Allah Pencipta, Mengasihi Keluarga & Sesama, Doa, dan Kasih Yesus",
      cp: "Peserta didik mampu mengenal Allah sebagai Pencipta yang mengasihi, membiasakan doa sederhana, mengasihi keluarga dan teman, serta mengenal kisah kasih Yesus.",
      objectives: [
        { code: "PAK-A1", description: "Mengenal karya penciptaan Allah (alam, manusia, hewan, tumbuhan) dan cara bersyukur", subtopic: "Allah Pencipta", cognitiveLevel: "C1 Mengingat" },
        { code: "PAK-A2", description: "Menunjukkan sikap hormat, taat, dan kasih sayang kepada orang tua dan saudara di rumah", subtopic: "Mengasihi Keluarga", cognitiveLevel: "C2 Memahami" },
        { code: "PAK-A3", description: "Memahami makna doa sederhana sebagai cara berkomunikasi dengan Tuhan setiap hari", subtopic: "Doa & Syukur Harian", cognitiveLevel: "C2 Memahami" },
        { code: "PAK-A4", description: "Mengenal kisah kasih Yesus kepada anak-anak dan sikap saling menolong teman", subtopic: "Kasih Yesus & Menolong", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Sepuluh Perintah Allah, Buah Roh, Mengampuni, dan Merawat Ciptaan",
      cp: "Peserta didik mampu memahami Sepuluh Perintah Allah secara sederhana, menerapkan buah Roh dalam pergaulan, mempraktikkan pengampunan, dan menjaga kelestarian alam ciptaan Tuhan.",
      objectives: [
        { code: "PAK-B1", description: "Memahami makna hukum kasih dan Sepuluh Perintah Allah dalam kehidupan anak sehari-hari", subtopic: "Hukum Kasih & Perintah Allah", cognitiveLevel: "C2 Memahami" },
        { code: "PAK-B2", description: "Mengidentifikasi contoh buah Roh (kasih, sukacita, damai sejahtera, kesabaran, kebaikan)", subtopic: "Buah Roh dalam Pergaulan", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAK-B3", description: "Menerapkan sikap rendah hati, jujur, dan mau mengampuni teman yang bersalah", subtopic: "Kerendahan Hati & Pengampunan", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAK-B4", description: "Menunjukkan tanggung jawab merawat alam dan hidup rukun dengan teman berbeda latar belakang", subtopic: "Merawat Ciptaan & Toleransi", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Makna Pelayanan, Teladan Tokoh Alkitab, Pertobatan, dan Kerukunan Bangsa",
      cp: "Peserta didik mampu menganalisis makna melayani sesama, meneladani kesetiaan tokoh Alkitab, memahami sikap bertobat dan bertanggung jawab, serta membangun kerukunan di Indonesia.",
      objectives: [
        { code: "PAK-C1", description: "Menjelaskan arti melayani dengan tulus di rumah, sekolah, dan gereja sesuai teladan Yesus", subtopic: "Makna Pelayanan", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAK-C2", description: "Meneladani sikap iman, keberanian, dan kejujuran tokoh Alkitab (seperti Yusuf, Daud, Daniel)", subtopic: "Teladan Tokoh Alkitab", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAK-C3", description: "Memahami arti pertobatan, mengendalikan diri, dan bertanggung jawab atas pilihan hidup", subtopic: "Pertobatan & Tanggung Jawab", cognitiveLevel: "C4 Menganalisis" },
        { code: "PAK-C4", description: "Menerapkan nilai kasih dan keadilan untuk menjaga persatuan dalam keberagaman Indonesia", subtopic: "Hidup Rukun & Keberagaman", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Pendidikan Agama Katolik": {
    A: {
      mainTopic: "Tanda Salib, Doa Bapa Kami & Salam Maria, Keluarga, dan Yesus Sahabat Anak",
      cp: "Peserta didik mampu mengenal dirinya sebagai ciptaan Allah, mendoakan Tanda Salib dan doa pokok Katolik, mengasihi keluarga, serta mengenal Yesus sebagai sahabat anak.",
      objectives: [
        { code: "PKT-A1", description: "Mengenal diri dan anggota tubuh sebagai anugerah Allah yang harus disyukuri", subtopic: "Diri Ciptaan Allah", cognitiveLevel: "C1 Mengingat" },
        { code: "PKT-A2", description: "Mengenal makna Tanda Salib serta doa pokok (Bapa Kami, Salam Maria, Kemuliaan)", subtopic: "Tanda Salib & Doa Pokok", cognitiveLevel: "C1 Mengingat" },
        { code: "PKT-A3", description: "Menunjukkan sikap hormat dan kasih kepada orang tua serta menolong teman di sekolah", subtopic: "Kasih dalam Keluarga & Sekolah", cognitiveLevel: "C2 Memahami" },
        { code: "PKT-A4", description: "Mengenal kisah kelahiran Yesus di Betlehem dan sikap Yesus yang mengasihi anak-anak", subtopic: "Yesus Sahabat Anak", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Sepuluh Perintah Allah, Sakramen Inisiasi Dasar, Perumpamaan Yesus, dan Hormat Alam",
      cp: "Peserta didik mampu memahami Sepuluh Perintah Allah, mengenal Sakramen Baptis, Ekaristi, dan Tobat secara dasar, memetik pesan perumpamaan Yesus, serta menghormati sesama dan alam.",
      objectives: [
        { code: "PKT-B1", description: "Menjelaskan makna Sepuluh Perintah Allah dan Hukum Kasih dalam tindakan sehari-hari", subtopic: "Sepuluh Perintah Allah", cognitiveLevel: "C2 Memahami" },
        { code: "PKT-B2", description: "Mengenal secara dasar makna Sakramen Baptis, Ekaristi, dan Tobat dalam kehidupan Gereja", subtopic: "Sakramen Dasar Gereja", cognitiveLevel: "C2 Memahami" },
        { code: "PKT-B3", description: "Menemukan pesan kasih dan pengampunan dari perumpamaan Yesus (misal Orang Samaria yang Baik Hati)", subtopic: "Perumpamaan Yesus", cognitiveLevel: "C3 Menerapkan" },
        { code: "PKT-B4", description: "Menerapkan sikap peduli lingkungan dan persaudaraan sejati dengan teman berbeda agama", subtopic: "Peduli Alam & Persaudaraan", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Karya Keselamatan Yesus, Roh Kudus, Hati Nurani, dan Ajaran Sosial Sederhana",
      cp: "Peserta didik mampu menganalisis peran hati nurani, karya keselamatan Yesus dan peran Roh Kudus, serta menerapkan nilai keadilan, kejujuran, dan solidaritas sebagai warga negara Katolik.",
      objectives: [
        { code: "PKT-C1", description: "Menjelaskan makna wafat dan kebangkitan Yesus serta peran Roh Kudus dalam kehidupan beriman", subtopic: "Karya Keselamatan & Roh Kudus", cognitiveLevel: "C3 Menerapkan" },
        { code: "PKT-C2", description: "Menerapkan suara hati nurani untuk memilih perbuatan jujur, adil, dan bertanggung jawab", subtopic: "Hati Nurani & Tanggung Jawab", cognitiveLevel: "C4 Menganalisis" },
        { code: "PKT-C3", description: "Mengenal 4 sifat Gereja (Satu, Kudus, Katolik, Apostolik) dan keterlibatan aktif di lingkungan", subtopic: "Hidup Menggereja", cognitiveLevel: "C3 Menerapkan" },
        { code: "PKT-C4", description: "Menganalisis sikap solidaritas sosial, dialog antarumat, dan cinta tanah air Indonesia", subtopic: "Solidaritas & Cinta Tanah Air", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Pendidikan Agama Hindu": {
    A: {
      mainTopic: "Hyang Widhi Wasa, Tri Kaya Parisudha, Doa Harian, dan Hormat Orang Tua",
      cp: "Peserta didik mampu mengenal kemahakuasaan Sang Hyang Widhi Wasa, menerapkan Tri Kaya Parisudha sederhana, mengenal doa harian, dan menghormati orang tua serta guru.",
      objectives: [
        { code: "PAH-A1", description: "Mengenal Sang Hyang Widhi Wasa sebagai pencipta alam semesta dan makhluk hidup", subtopic: "Hyang Widhi Wasa", cognitiveLevel: "C1 Mengingat" },
        { code: "PAH-A2", description: "Menyebutkan tiga bagian Tri Kaya Parisudha (Manacika, Wacika, Kayika) beserta contoh anak SD", subtopic: "Tri Kaya Parisudha", cognitiveLevel: "C2 Memahami" },
        { code: "PAH-A3", description: "Mengenal sikap sembahyang sederhana, salam Om Swastyastu, dan doa sehari-hari (Dainika Upasana)", subtopic: "Salam & Doa Harian", cognitiveLevel: "C1 Mengingat" },
        { code: "PAH-A4", description: "Menunjukkan sikap bakti kepada orang tua, guru, serta menyayangi hewan dan tumbuhan", subtopic: "Bakti & Kasih Sayang", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Panca Sraddha, Catur Guru, Tempat & Hari Suci, dan Kisah Ramayana",
      cp: "Peserta didik mampu memahami dasar Panca Sraddha, menghormati Catur Guru, mengenal Pura dan hari suci keagamaan Hindu, serta meneladani nilai dharma dari kisah Ramayana.",
      objectives: [
        { code: "PAH-B1", description: "Mengenal 5 keyakinan dasar Panca Sraddha (Brahman, Atman, Karmaphala, Punarbhawa, Moksa)", subtopic: "Panca Sraddha Dasar", cognitiveLevel: "C2 Memahami" },
        { code: "PAH-B2", description: "Membedakan Catur Guru (Guru Swadyaya, Guru Rupaka, Guru Pengajian, Guru Wisesa) dan cara menghormatinya", subtopic: "Catur Guru", cognitiveLevel: "C2 Memahami" },
        { code: "PAH-B3", description: "Mengenal hari suci Hindu (Nyepi, Galungan, Kuningan, Saraswati) dan etika di tempat suci (Pura)", subtopic: "Hari Suci & Tempat Suci", cognitiveLevel: "C2 Memahami" },
        { code: "PAH-B4", description: "Menemukan teladan kejujuran, kesetiaan, dan kebajikan dari kisah Itihasa Ramayana", subtopic: "Nilai Dharma Ramayana", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Tri Hita Karana, Panca Yajna, Pengenalan Kitab Weda, dan Nilai Mahabharata",
      cp: "Peserta didik mampu menganalisis penerapan Tri Hita Karana dan Panca Yajna dalam kehidupan sehari-hari, mengenal pengelompokan kitab suci Weda, serta nilai dharma dalam Mahabharata.",
      objectives: [
        { code: "PAH-C1", description: "Menerapkan tiga hubungan harmonis Tri Hita Karana (Parahyangan, Pawongan, Palemahan)", subtopic: "Tri Hita Karana", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAH-C2", description: "Membedakan Panca Yajna (Dewa, Pitra, Rsi, Manusa, Bhuta Yajna) dengan contoh nyata di masyarakat", subtopic: "Panca Yajna", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAH-C3", description: "Mengenal secara pengenalan kitab suci Weda (Sruti dan Smrti) serta Catur Weda Samhita", subtopic: "Pengenalan Kitab Weda", cognitiveLevel: "C2 Memahami" },
        { code: "PAH-C4", description: "Menganalisis sikap kebenaran (Dharma) dan pengendalian diri (Sad Ripu) dari kisah Mahabharata", subtopic: "Dharma & Mahabharata", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Pendidikan Agama Buddha": {
    A: {
      mainTopic: "Kisah Pangeran Siddhartha, Sikap Hormat, Kasih Sayang (Metta), dan Berdana",
      cp: "Peserta didik mampu mengenal kisah masa kecil Pangeran Siddhartha, membiasakan sikap hormat (namaskara/anjali), mengembangkan cinta kasih (Metta), serta gemar berdana dan jujur.",
      objectives: [
        { code: "PAB-A1", description: "Mengenal kisah kelahiran dan sifat penyayang Pangeran Siddhartha kepada semua makhluk", subtopic: "Kisah Pangeran Siddhartha", cognitiveLevel: "C1 Mengingat" },
        { code: "PAB-A2", description: "Mengenal sikap hormat anjali, salam Namo Buddhaya, dan perilaku sopan di rumah/vihara", subtopic: "Sikap Hormat & Anjali", cognitiveLevel: "C1 Mengingat" },
        { code: "PAB-A3", description: "Menunjukkan sikap cinta kasih (Metta), tidak menyakiti hewan, dan hidup rukun dengan teman", subtopic: "Cinta Kasih (Metta)", cognitiveLevel: "C2 Memahami" },
        { code: "PAB-A4", description: "Membiasakan sikap jujur, suka berbagi (berdana), dan berterima kasih kepada orang tua", subtopic: "Berdana & Kejujuran", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Triratna, Pancasila Buddhis, Hari Raya Buddhis, dan Kisah Jataka",
      cp: "Peserta didik mampu memahami makna Triratna dan 5 latihan moral Pancasila Buddhis, mengenal 4 hari raya agama Buddha, serta memetik nilai kebajikan dari cerita Jataka.",
      objectives: [
        { code: "PAB-B1", description: "Menjelaskan makna Triratna (Buddha, Dhamma, Sangha) sebagai pelindung umat Buddha", subtopic: "Makna Triratna", cognitiveLevel: "C2 Memahami" },
        { code: "PAB-B2", description: "Menerapkan lima latihan moral Pancasila Buddhis dalam kehidupan sehari-hari anak SD", subtopic: "Pancasila Buddhis", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAB-B3", description: "Mengenal empat hari raya besar Buddha (Waisak, Asadha, Kathina, Magha Puja) dan peristiwanya", subtopic: "Hari Raya Buddhis", cognitiveLevel: "C2 Memahami" },
        { code: "PAB-B4", description: "Menemukan pesan kebijaksanaan dan pengorbanan baik dalam kisah-kisah Jataka", subtopic: "Teladan Kisah Jataka", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Empat Kebenaran Mulia, Brahmavihara, Hukum Karma, dan Harmoni Masyarakat",
      cp: "Peserta didik mampu memahami pengenalan Empat Kebenaran Mulia, menerapkan empat sifat luhur Brahmavihara, memahami sebab-akibat perbuatan (Karma), serta menjaga kerukunan bangsa.",
      objectives: [
        { code: "PAB-C1", description: "Membedakan empat sifat luhur Brahmavihara (Metta, Karuna, Mudita, Upekkha) dalam perilaku nyata", subtopic: "Brahmavihara", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAB-C2", description: "Menjelaskan secara sederhana hukum sebab-akibat (Kamma) melalui perbuatan pikiran, ucapan, dan jasmani", subtopic: "Hukum Kamma Sederhana", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAB-C3", description: "Mengenal pokok Empat Kebenaran Mulia dan Jalan Mulia Berunsur Delapan secara pengenalan", subtopic: "Empat Kebenaran Mulia", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAB-C4", description: "Menganalisis sikap toleransi, pelestarian alam, dan kontribusi pelajar menjaga kerukunan", subtopic: "Harmoni & Toleransi", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Pendidikan Agama Khonghucu": {
    A: {
      mainTopic: "Tian Yang Maha Esa, Sikap Hormat (Li), Bakti (Xiao), dan Salam Kebajikan",
      cp: "Peserta didik mampu mengenal Tian Yang Maha Esa, membiasakan salam Wei De Dong Tian, menunjukkan sikap bakti kepada orang tua (Xiao), serta sopan santun (Li) di rumah dan sekolah.",
      objectives: [
        { code: "PAKH-A1", description: "Mengenal Tian (Tuhan Yang Maha Esa) sebagai pencipta dan pemelihara alam semesta", subtopic: "Mengenal Tian YME", cognitiveLevel: "C1 Mengingat" },
        { code: "PAKH-A2", description: "Mengenal salam Wei De Dong Tian, sikap hormat Bai/Gongshou, dan doa syukur sederhana", subtopic: "Salam & Sikap Hormat (Li)", cognitiveLevel: "C1 Mengingat" },
        { code: "PAKH-A3", description: "Menunjukkan perilaku bakti kepada orang tua (Xiao) dan menyayangi saudara (Ti)", subtopic: "Bakti Orang Tua (Xiao)", cognitiveLevel: "C2 Memahami" },
        { code: "PAKH-A4", description: "Membiasakan berkata jujur, tertib, dan rukun bersama teman di sekolah", subtopic: "Kejujuran & Hidup Rukun", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Nabi Kongzi, Lima Sifat Mulia (Wu Chang), dan Hari Raya Khonghucu",
      cp: "Peserta didik mampu mengenal keteladanan Nabi Kongzi, menerapkan Lima Sifat Mulia (Wu Chang), serta memahami makna hari raya keagamaan Khonghucu.",
      objectives: [
        { code: "PAKH-B1", description: "Mengenal riwayat singkat dan keteladanan semangat belajar Nabi Kongzi", subtopic: "Teladan Nabi Kongzi", cognitiveLevel: "C2 Memahami" },
        { code: "PAKH-B2", description: "Menjelaskan Lima Sifat Mulia Wu Chang (Ren/cinta kasih, Yi/kebenaran, Li/kesusilaan, Zhi/bijaksana, Xin/dapat dipercaya)", subtopic: "Lima Sifat Mulia (Wu Chang)", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAKH-B3", description: "Mengenal hari raya Khonghucu (Tahun Baru Imlek, Cap Go Meh, Qingming, Zhongqiu) dan makna syukurnya", subtopic: "Hari Raya & Ibadah Syukur", cognitiveLevel: "C2 Memahami" },
        { code: "PAKH-B4", description: "Menerapkan prinsip tepa selira (tidak berbuat kepada orang lain hal yang tak kita inginkan)", subtopic: "Tepa Selira & Empati", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Delapan Kebajikan (Ba De), Pengenalan Kitab Sishu, dan Sikap Junzi",
      cp: "Peserta didik mampu menganalisis penerapan Delapan Kebajikan (Ba De), mengenal kitab suci Sishu secara pengenalan, serta mewujudkan karakter Junzi (manusia berbudi luhur) di masyarakat.",
      objectives: [
        { code: "PAKH-C1", description: "Menjelaskan penerapan Delapan Kebajikan Ba De (Xiao, Ti, Zhong, Xin, Li, Yi, Lian, Chi) di kehidupan sehari-hari", subtopic: "Delapan Kebajikan (Ba De)", cognitiveLevel: "C3 Menerapkan" },
        { code: "PAKH-C2", description: "Mengenal secara pengenalan bagian kitab suci Sishu (Da Xue, Zhong Yong, Lun Yu, Mengzi)", subtopic: "Pengenalan Kitab Sishu", cognitiveLevel: "C2 Memahami" },
        { code: "PAKH-C3", description: "Membedakan ciri sikap Junzi (berbudi luhur, mawas diri) dengan sikap egois dalam studi kasus", subtopic: "Karakter Junzi", cognitiveLevel: "C4 Menganalisis" },
        { code: "PAKH-C4", description: "Menerapkan nilai persaudaraan di empat penjuru lautan dalam menjaga persatuan Indonesia", subtopic: "Persaudaraan & Toleransi", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },

  // ==========================================================================
  // MAPEL KHAS MADRASAH IBTIDAIYAH - 5 MAPEL (EKSKLUSIF MI, KMA 450/2024)
  // ==========================================================================
  "Al-Qur'an Hadis": {
    A: {
      mainTopic: "Huruf Hijaiyah, Harakat Dasar, Surah Pendek Juz Amma, dan Hadis Harian",
      cp: "Peserta didik mampu mengenal huruf hijaiyah dan harakat dasar/tanwin, memahami pesan surah pendek pilihan (Al-Fatihah s.d. Al-Kautsar), serta mengenal hadis tentang kebersihan dan hormat orang tua.",
      objectives: [
        { code: "QH-A1", description: "Mengenal bentuk huruf hijaiyah tunggal/sambung serta harakat fathah, kasrah, dammah, sukun, dan tanwin", subtopic: "Huruf Hijaiyah & Harakat", cognitiveLevel: "C1 Mengingat" },
        { code: "QH-A2", description: "Mengidentifikasi urutan ayat dan arti ringkas Surah Al-Fatihah, An-Nas, Al-Falaq, Al-Ikhlas, dan Al-Kautsar", subtopic: "Surah Pendek Juz Amma", cognitiveLevel: "C2 Memahami" },
        { code: "QH-A3", description: "Mengenal bacaan ghunnah (nun/mim bertasydid) dan Al-Qamariyah/Al-Syamsiyah secara sederhana", subtopic: "Tajwid Pemula (Ghunnah)", cognitiveLevel: "C2 Memahami" },
        { code: "QH-A4", description: "Memahami isi pokok hadis tentang kebersihan sebagian dari iman dan keutamaan hormat kepada orang tua", subtopic: "Hadis Kebersihan & Orang Tua", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Surah Pilihan Juz Amma, Hukum Qalqalah & Nun Sukun/Tanwin, dan Hadis Niat",
      cp: "Peserta didik mampu memahami kandungan surah pilihan Fase B, menerapkan hukum bacaan Qalqalah serta Nun Sukun dan Tanwin (Izhar, Idgham, Iqlab, Ikhfa), serta kandungan hadis tentang niat dan salat berjamaah.",
      objectives: [
        { code: "QH-B1", description: "Memahami isi pokok Surah Al-Humazah, At-Takasur, Al-Qari'ah, Al-Asr, dan Al-Quraisy", subtopic: "Kandungan Surah Pilihan", cognitiveLevel: "C2 Memahami" },
        { code: "QH-B2", description: "Membedakan huruf dan contoh hukum bacaan Qalqalah Sugra dan Qalqalah Kubra", subtopic: "Hukum Bacaan Qalqalah", cognitiveLevel: "C3 Menerapkan" },
        { code: "QH-B3", description: "Mengidentifikasi hukum bacaan Nun Sukun/Tanwin (Izhar Halqi, Idgham Bighunnah/Bilaghunnah, Iqlab, Ikhfa)", subtopic: "Hukum Nun Sukun & Tanwin", cognitiveLevel: "C3 Menerapkan" },
        { code: "QH-B4", description: "Memahami pesan hadis tentang niat, takwa, silaturahmi, dan keutamaan salat berjamaah", subtopic: "Hadis Niat & Silaturahmi", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Surah Al-'Adiyat s.d. Ad-Duha, Hukum Mim Sukun & Mad, dan Hadis Amal Saleh",
      cp: "Peserta didik mampu menganalisis pesan Surah Al-Ma'un, Al-Qadr, Al-'Alaq, Ad-Duha, dan Al-Insyirah, menerapkan hukum Mim Sukun, Mad, dan waqaf, serta hadis tentang menyayangi anak yatim dan amal saleh.",
      objectives: [
        { code: "QH-C1", description: "Menganalisis isi kandungan Surah Al-Ma'un, Al-Qadr, Al-'Alaq (1-5), Ad-Duha, dan Al-Insyirah", subtopic: "Kandungan Surah Fase C", cognitiveLevel: "C3 Menerapkan" },
        { code: "QH-C2", description: "Membedakan hukum bacaan Mim Sukun (Ikhfa Syafawi, Idgham Mimi, Izhar Syafawi)", subtopic: "Hukum Mim Sukun", cognitiveLevel: "C3 Menerapkan" },
        { code: "QH-C3", description: "Mengidentifikasi hukum bacaan Mad Thabi'i, Mad Far'i dasar, serta tanda waqaf dan wasal", subtopic: "Hukum Mad & Waqaf", cognitiveLevel: "C3 Menerapkan" },
        { code: "QH-C4", description: "Menerapkan kandungan hadis tentang menyayangi anak yatim, ciri orang munafik, dan amal jariyah", subtopic: "Hadis Anak Yatim & Amal Saleh", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Akidah Akhlak": {
    A: {
      mainTopic: "Dua Kalimat Syahadat, Kalimat Thayyibah, Asmaul Husna Dasar, dan Adab Harian",
      cp: "Peserta didik mampu memahami dua kalimat syahadat, kalimat thayyibah dasar, Asmaul Husna sederhana, serta membiasakan adab makan, tidur, belajar, dan kasih sayang.",
      objectives: [
        { code: "AA-A1", description: "Memahami arti dua kalimat syahadat dan kalimat thayyibah (Basmalah, Hamdalah, Ta'awudz)", subtopic: "Syahadat & Kalimat Thayyibah", cognitiveLevel: "C1 Mengingat" },
        { code: "AA-A2", description: "Mengenal arti Asmaul Husna dasar (Ar-Rahman, Ar-Rahim, Al-Ahad, Al-Khaliq, Al-Hafiz)", subtopic: "Asmaul Husna Dasar", cognitiveLevel: "C2 Memahami" },
        { code: "AA-A3", description: "Menerapkan adab sebelum dan sesudah makan, minum, tidur, mandi, dan belajar", subtopic: "Adab Sehari-hari", cognitiveLevel: "C2 Memahami" },
        { code: "AA-A4", description: "Menunjukkan akhlak terpuji (jujur, syukur, sopan, hidup rukun) dan menghindari sifat malas/berbohong", subtopic: "Akhlak Terpuji Anak MI", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Iman Malaikat-Kitab-Rasul, Kalimat Thayyibah Fase B, dan Akhlak Terpuji",
      cp: "Peserta didik mampu memahami iman kepada Malaikat, Kitab, dan Rasul Allah, makna kalimat thayyibah Subhanallah/Masyaallah/Salam, serta menerapkan sikap amanah, sabar, dan syukur.",
      objectives: [
        { code: "AA-B1", description: "Menyebutkan 10 Malaikat beserta tugasnya serta 4 Kitab suci dan Rasul penerimanya", subtopic: "Iman Malaikat, Kitab & Rasul", cognitiveLevel: "C2 Memahami" },
        { code: "AA-B2", description: "Memahami waktu pengucapan dan arti Subhanallah, Masyaallah, Allahu Akbar, dan Salam", subtopic: "Kalimat Thayyibah Fase B", cognitiveLevel: "C2 Memahami" },
        { code: "AA-B3", description: "Memahami sifat wajib Rasul (Siddiq, Amanah, Tablig, Fatanah) dan contoh penerapannya di madrasah", subtopic: "Sifat Wajib Rasul", cognitiveLevel: "C3 Menerapkan" },
        { code: "AA-B4", description: "Menerapkan akhlak sabar, syukur, tabah, serta menjauhi sifat kikir dan kufur nikmat", subtopic: "Akhlak Terpuji & Tercela", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Hari Akhir & Qada-Qadar, Asmaul Husna Lanjutan, Kalimat Thayyibah, dan Adab Sosial",
      cp: "Peserta didik mampu menganalisis hikmah iman kepada Hari Akhir dan Qada-Qadar, makna kalimat Hauqalah/Tarji'/Istighfar/Tahlil, Asmaul Husna lanjutan, serta adab bertetangga dan menjaga lingkungan.",
      objectives: [
        { code: "AA-C1", description: "Menjelaskan nama lain dan tanda Hari Akhir serta perbedaan Qada dan Qadar beserta hikmahnya", subtopic: "Hari Akhir & Qada-Qadar", cognitiveLevel: "C3 Menerapkan" },
        { code: "AA-C2", description: "Memahami arti dan waktu pengucapan Hauqalah, Tarji' (Inna lillahi), Istighfar, dan Tahlil", subtopic: "Kalimat Thayyibah Lanjutan", cognitiveLevel: "C3 Menerapkan" },
        { code: "AA-C3", description: "Memahami makna Asmaul Husna (Al-Qawiyy, Al-Qayyum, Al-Ghaffar, Al-Afuww, Al-Wahid, As-Samad)", subtopic: "Asmaul Husna Lanjutan", cognitiveLevel: "C3 Menerapkan" },
        { code: "AA-C4", description: "Menerapkan adab bertamu, bertetangga, menyayangi lingkungan, serta menjauhi sifat serakah, pemarah, dan fasik", subtopic: "Adab Sosial & Menjauhi Tercela", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  Fikih: {
    A: {
      mainTopic: "Rukun Islam, Taharah (Wudu & Najis), Azan-Iqamah, dan Salat Fardu",
      cp: "Peserta didik mampu memahami Rukun Islam, tata cara bersuci (taharah, wudu, istinja), bacaan azan-iqamah, serta gerakan dan urutan salat fardu lima waktu.",
      objectives: [
        { code: "FKH-A1", description: "Menyebutkan 5 Rukun Islam secara urut dan contoh penerapannya", subtopic: "Rukun Islam", cognitiveLevel: "C1 Mengingat" },
        { code: "FKH-A2", description: "Membedakan jenis najis ringan/sedang/berat serta urutan rukun wudu yang benar", subtopic: "Taharah & Wudu", cognitiveLevel: "C2 Memahami" },
        { code: "FKH-A3", description: "Mengenal pengertian azan dan iqamah serta waktu dan jumlah rakaat salat fardu", subtopic: "Azan, Iqamah & Salat Fardu", cognitiveLevel: "C2 Memahami" },
        { code: "FKH-A4", description: "Memahami tata cara salat berjamaah (imam-makmum) serta zikir dan doa sesudah salat", subtopic: "Salat Berjamaah & Zikir", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Salat Sunnah, Tayamum, Puasa Ramadan, Khitan, Balig, dan Salat Jumat/Id",
      cp: "Peserta didik mampu memahami ketentuan salat sunnah rawatib, salat Jumat dan salat Id, tata cara tayamum, ketentuan puasa Ramadan, serta khitan dan tanda-tanda balig.",
      objectives: [
        { code: "FKH-B1", description: "Menjelaskan syarat, sebab dibolehkannya, dan tata cara tayamum dengan debu suci", subtopic: "Tayamum & Rukhsah", cognitiveLevel: "C2 Memahami" },
        { code: "FKH-B2", description: "Memahami syarat wajib, rukun, sunnah, dan hal yang membatalkan puasa Ramadan", subtopic: "Ketentuan Puasa Ramadan", cognitiveLevel: "C3 Menerapkan" },
        { code: "FKH-B3", description: "Membedakan salat sunnah rawatib, salat tarawih/witir, salat Jumat, serta salat Idul Fitri dan Idul Adha", subtopic: "Salat Sunnah, Jumat & Id", cognitiveLevel: "C3 Menerapkan" },
        { code: "FKH-B4", description: "Menjelaskan hikmah khitan serta tanda-tanda balig dan kewajiban ibadah setelah balig", subtopic: "Khitan & Tanda Balig", cognitiveLevel: "C2 Memahami" },
      ],
    },
    C: {
      mainTopic: "Zakat Fitrah, Infak-Sedekah, Kurban, Makanan Halal-Haram, dan Muamalah Dasar",
      cp: "Peserta didik mampu menganalisis ketentuan zakat fitrah, infak, sedekah, kurban, dasar haji/umrah, kriteria makanan/minuman halal-haram, serta prinsip jual beli dan pinjam-meminjam.",
      objectives: [
        { code: "FKH-C1", description: "Menjelaskan syarat, ukuran, waktu, dan 8 golongan penerima (mustahik) zakat fitrah serta perbedaan infak-sedekah", subtopic: "Zakat Fitrah, Infak & Sedekah", cognitiveLevel: "C3 Menerapkan" },
        { code: "FKH-C2", description: "Memahami ketentuan ibadah kurban (syarat hewan, waktu penyembelihan) serta rukun haji dan umrah secara dasar", subtopic: "Kurban & Dasar Haji-Umrah", cognitiveLevel: "C3 Menerapkan" },
        { code: "FKH-C3", description: "Menganalisis kriteria makanan, minuman, dan binatang yang halal maupun haram dikonsumsi", subtopic: "Makanan & Binatang Halal-Haram", cognitiveLevel: "C4 Menganalisis" },
        { code: "FKH-C4", description: "Memahami rukun jual beli yang jujur, pinjam-meminjam (ariyah), dan hukum barang temuan (luqatah)", subtopic: "Muamalah: Jual Beli & Ariyah", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
  },
  SKI: {
    B: {
      mainTopic: "Arab Pra-Islam, Masa Kecil & Kenabian Nabi Muhammad SAW, Dakwah Makkah, dan Hijrah",
      cp: "Peserta didik mampu memahami kondisi masyarakat Arab pra-Islam, keteladanan masa kecil dan kerasulan Nabi Muhammad SAW, ketabahan dakwah Makkah, peristiwa Isra Mikraj, dan hijrah ke Habasyah/Taif/Yatsrib.",
      objectives: [
        { code: "SKI-B1", description: "Mengenal tradisi, mata pencaharian, dan kondisi kepercayaan masyarakat Arab pra-Islam", subtopic: "Masyarakat Arab Pra-Islam", cognitiveLevel: "C2 Memahami" },
        { code: "SKI-B2", description: "Menjelaskan masa kecil, gelar Al-Amin, peristiwa wahyu pertama di Gua Hira, dan awal kerasulan Nabi Muhammad SAW", subtopic: "Masa Kecil & Kerasulan Nabi", cognitiveLevel: "C2 Memahami" },
        { code: "SKI-B3", description: "Memahami ketabahan Nabi dan sahabat dalam dakwah sembunyi-sembunyi, terang-terangan, serta hijrah ke Habasyah dan Taif", subtopic: "Dakwah Makkah & Hijrah Awal", cognitiveLevel: "C3 Menerapkan" },
        { code: "SKI-B4", description: "Menjelaskan latar belakang peristiwa Isra Mikraj dan sebab-sebab hijrah Nabi Muhammad SAW ke Yatsrib (Madinah)", subtopic: "Isra Mikraj & Hijrah Yatsrib", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Pembinaan Masyarakat Madinah, Fathu Makkah, Khulafaur Rasyidin, dan Wali Songo",
      cp: "Peserta didik mampu menganalisis upaya Nabi membina masyarakat Madinah, peristiwa Fathu Makkah dan Haji Wada, keteladanan Khulafaur Rasyidin, serta sejarah dan strategi dakwah Wali Songo di Nusantara.",
      objectives: [
        { code: "SKI-C1", description: "Menganalisis strategi Nabi membina masyarakat Madinah (Masjid Nabawi, persaudaraan Muhajirin-Ansar, Piagam Madinah)", subtopic: "Pembinaan Masyarakat Madinah", cognitiveLevel: "C3 Menerapkan" },
        { code: "SKI-C2", description: "Menjelaskan sebab, sikap pemaaf Nabi saat Fathu Makkah, dan pesan persatuan pada Haji Wada", subtopic: "Fathu Makkah & Haji Wada", cognitiveLevel: "C3 Menerapkan" },
        { code: "SKI-C3", description: "Membandingkan kepribadian dan jasa utama Khulafaur Rasyidin (Abu Bakar, Umar bin Khattab, Utsman bin Affan, Ali bin Abi Talib)", subtopic: "Khulafaur Rasyidin", cognitiveLevel: "C4 Menganalisis" },
        { code: "SKI-C4", description: "Mengidentifikasi biografi, wilayah dakwah, dan pendekatan budaya Wali Songo dalam menyebarkan Islam di Indonesia", subtopic: "Sejarah & Dakwah Wali Songo", cognitiveLevel: "C4 Menganalisis" },
      ],
    },
  },
  "Bahasa Arab": {
    A: {
      mainTopic: "Mufrodat Dasar: Ta'aruf, Keluarga, Peralatan Sekolah, Buah, Warna, dan Angka",
      cp: "Peserta didik mampu memahami kosakata (mufrodat) konkret dan sapaan sederhana Bahasa Arab tentang perkenalan, keluarga, alat sekolah, buah, warna, angka 1-10, dan anggota tubuh.",
      objectives: [
        { code: "ARB-A1", description: "Mengenal sapaan ta'aruf sederhana (Sabahul khair, Kaifa haluka, Ismi) dan jawabannya", subtopic: "Ta'aruf & Sapaan", cognitiveLevel: "C1 Mengingat" },
        { code: "ARB-A2", description: "Menjodohkan kosakata anggota keluarga (Abun, Ummun, Akhun, Ukhtun) dan angka 1-10 dengan artinya", subtopic: "Keluarga & Angka 1-10", cognitiveLevel: "C2 Memahami" },
        { code: "ARB-A3", description: "Mengenal kosakata peralatan sekolah (Kitabun, Qalamun, Maktabun, Sabburatun) dalam tulisan Arab dan artinya", subtopic: "Peralatan Sekolah (Al-Adawat)", cognitiveLevel: "C2 Memahami" },
        { code: "ARB-A4", description: "Mengenal kosakata buah-buahan, warna dasar, dan anggota tubuh sederhana", subtopic: "Buah, Warna & Anggota Tubuh", cognitiveLevel: "C2 Memahami" },
      ],
    },
    B: {
      mainTopic: "Hiwar Pendek, Alamat, Profesi, Rumah, Jam/Waktu, dan Isim Isyarah",
      cp: "Peserta didik mampu memahami percakapan (hiwar) pendek dan kosakata tentang alamat, profesi, cita-cita, ruangan rumah, jam (as-sa'ah), serta penggunaan isim isyarah (hadza/hadzihi).",
      objectives: [
        { code: "ARB-B1", description: "Memahami kosakata alamat (Al-'Unwan), angka puluhan, dan ungkapan menanyakan tempat tinggal", subtopic: "Alamat & Tempat Tinggal", cognitiveLevel: "C2 Memahami" },
        { code: "ARB-B2", description: "Mengidentifikasi kosakata profesi (Mudarrisun, Tabibun, Fallahun, Syurtiyyun) dan cita-cita", subtopic: "Profesi (Al-Mihnah)", cognitiveLevel: "C2 Memahami" },
        { code: "ARB-B3", description: "Memahami kosakata ruangan di rumah, di sekolah, dan ungkapan waktu/jam (As-Sa'ah) sederhana", subtopic: "Rumah & Jam (As-Sa'ah)", cognitiveLevel: "C3 Menerapkan" },
        { code: "ARB-B4", description: "Membedakan penggunaan isim isyarah mudzakkar (هٰذَا / ذٰلِكَ) dan muannats (هٰذِهِ / تِلْكَ) pada kata benda", subtopic: "Isim Isyarah (Mudzakkar/Muannats)", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
    C: {
      mainTopic: "Kegiatan Sehari-hari, Perpustakaan & Kantin, Hobi, Dhamir, dan Fi'il Dasar",
      cp: "Peserta didik mampu memahami bacaan pendek Bahasa Arab tentang kegiatan harian, hobi, liburan, perpustakaan/kantin, serta menerapkan dhamir (kata ganti) dan fi'il (kata kerja) dasar.",
      objectives: [
        { code: "ARB-C1", description: "Memahami kosakata dan bacaan pendek bertema perpustakaan (Al-Maktabah), kantin (Al-Maqsaf), dan kelas", subtopic: "Di Perpustakaan & Kantin", cognitiveLevel: "C2 Memahami" },
        { code: "ARB-C2", description: "Memahami teks sederhana tentang kegiatan sehari-hari (A'malul Yaumiyyah), hobi, dan liburan", subtopic: "Kegiatan Harian & Hobi", cognitiveLevel: "C3 Menerapkan" },
        { code: "ARB-C3", description: "Membedakan kata ganti dhamir (Ana, Anta, Anti, Huwa, Hiya, Nahnu) dalam kalimat sederhana", subtopic: "Kata Ganti (Dhamir)", cognitiveLevel: "C3 Menerapkan" },
        { code: "ARB-C4", description: "Mengenali perbedaan dasar fi'il madhi (lampau), fi'il mudhari (sedang/akan), dan fi'il amr (perintah) sederhana", subtopic: "Fi'il Madhi, Mudhari & Amr", cognitiveLevel: "C3 Menerapkan" },
      ],
    },
  },
};

export function getAvailableObjectives(
  grade: GradeLevel,
  subject: SubjectName
): LearningObjective[] {
  const phaseKey: "A" | "B" | "C" = grade <= 2 ? "A" : grade <= 4 ? "B" : "C";
  return CURRICULUM_PRESETS[subject]?.[phaseKey]?.objectives ?? [];
}

const TOPIC_STOP_WORDS = new Set([
  "dan",
  "atau",
  "yang",
  "untuk",
  "pada",
  "dengan",
  "dalam",
  "dari",
  "tentang",
  "soal",
  "materi",
  "topik",
  "kelas",
  "the",
  "and",
  "for",
]);

export function matchObjectivesByTopicHint(
  grade: GradeLevel,
  subject: SubjectName,
  topicHint?: string
): LearningObjective[] {
  const raw = topicHint?.trim().toLowerCase() ?? "";
  if (!raw) return [];

  const tokens = raw
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !TOPIC_STOP_WORDS.has(token));

  if (tokens.length === 0) return [];

  const objectives = getAvailableObjectives(grade, subject);
  const scored = objectives
    .map((objective) => {
      const haystack = `${objective.code} ${objective.subtopic} ${objective.description}`.toLowerCase();
      let score = 0;
      if (haystack.includes(raw)) score += 3;
      for (const token of tokens) {
        if (haystack.includes(token)) score += 1;
      }
      return { objective, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((entry) => entry.objective);
}

/**
 * Fast Local Syllabus Retriever (Agent 1 Cache):
 * Menghilangkan panggilan jaringan penuh ke Gemini saat memakai daftar TP standar atau TP terpilih,
 * sambil menjaga struktur Kurikulum Merdeka SD & MI (KMA 450/2024) Fase A/B/C yang akurat.
 */
export function getCachedSyllabus(
  grade: GradeLevel,
  subject: SubjectName,
  selectedTpCodes?: string[],
  schoolTrack: SchoolTrack = "SD"
): SyllabusOutput {
  const phaseKey: "A" | "B" | "C" = grade <= 2 ? "A" : grade <= 4 ? "B" : "C";
  const subjectPresets = CURRICULUM_PRESETS[subject];
  const preset =
    subjectPresets?.[phaseKey] ??
    subjectPresets?.B ??
    subjectPresets?.C ??
    subjectPresets?.A;

  if (!preset) {
    throw new Error(`Preset silabus tidak ditemukan untuk ${subject} Kelas ${grade}.`);
  }

  const chosenCodes = new Set(
    (selectedTpCodes ?? []).map((code) => code.trim()).filter(Boolean)
  );
  const filteredObjectives =
    chosenCodes.size > 0
      ? preset.objectives.filter((obj) => chosenCodes.has(obj.code))
      : preset.objectives;

  const finalObjectives =
    filteredObjectives.length > 0 ? filteredObjectives : preset.objectives;

  const trackTag = schoolTrack === "MI" ? "MI" : "SD";
  const focusedTopicTitle =
    chosenCodes.size > 0 && filteredObjectives.length > 0
      ? `${filteredObjectives.map((o) => o.subtopic).join(", ")} (${trackTag} Kelas ${grade})`
      : `${preset.mainTopic} (${trackTag} Kelas ${grade})`;

  return {
    schoolTrack,
    grade,
    phase: getPhase(grade),
    subject,
    mainTopic: focusedTopicTitle,
    capaianPembelajaran: preset.cp,
    learningObjectives: finalObjectives,
    ageLanguageGuidelines: getAgeGuideline(grade),
  };
}
