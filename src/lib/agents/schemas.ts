import { Type, type Schema } from "@google/genai";
import { ALL_SUBJECT_NAMES } from "@/lib/curriculum-catalog";

/**
 * Structured Output JSON Schemas untuk AI Agent pada Gemini Flash.
 */

// ---------------------------------------------------------------------------
// AGENT 1: SYLLABUS COLLECTOR SCHEMA
// ---------------------------------------------------------------------------
export const syllabusAgentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    schoolTrack: {
      type: Type.STRING,
      enum: ["SD", "MI"],
      description: "Jalur satuan pendidikan: SD (SD Negeri/Umum) atau MI (Madrasah Ibtidaiyah)",
    },
    grade: { type: Type.INTEGER, description: "Tingkat kelas SD/MI (1 sampai 6)" },
    phase: {
      type: Type.STRING,
      enum: ["Fase A (Kelas 1-2)", "Fase B (Kelas 3-4)", "Fase C (Kelas 5-6)"],
    },
    subject: {
      type: Type.STRING,
      enum: ALL_SUBJECT_NAMES,
    },
    mainTopic: { type: Type.STRING, description: "Judul topik utama yang dipelajari" },
    capaianPembelajaran: {
      type: Type.STRING,
      description: "Ringkasan Capaian Pembelajaran (CP) Kurikulum Merdeka yang sesuai kelas",
    },
    learningObjectives: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          code: { type: Type.STRING, description: "Kode singkat kompetensi, misal MTK-4.1" },
          description: { type: Type.STRING, description: "Tujuan pembelajaran spesifik" },
          subtopic: { type: Type.STRING, description: "Nama subtopik ringkas" },
          cognitiveLevel: {
            type: Type.STRING,
            description: "Level kognitif Bloom sesuai usia, misal C2 Memahami atau C3 Menerapkan",
          },
        },
        required: ["code", "description", "subtopic", "cognitiveLevel"],
      },
    },
    ageLanguageGuidelines: {
      type: Type.STRING,
      description: "Panduan gaya bahasa dan panjang kalimat sesuai usia anak kelas tersebut",
    },
  },
  required: [
    "grade",
    "phase",
    "subject",
    "mainTopic",
    "capaianPembelajaran",
    "learningObjectives",
    "ageLanguageGuidelines",
  ],
};

// ---------------------------------------------------------------------------
// AGENT 2: MATERIAL RESEARCHER SCHEMA
// ---------------------------------------------------------------------------
export const materialAgentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Judul materi menarik dan ramah anak" },
    pedagogicalMode: {
      type: Type.STRING,
      enum: ["normal", "remedial", "reinforce", "enrichment"],
    },
    introMessage: {
      type: Type.STRING,
      description: "Sapaan hangat singkat pengantar belajar sesuai usia siswa SD",
    },
    keyPoints: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          explanation: {
            type: Type.STRING,
            description: "Penjelasan ringkas dan sangat mudah dipahami anak sesuai kelasnya",
          },
          example: {
            type: Type.STRING,
            description: "Contoh konkret dari kehidupan sehari-hari anak Indonesia",
          },
        },
        required: ["title", "explanation", "example"],
      },
    },
    funFact: {
      type: Type.STRING,
      description: "Satu fakta seru atau tips ingat cepat untuk anak",
    },
    remedialSpotlight: {
      type: Type.STRING,
      description:
        "Catatan khusus pelurusan miskonsepsi jika mode remedial/reinforce, atau tantangan baru jika enrichment",
    },
  },
  required: ["title", "pedagogicalMode", "introMessage", "keyPoints", "funFact"],
};

// ---------------------------------------------------------------------------
// AGENT 3: QUESTION GENERATOR SCHEMA
// ---------------------------------------------------------------------------
export const questionGeneratorSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    sessionTheme: {
      type: Type.STRING,
      description: "Tema ceria untuk sesi latihan ini, misal Petualangan Pecahan di Pasar",
    },
    adaptiveStrategyUsed: {
      type: Type.STRING,
      description:
        "Penjelasan singkat bagaimana soal disesuaikan dengan kelas dan feedback Agent 4 sebelumnya",
    },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "ID unik soal, misal Q1, Q2, Q3" },
          format: {
            type: Type.STRING,
            enum: [
              "multiple_choice",
              "short_answer",
              "matching",
              "true_false",
              "story_problem",
            ],
          },
          competencyCode: { type: Type.STRING },
          competencyName: { type: Type.STRING },
          difficulty: {
            type: Type.STRING,
            enum: ["mudah", "sedang", "menantang"],
          },
          storyContext: {
            type: Type.STRING,
            description: "Cerita pendek kontekstual jika format adalah story_problem",
          },
          prompt: { type: Type.STRING, description: "Teks pertanyaan utama yang jelas" },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              "Opsi jawaban untuk multiple_choice, story_problem (3 opsi kelas 1-2, 4 opsi kelas 3-6), atau ['Benar','Salah'] untuk true_false",
          },
          correctAnswer: {
            type: Type.STRING,
            description:
              "Jawaban benar persis seperti salah satu options (atau 'Benar'/'Salah', atau jawaban singkat utama, atau 'MATCHED' untuk format matching)",
          },
          acceptedAnswers: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Variasi jawaban benar untuk short_answer (angka/kata ekuivalen)",
          },
          matchingPairs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                left: { type: Type.STRING },
                right: { type: Type.STRING },
              },
              required: ["id", "left", "right"],
            },
            description: "Pasangan yang benar (3 pasang untuk kelas 1-2, 4 pasang untuk kelas 3-6) khusus format matching",
          },
          hint: {
            type: Type.STRING,
            description: "Petunjuk lembut tanpa membocorkan langsung jawabannya",
          },
          explanation: {
            type: Type.STRING,
            description: "Pembahasan singkat langkah penyelesaian yang mudah dipahami anak",
          },
          needsVisual: {
            type: Type.BOOLEAN,
            description:
              "True jika gambar/diagram membuat soal jauh lebih jelas dan menarik (pecahan, bangun datar, jam, rangkaian listrik, hitung benda/operasi bergambar kelas 1-2, diagram batang, rantai makanan, siklus air, tumbuhan, hewan, budaya). False hanya untuk soal bahasa/teks murni yang tidak terbantu gambar.",
          },
          visualPrompt: {
            type: Type.STRING,
            description:
              "Deskripsi rinci namun singkat tentang objek, label, dan susunan gambar yang harus ditampilkan jika needsVisual=true (wajib jelas agar Agent 5 bisa menggambar ilustrasi akurat tanpa membocorkan jawaban)",
          },
          visualSpec: {
            type: Type.OBJECT,
            description:
              "Spesifikasi terstruktur untuk Agent 5 Hybrid jika needsVisual=true. Pilih kind yang paling cocok dan relevan dengan soal.",
            properties: {
              kind: {
                type: Type.STRING,
                enum: [
                  "fraction_circle",
                  "fraction_bar",
                  "shape",
                  "analog_clock",
                  "electric_circuit",
                  "plant_parts",
                  "visual_arithmetic",
                  "bar_chart",
                  "counting_grid",
                  "icon_illustration",
                  "wikimedia_photo",
                  "custom_svg",
                ],
              },
              caption: { type: Type.STRING },
              totalParts: { type: Type.INTEGER, description: "Untuk pecahan (2 sampai 12)" },
              shadedParts: { type: Type.INTEGER, description: "Bagian diwarnai pada pecahan" },
              shapeType: {
                type: Type.STRING,
                enum: ["rectangle", "square", "triangle", "circle"],
              },
              widthLabel: { type: Type.STRING, description: "Misal '8 cm' atau 's = 6 cm'" },
              heightLabel: { type: Type.STRING, description: "Misal '4 cm'" },
              hour: { type: Type.INTEGER, description: "Jam 1 sampai 12 untuk analog_clock" },
              minute: { type: Type.INTEGER, description: "Menit 0 sampai 59 untuk analog_clock" },
              circuitType: {
                type: Type.STRING,
                enum: ["series", "parallel", "mixed"],
                description: "Jenis rangkaian listrik: series (seri), parallel (paralel), atau mixed (campuran)",
              },
              bulbCount: {
                type: Type.INTEGER,
                description: "Jumlah lampu pada rangkaian listrik (2 atau 3)",
              },
              switchState: {
                type: Type.STRING,
                enum: ["all_closed", "s1_open", "s2_open", "main_open"],
                description: "Kondisi saklar pada rangkaian listrik: all_closed, s1_open, s2_open, atau main_open",
              },
              showPowerState: {
                type: Type.BOOLEAN,
                description:
                  "True jika lampu boleh ditampilkan menyala/padam langsung; false jika soal menanyakan prediksi lampu mana yang menyala/padam agar tidak membocorkan jawaban",
              },
              highlightPart: {
                type: Type.STRING,
                enum: ["bunga", "daun", "batang", "akar", "all"],
                description:
                  "Untuk plant_parts: pilih 'bunga'|'daun'|'batang'|'akar' untuk panah tunggal bertanda '?', atau 'all' untuk label nomor tetap 1=Bunga, 2=Daun, 3=Batang, 4=Akar",
              },
              operator: {
                type: Type.STRING,
                enum: ["+", "-"],
                description: "Operasi penjumlahan (+) atau pengurangan (-) untuk visual_arithmetic kelas 1-2",
              },
              leftCount: {
                type: Type.INTEGER,
                description: "Jumlah benda kelompok pertama (1 sampai 10) untuk visual_arithmetic",
              },
              rightCount: {
                type: Type.INTEGER,
                description: "Jumlah benda yang ditambah atau dikurangi (1 sampai 10) untuk visual_arithmetic",
              },
              chartTitle: {
                type: Type.STRING,
                description: "Judul singkat diagram batang untuk bar_chart",
              },
              chartItems: {
                type: Type.ARRAY,
                description: "2 sampai 5 batang data untuk bar_chart",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.INTEGER },
                  },
                  required: ["label", "value"],
                },
              },
              iconKey: {
                type: Type.STRING,
                description:
                  "Kata kunci benda sederhana untuk counting_grid, visual_arithmetic, atau icon_illustration (misal: apple, banana, orange, cat, dog, bird, fish, butterfly, flower, tree, book, pencil, ball, star, sun, cloud, rain, house, car, bicycle, cake)",
              },
              count: { type: Type.INTEGER, description: "Jumlah benda (1 sampai 12) untuk counting_grid" },
              searchQuery: {
                type: Type.STRING,
                description:
                  "Kata kunci foto nyata yang sangat spesifik dalam Bahasa Inggris untuk wikimedia_photo (hanya untuk foto hewan/tumbuhan/budaya nyata, BUKAN diagram listrik/matematika)",
              },
            },
            required: ["kind"],
          },
        },
        required: [
          "id",
          "format",
          "competencyCode",
          "competencyName",
          "difficulty",
          "prompt",
          "correctAnswer",
          "hint",
          "explanation",
          "needsVisual",
        ],
      },
    },
  },
  required: ["sessionTheme", "adaptiveStrategyUsed", "questions"],
};

// ---------------------------------------------------------------------------
// AGENT 4: EVALUATOR & LEARNING ANALYST SCHEMA (TERMASUK FEEDBACK LOOP)
// ---------------------------------------------------------------------------
export const evaluatorAgentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.INTEGER, description: "Skor akhir 0-100 sesuai hasil koreksi" },
    correctCount: { type: Type.INTEGER },
    totalQuestions: { type: Type.INTEGER },
    starRating: { type: Type.INTEGER, description: "Jumlah bintang 1, 2, atau 3" },
    badgeTitle: {
      type: Type.STRING,
      description: "Gelar penyemangat anak, misal Penjelajah Hebat atau Bintang Matematika",
    },
    kidFriendlySummary: {
      type: Type.STRING,
      description: "Apresiasi dan saran hangat dalam bahasa ramah anak",
    },
    parentTeacherNote: {
      type: Type.STRING,
      description: "Catatan analitis ringkas untuk orang tua/guru mendampingi anak di rumah",
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    areasToImprove: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    competencyAnalysis: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          competencyCode: { type: Type.STRING },
          competencyName: { type: Type.STRING },
          masteryLevel: {
            type: Type.STRING,
            enum: ["belum_menguasai", "mulai_berkembang", "mahir"],
          },
          accuracyPercent: { type: Type.INTEGER },
          insight: { type: Type.STRING },
        },
        required: [
          "competencyCode",
          "competencyName",
          "masteryLevel",
          "accuracyPercent",
          "insight",
        ],
      },
    },
    questionReviews: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          questionId: { type: Type.STRING },
          isCorrect: { type: Type.BOOLEAN },
          status: {
            type: Type.STRING,
            enum: ["correct", "partial", "incorrect"],
          },
          creditPercent: {
            type: Type.INTEGER,
            description:
              "Nilai kebenaran soal 0 sampai 100. Untuk needsSemanticEvaluation=false wajib sama persis dengan input; untuk needsSemanticEvaluation=true hitung persentase kebenaran konsep dari jawaban uraian siswa.",
          },
          partialCreditReason: {
            type: Type.STRING,
            description:
              "Penjelasan singkat bagian jawaban mana yang sudah benar sehingga mendapat nilai parsial (isi jika 1 <= creditPercent <= 99)",
          },
          studentAnswerDisplay: { type: Type.STRING },
          correctAnswerDisplay: { type: Type.STRING },
          friendlyFeedback: { type: Type.STRING },
          studyTip: { type: Type.STRING },
        },
        required: [
          "questionId",
          "isCorrect",
          "status",
          "creditPercent",
          "studentAnswerDisplay",
          "correctAnswerDisplay",
          "friendlyFeedback",
          "studyTip",
        ],
      },
    },
    feedbackForAgent2: {
      type: Type.OBJECT,
      description: "Structured feedback untuk Agent 2 (Material Researcher) pada sesi berikutnya",
      properties: {
        mode: {
          type: Type.STRING,
          enum: ["remedial", "reinforce", "enrichment"],
        },
        topicsToReexplain: { type: Type.ARRAY, items: { type: Type.STRING } },
        misconceptionsDetected: { type: Type.ARRAY, items: { type: Type.STRING } },
        preferredApproach: { type: Type.STRING },
        focusSubtopics: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: [
        "mode",
        "topicsToReexplain",
        "misconceptionsDetected",
        "preferredApproach",
        "focusSubtopics",
      ],
    },
    feedbackForAgent3: {
      type: Type.OBJECT,
      description: "Structured feedback untuk Agent 3 (Question Generator) pada sesi berikutnya",
      properties: {
        nextDifficulty: {
          type: Type.STRING,
          enum: ["mudah", "sedang", "menantang"],
        },
        targetCompetencies: { type: Type.ARRAY, items: { type: Type.STRING } },
        prioritizedFormats: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            enum: [
              "multiple_choice",
              "short_answer",
              "matching",
              "true_false",
              "story_problem",
            ],
          },
        },
        scaffoldingLevel: {
          type: Type.STRING,
          enum: ["tinggi", "sedang", "rendah"],
        },
        avoidRepetitionNote: { type: Type.STRING },
        recommendedActionLabel: {
          type: Type.STRING,
          description: "Label tombol latihan lanjutan ramah anak, misal Latihan Seru Pecahan Dasar",
        },
      },
      required: [
        "nextDifficulty",
        "targetCompetencies",
        "prioritizedFormats",
        "scaffoldingLevel",
        "avoidRepetitionNote",
        "recommendedActionLabel",
      ],
    },
  },
  required: [
    "score",
    "correctCount",
    "totalQuestions",
    "starRating",
    "badgeTitle",
    "kidFriendlySummary",
    "parentTeacherNote",
    "strengths",
    "areasToImprove",
    "competencyAnalysis",
    "questionReviews",
    "feedbackForAgent2",
    "feedbackForAgent3",
  ],
};

// ---------------------------------------------------------------------------
// AGENT 5: SIMPLE VISUAL ILLUSTRATOR SCHEMA
// ---------------------------------------------------------------------------
export const visualIllustratorSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questionId: { type: Type.STRING },
    svgCode: {
      type: Type.STRING,
      description:
        "Kode inline <svg viewBox='0 0 320 200' xmlns='http://www.w3.org/2000/svg'>...</svg> yang rapi, langsung dikenali anak SD, sesuai konteks soal, tanpa script/image eksternal, dan tidak membocorkan kunci jawaban",
    },
    altText: {
      type: Type.STRING,
      description: "Deskripsi aksesibilitas singkat dari gambar SVG",
    },
    caption: {
      type: Type.STRING,
      description: "Keterangan singkat di bawah gambar tanpa membocorkan kunci jawaban",
    },
  },
  required: ["questionId", "svgCode", "altText", "caption"],
};

// ---------------------------------------------------------------------------
// AGENT 6: QUESTION QUALITY, LOGIC & CURRICULUM AUDITOR SCHEMA
// ---------------------------------------------------------------------------
export const auditorAgentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    auditItems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id_soal: { type: Type.STRING, description: "ID soal yang diaudit, misal Q1, Q2" },
          status: {
            type: Type.STRING,
            enum: ["LOLOS", "REVISI"],
            description: "LOLOS jika bebas cacat logika/relevansi, REVISI jika perlu diperbaiki",
          },
          temuan_logika_relevansi: {
            type: Type.STRING,
            description: "Ringkasan padat hasil pemeriksaan logika, perhitungan, fisika/sains, dan relevansi",
          },
          perbaikan_soal: {
            type: Type.OBJECT,
            description: "Diisi HANYA jika status=REVISI dengan field yang perlu diperbaiki secara tuntas",
            properties: {
              prompt: { type: Type.STRING },
              storyContext: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.STRING },
              acceptedAnswers: { type: Type.ARRAY, items: { type: Type.STRING } },
              matchingPairs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    left: { type: Type.STRING },
                    right: { type: Type.STRING },
                  },
                  required: ["id", "left", "right"],
                },
              },
              hint: { type: Type.STRING },
              explanation: { type: Type.STRING },
              needsVisual: { type: Type.BOOLEAN },
              visualPrompt: { type: Type.STRING },
              visualSpec: {
                type: Type.OBJECT,
                properties: {
                  kind: {
                    type: Type.STRING,
                    enum: [
                      "fraction_circle",
                      "fraction_bar",
                      "shape",
                      "analog_clock",
                      "electric_circuit",
                      "plant_parts",
                      "visual_arithmetic",
                      "bar_chart",
                      "counting_grid",
                      "icon_illustration",
                      "wikimedia_photo",
                      "custom_svg",
                    ],
                  },
                  caption: { type: Type.STRING },
                  totalParts: { type: Type.INTEGER },
                  shadedParts: { type: Type.INTEGER },
                  shapeType: {
                    type: Type.STRING,
                    enum: ["rectangle", "square", "triangle", "circle"],
                  },
                  widthLabel: { type: Type.STRING },
                  heightLabel: { type: Type.STRING },
                  hour: { type: Type.INTEGER },
                  minute: { type: Type.INTEGER },
                  circuitType: {
                    type: Type.STRING,
                    enum: ["series", "parallel", "mixed"],
                  },
                  bulbCount: { type: Type.INTEGER },
                  switchState: {
                    type: Type.STRING,
                    enum: ["all_closed", "s1_open", "s2_open", "main_open"],
                  },
                  showPowerState: { type: Type.BOOLEAN },
                  highlightPart: {
                    type: Type.STRING,
                    enum: ["bunga", "daun", "batang", "akar", "all"],
                  },
                  operator: { type: Type.STRING, enum: ["+", "-"] },
                  leftCount: { type: Type.INTEGER },
                  rightCount: { type: Type.INTEGER },
                  chartTitle: { type: Type.STRING },
                  chartItems: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING },
                        value: { type: Type.INTEGER },
                      },
                      required: ["label", "value"],
                    },
                  },
                  iconKey: { type: Type.STRING },
                  count: { type: Type.INTEGER },
                  searchQuery: { type: Type.STRING },
                },
                required: ["kind"],
              },
            },
          },
        },
        required: ["id_soal", "status", "temuan_logika_relevansi"],
      },
    },
  },
  required: ["auditItems"],
};
