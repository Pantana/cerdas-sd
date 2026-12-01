import type {
  CurriculumPhase,
  GradeLevel,
  LearningObjective,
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
  objectives: LearningObjective[];
}

const CURRICULUM_PRESETS: Record<SubjectName, Record<"A" | "B" | "C", PresetTopic>> = {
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
      mainTopic: "Panca Indra, Hewan, Tumbuhan, Benda, Cuaca, dan Lingkungan Sehat",
      cp: "Peserta didik mampu mengenali fungsi panca indra, ciri hewan dan tumbuhan, sifat benda sekitar, perubahan siang-malam dan cuaca, serta menjaga lingkungan sehat.",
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
      mainTopic: "Greetings, Numbers, Colors, Family, Classroom, Animals, and Body Parts",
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
};

export function getAvailableObjectives(
  grade: GradeLevel,
  subject: SubjectName
): LearningObjective[] {
  const phaseKey: "A" | "B" | "C" = grade <= 2 ? "A" : grade <= 4 ? "B" : "C";
  return CURRICULUM_PRESETS[subject][phaseKey].objectives;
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
 * sambil menjaga struktur Kurikulum Merdeka Fase A/B/C yang akurat.
 */
export function getCachedSyllabus(
  grade: GradeLevel,
  subject: SubjectName,
  selectedTpCodes?: string[]
): SyllabusOutput {
  const phaseKey: "A" | "B" | "C" = grade <= 2 ? "A" : grade <= 4 ? "B" : "C";
  const preset = CURRICULUM_PRESETS[subject][phaseKey];

  const chosenCodes = new Set(
    (selectedTpCodes ?? []).map((code) => code.trim()).filter(Boolean)
  );
  const filteredObjectives =
    chosenCodes.size > 0
      ? preset.objectives.filter((obj) => chosenCodes.has(obj.code))
      : preset.objectives;

  const finalObjectives =
    filteredObjectives.length > 0 ? filteredObjectives : preset.objectives;

  const focusedTopicTitle =
    chosenCodes.size > 0 && filteredObjectives.length > 0
      ? `${filteredObjectives.map((o) => o.subtopic).join(", ")} (Kelas ${grade})`
      : `${preset.mainTopic} (Kelas ${grade})`;

  return {
    grade,
    phase: getPhase(grade),
    subject,
    mainTopic: focusedTopicTitle,
    capaianPembelajaran: preset.cp,
    learningObjectives: finalObjectives,
    ageLanguageGuidelines: getAgeGuideline(grade),
  };
}
