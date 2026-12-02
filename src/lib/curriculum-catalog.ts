import type {
  GradeLevel,
  SchoolTrack,
  SubjectCategory,
  SubjectName,
} from "@/types/agents";

export interface SubjectCatalogItem {
  id: string;
  name: SubjectName;
  shortLabel: string;
  category: SubjectCategory;
  allowedTracks: SchoolTrack[];
  requiredGrades: GradeLevel[];
  optionalGrades: GradeLevel[];
  sampleTopics: string;
  supportsArabicScript: boolean;
  forbidArabicShortAnswer: boolean;
  strictVisualSensitivity: boolean;
  domainPromptGuidance: string;
}

const ALL_GRADES: GradeLevel[] = [1, 2, 3, 4, 5, 6];
const UPPER_GRADES: GradeLevel[] = [3, 4, 5, 6];
const FASE_A_GRADES: GradeLevel[] = [1, 2];

export const SUBJECT_CATALOG: SubjectCatalogItem[] = [
  // ==========================================================================
  // MAPEL INTI (SD & MI)
  // ==========================================================================
  {
    id: "matematika",
    name: "Matematika",
    shortLabel: "Matematika",
    category: "inti",
    allowedTracks: ["SD", "MI"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Bilangan, pecahan, keliling & luas, waktu, data",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: false,
    domainPromptGuidance:
      "Fokus pada bilangan, operasi hitung, geometri, pengukuran, dan pengolahan data sesuai fase.",
  },
  {
    id: "bahasa_indonesia",
    name: "Bahasa Indonesia",
    shortLabel: "B. Indonesia",
    category: "inti",
    allowedTracks: ["SD", "MI"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Cerita pendek, ide pokok, kalimat efektif, EYD",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: false,
    domainPromptGuidance:
      "Fokus pada literasi membaca, kosakata, tata bahasa, ejaan baku (EYD), dan pemahaman teks sesuai usia.",
  },
  {
    id: "ipas",
    name: "IPAS",
    shortLabel: "IPAS",
    category: "inti",
    allowedTracks: ["SD", "MI"],
    requiredGrades: UPPER_GRADES,
    optionalGrades: FASE_A_GRADES,
    sampleTopics: "Tumbuhan, metamorfosis, wujud zat, gaya, tata surya",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: false,
    domainPromptGuidance:
      "Untuk Kelas 1-2 bersifat pengenalan ringan alam dan lingkungan sekitar (panca indra, hewan, tumbuhan, cuaca); untuk Kelas 3-6 sesuai CP IPAS Kurikulum Merdeka.",
  },
  {
    id: "pendidikan_pancasila",
    name: "Pendidikan Pancasila",
    shortLabel: "Pancasila",
    category: "inti",
    allowedTracks: ["SD", "MI"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Sila Pancasila, hak & kewajiban, norma, musyawarah",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: false,
    domainPromptGuidance:
      "Fokus pada nilai Pancasila, aturan, hak & kewajiban, keberagaman Bhinneka Tunggal Ika, norma, dan musyawarah.",
  },
  {
    id: "bahasa_inggris",
    name: "Bahasa Inggris",
    shortLabel: "B. Inggris",
    category: "inti",
    allowedTracks: ["SD", "MI"],
    requiredGrades: UPPER_GRADES,
    optionalGrades: FASE_A_GRADES,
    sampleTopics: "Numbers, daily activities, past tense, directions",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: false,
    domainPromptGuidance:
      "Untuk Kelas 1-2 fokus pengenalan kosakata konkret harian; untuk Kelas 3-6 fokus kalimat fungsional, tata bahasa dasar, dan bacaan singkat.",
  },

  // ==========================================================================
  // PJOK (SD & MI)
  // ==========================================================================
  {
    id: "pjok",
    name: "PJOK",
    shortLabel: "PJOK",
    category: "pjok",
    allowedTracks: ["SD", "MI"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Gerak dasar, permainan bola, kebugaran, hidup sehat",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: false,
    domainPromptGuidance:
      "Fokus pada pola gerak lokomotor/non-lokomotor/manipulatif, aturan dasar permainan olahraga, senam, keselamatan, kebugaran jasmani, dan pola hidup bersih-sehat.",
  },

  // ==========================================================================
  // KESENIAN - 4 CABANG TERPISAH (SD & MI)
  // ==========================================================================
  {
    id: "seni_rupa",
    name: "Seni Rupa",
    shortLabel: "Seni Rupa",
    category: "kesenian",
    allowedTracks: ["SD", "MI"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Garis, warna primer-sekunder, bentuk, kolase, ragam hias",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: false,
    domainPromptGuidance:
      "KHUSUS cabang Seni Rupa (garis, warna, tekstur, bentuk, komposisi, kolase, kriya, ragam hias Nusantara). DILARANG mencampur materi Seni Musik, Tari, atau Teater.",
  },
  {
    id: "seni_musik",
    name: "Seni Musik",
    shortLabel: "Seni Musik",
    category: "kesenian",
    allowedTracks: ["SD", "MI"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Bunyi, tempo, pola ketukan, notasi angka, alat musik",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: false,
    domainPromptGuidance:
      "KHUSUS cabang Seni Musik (bunyi, tempo, irama, tangga nada, notasi angka, lagu anak/daerah, alat musik ritmis & melodis). DILARANG mencampur materi Seni Rupa, Tari, atau Teater.",
  },
  {
    id: "seni_tari",
    name: "Seni Tari",
    shortLabel: "Seni Tari",
    category: "kesenian",
    allowedTracks: ["SD", "MI"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Gerak tari, ruang-waktu-tenaga, pola lantai, tari daerah",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: false,
    domainPromptGuidance:
      "KHUSUS cabang Seni Tari (gerak tubuh, ruang-waktu-tenaga, ekspresi tari, pola lantai lurus/diagonal/melingkar, properti & tari tradisional Nusantara). DILARANG mencampur cabang seni lain.",
  },
  {
    id: "seni_teater",
    name: "Seni Teater",
    shortLabel: "Seni Teater",
    category: "kesenian",
    allowedTracks: ["SD", "MI"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Ekspresi wajah, pantomim, olah suara, peran, naskah pendek",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: false,
    domainPromptGuidance:
      "KHUSUS cabang Seni Teater (mimik/ekspresi, pantomim, artikulasi & intonasi suara, tokoh & watak, dialog pendek, bloking panggung sederhana). DILARANG mencampur cabang seni lain.",
  },

  // ==========================================================================
  // PENDIDIKAN AGAMA SD NEGERI - 6 AGAMA RESMI (EKSKLUSIF SD)
  // ==========================================================================
  {
    id: "pai_sd",
    name: "Pendidikan Agama Islam",
    shortLabel: "Agama Islam",
    category: "agama_sd",
    allowedTracks: ["SD"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Surah pendek, Rukun Iman & Islam, wudu, salat, akhlak mulia",
    supportsArabicScript: true,
    forbidArabicShortAnswer: true,
    strictVisualSensitivity: true,
    domainPromptGuidance:
      "EKSKLUSIF Pendidikan Agama Islam & Budi Pekerti SD Negeri (terpadu sesuai Permendikbudristek 12/2024). Jaga ruang lingkup terpadu SD, jangan mencampur ajaran agama lain, dan jangan memaksa pendalaman teknis 5 rumpun MI secara terpisah.",
  },
  {
    id: "pak_kristen",
    name: "Pendidikan Agama Kristen",
    shortLabel: "Agama Kristen",
    category: "agama_sd",
    allowedTracks: ["SD"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Kasih Allah, doa, kisah Alkitab, buah Roh, hidup rukun",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: true,
    domainPromptGuidance:
      "EKSKLUSIF Pendidikan Agama Kristen & Budi Pekerti SD Negeri. Gunakan istilah Alkitab/Kristen yang santun & akurat; DILARANG mencampur istilah atau ajaran agama lain.",
  },
  {
    id: "pak_katolik",
    name: "Pendidikan Agama Katolik",
    shortLabel: "Agama Katolik",
    category: "agama_sd",
    allowedTracks: ["SD"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Tanda Salib, doa harian, kisah Yesus, Sakramen dasar, kasih",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: true,
    domainPromptGuidance:
      "EKSKLUSIF Pendidikan Agama Katolik & Budi Pekerti SD Negeri. Gunakan istilah Gereja Katolik yang santun & akurat; DILARANG mencampur istilah atau ajaran agama lain.",
  },
  {
    id: "pah_hindu",
    name: "Pendidikan Agama Hindu",
    shortLabel: "Agama Hindu",
    category: "agama_sd",
    allowedTracks: ["SD"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Hyang Widhi, Tri Kaya Parisudha, Tri Hita Karana, Itihasa",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: true,
    domainPromptGuidance:
      "EKSKLUSIF Pendidikan Agama Hindu & Budi Pekerti SD Negeri. Gunakan istilah ajaran Hindu (Hyang Widhi Wasa, Dharma, Tri Kaya Parisudha, Tri Hita Karana, Panca Sraddha) secara akurat; DILARANG mencampur agama lain.",
  },
  {
    id: "pab_buddha",
    name: "Pendidikan Agama Buddha",
    shortLabel: "Agama Buddha",
    category: "agama_sd",
    allowedTracks: ["SD"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Kisah Siddhartha, Triratna, Pancasila Buddhis, Metta, Waisak",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: true,
    domainPromptGuidance:
      "EKSKLUSIF Pendidikan Agama Buddha & Budi Pekerti SD Negeri. Gunakan istilah ajaran Buddha (Triratna, Pancasila Buddhis, Metta, Brahmavihara, Jataka) secara akurat; DILARANG mencampur agama lain.",
  },
  {
    id: "pakh_khonghucu",
    name: "Pendidikan Agama Khonghucu",
    shortLabel: "Agama Khonghucu",
    category: "agama_sd",
    allowedTracks: ["SD"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Tian, Nabi Kongzi, Xiao (bakti), Wu Chang, sikap Junzi",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: true,
    domainPromptGuidance:
      "EKSKLUSIF Pendidikan Agama Khonghucu & Budi Pekerti SD Negeri. Gunakan istilah ajaran Khonghucu (Tian, Nabi Kongzi, Xiao, Li, Wu Chang, Ba De, Junzi) secara akurat; DILARANG mencampur agama lain.",
  },

  // ==========================================================================
  // MAPEL KHAS MADRASAH IBTIDAIYAH - 5 MAPEL (EKSKLUSIF MI)
  // ==========================================================================
  {
    id: "mi_quran_hadis",
    name: "Al-Qur'an Hadis",
    shortLabel: "Al-Qur'an Hadis",
    category: "khas_mi",
    allowedTracks: ["MI"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Hijaiyah, surah Juz Amma, tajwid dasar, hadis pilihan",
    supportsArabicScript: true,
    forbidArabicShortAnswer: true,
    strictVisualSensitivity: true,
    domainPromptGuidance:
      "EKSKLUSIF Mapel Al-Qur'an Hadis MI (KMA 450/2024). Fokus huruf hijaiyah, harakat, surah pendek Juz Amma, hukum bacaan tajwid sesuai fase, dan hadis pilihan. JANGAN melebar ke tata cara fikih atau kronologi SKI.",
  },
  {
    id: "mi_akidah_akhlak",
    name: "Akidah Akhlak",
    shortLabel: "Akidah Akhlak",
    category: "khas_mi",
    allowedTracks: ["MI"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Syahadat, kalimat thayyibah, Asmaul Husna, Rukun Iman, adab",
    supportsArabicScript: true,
    forbidArabicShortAnswer: true,
    strictVisualSensitivity: true,
    domainPromptGuidance:
      "EKSKLUSIF Mapel Akidah Akhlak MI (KMA 450/2024). Fokus keimanan (Rukun Iman, Asmaul Husna, kalimat thayyibah) dan akhlak terpuji/tercela serta adab harian. JANGAN melebar ke tajwid Al-Qur'an atau hukum fikih detail.",
  },
  {
    id: "mi_fikih",
    name: "Fikih",
    shortLabel: "Fikih",
    category: "khas_mi",
    allowedTracks: ["MI"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Taharah & wudu, salat fardu/sunnah, puasa, zakat, halal-haram",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: true,
    domainPromptGuidance:
      "EKSKLUSIF Mapel Fikih MI (KMA 450/2024). Fokus tata cara, syarat, rukun, dan hukum ibadah praktis (taharah, wudu, tayamum, salat, puasa, zakat, kurban, halal-haram, muamalah dasar). JANGAN melebar ke kisah sejarah SKI atau tajwid.",
  },
  {
    id: "mi_ski",
    name: "SKI",
    shortLabel: "SKI",
    category: "khas_mi",
    allowedTracks: ["MI"],
    requiredGrades: UPPER_GRADES,
    optionalGrades: [],
    sampleTopics: "Sirah Nabi Muhammad SAW, Hijrah, Khulafaur Rasyidin, Wali Songo",
    supportsArabicScript: false,
    forbidArabicShortAnswer: false,
    strictVisualSensitivity: true,
    domainPromptGuidance:
      "EKSKLUSIF Mapel Sejarah Kebudayaan Islam (SKI) MI Kelas 3-6 (KMA 450/2024). Kelas 3-4: Arab pra-Islam, keteladanan & dakwah Nabi Muhammad SAW, Isra Mikraj, Hijrah. Kelas 5-6: pembinaan Madinah, Fathu Makkah, Khulafaur Rasyidin, Wali Songo.",
  },
  {
    id: "mi_bahasa_arab",
    name: "Bahasa Arab",
    shortLabel: "Bahasa Arab",
    category: "khas_mi",
    allowedTracks: ["MI"],
    requiredGrades: ALL_GRADES,
    optionalGrades: [],
    sampleTopics: "Mufrodat harian, ta'aruf, sekolah, jam, isim isyarah & dhamir",
    supportsArabicScript: true,
    forbidArabicShortAnswer: true,
    strictVisualSensitivity: false,
    domainPromptGuidance:
      "EKSKLUSIF Mapel Bahasa Arab MI (KMA 450/2024). Fokus mufrodat (kosakata), hiwar (percakapan), bacaan pendek, dan struktur kalimat sederhana. Sertakan teks Arab berharakat jelas; tambah transliterasi Latin untuk Fase A-B. DILARANG meminta siswa mengetik huruf Arab di short_answer.",
  },
];

export const ALL_SUBJECT_NAMES: SubjectName[] = SUBJECT_CATALOG.map((item) => item.name);

const SUBJECT_META_MAP = new Map<SubjectName, SubjectCatalogItem>(
  SUBJECT_CATALOG.map((item) => [item.name, item])
);

export function isValidSchoolTrack(value: unknown): value is SchoolTrack {
  return value === "SD" || value === "MI";
}

export function normalizeSchoolTrack(value: unknown): SchoolTrack {
  return value === "MI" ? "MI" : "SD";
}

export function getSubjectMeta(subject: SubjectName): SubjectCatalogItem | undefined {
  return SUBJECT_META_MAP.get(subject);
}

export function isSubjectAvailableForGrade(
  item: SubjectCatalogItem,
  grade: GradeLevel
): boolean {
  return item.requiredGrades.includes(grade) || item.optionalGrades.includes(grade);
}

export function isIntroGradeForSubject(
  subject: SubjectName,
  grade: GradeLevel
): boolean {
  const meta = getSubjectMeta(subject);
  if (!meta) return false;
  return meta.optionalGrades.includes(grade) && !meta.requiredGrades.includes(grade);
}

export function getSubjectsForSelection(
  track: SchoolTrack,
  grade: GradeLevel
): SubjectCatalogItem[] {
  return SUBJECT_CATALOG.filter(
    (item) => item.allowedTracks.includes(track) && isSubjectAvailableForGrade(item, grade)
  );
}

export function buildScopeKey(
  track: SchoolTrack,
  grade: GradeLevel,
  subject: SubjectName
): string {
  const meta = getSubjectMeta(subject);
  return `${track}:${grade}:${meta?.id ?? subject.toLowerCase().replace(/\s+/g, "_")}`;
}

export function getTrackDisplayLabel(track: SchoolTrack): string {
  return track === "MI" ? "Madrasah Ibtidaiyah (MI)" : "SD Negeri";
}

export function getRegulationLabel(track: SchoolTrack, subject: SubjectName): string {
  const meta = getSubjectMeta(subject);
  if (track === "MI" && meta?.category === "khas_mi") {
    return "Kurikulum Merdeka MI (KMA No. 450 Tahun 2024)";
  }
  return track === "MI"
    ? "Kurikulum Merdeka Madrasah Ibtidaiyah (KMA 450/2024 & Permendikbudristek 12/2024)"
    : "Kurikulum Merdeka SD (Permendikbudristek No. 12 Tahun 2024)";
}

export function validateTrackGradeSubject(
  track: SchoolTrack,
  grade: GradeLevel,
  subject: string
):
  | { valid: true; meta: SubjectCatalogItem; scopeKey: string }
  | { valid: false; error: string } {
  if (!Number.isInteger(grade) || grade < 1 || grade > 6) {
    return { valid: false, error: "Kelas tidak valid. Pilih kelas 1 hingga 6." };
  }

  const meta = SUBJECT_META_MAP.get(subject as SubjectName);
  if (!meta) {
    return { valid: false, error: `Mata pelajaran "${subject}" tidak terdaftar di katalog.` };
  }

  if (!meta.allowedTracks.includes(track)) {
    if (track === "SD") {
      return {
        valid: false,
        error: `Mata pelajaran "${meta.name}" adalah mapel khas Madrasah Ibtidaiyah (MI) dan tidak tersedia di jalur SD Negeri.`,
      };
    }
    return {
      valid: false,
      error: `Mata pelajaran "${meta.name}" adalah pilihan agama SD Negeri dan tidak tersedia di jalur MI (gunakan rumpun mapel khas MI).`,
    };
  }

  if (!isSubjectAvailableForGrade(meta, grade)) {
    const minGrade = Math.min(...meta.requiredGrades);
    return {
      valid: false,
      error: `Mata pelajaran "${meta.name}" baru mulai diajarkan pada Kelas ${minGrade}–6 dan tidak tersedia untuk Kelas ${grade}.`,
    };
  }

  return {
    valid: true,
    meta,
    scopeKey: buildScopeKey(track, grade, meta.name),
  };
}

export function getFallbackValidSubject(
  track: SchoolTrack,
  grade: GradeLevel,
  currentSubject: SubjectName
): { subject: SubjectName; changed: boolean; reason?: string } {
  const check = validateTrackGradeSubject(track, grade, currentSubject);
  if (check.valid) {
    return { subject: currentSubject, changed: false };
  }

  const available = getSubjectsForSelection(track, grade);
  const nextSubject = available[0]?.name ?? "Matematika";
  return {
    subject: nextSubject,
    changed: true,
    reason: check.error,
  };
}
