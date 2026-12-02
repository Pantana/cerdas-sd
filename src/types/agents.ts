export type GradeLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type SchoolTrack = "SD" | "MI";

export type SubjectCategory = "inti" | "pjok" | "kesenian" | "agama_sd" | "khas_mi";

export type SubjectName =
  // Mapel Inti (SD & MI)
  | "Matematika"
  | "Bahasa Indonesia"
  | "IPAS"
  | "Pendidikan Pancasila"
  | "Bahasa Inggris"
  // PJOK (SD & MI)
  | "PJOK"
  // Kesenian - 4 cabang terpisah (SD & MI)
  | "Seni Rupa"
  | "Seni Musik"
  | "Seni Tari"
  | "Seni Teater"
  // Pendidikan Agama SD Negeri - 6 agama resmi (Eksklusif SD)
  | "Pendidikan Agama Islam"
  | "Pendidikan Agama Kristen"
  | "Pendidikan Agama Katolik"
  | "Pendidikan Agama Hindu"
  | "Pendidikan Agama Buddha"
  | "Pendidikan Agama Khonghucu"
  // Mapel Khas Madrasah Ibtidaiyah (Eksklusif MI)
  | "Al-Qur'an Hadis"
  | "Akidah Akhlak"
  | "Fikih"
  | "SKI"
  | "Bahasa Arab";

export type CurriculumPhase = "Fase A (Kelas 1-2)" | "Fase B (Kelas 3-4)" | "Fase C (Kelas 5-6)";

export type QuestionFormat =
  | "multiple_choice"
  | "short_answer"
  | "matching"
  | "true_false"
  | "story_problem";

export type DifficultyLevel = "mudah" | "sedang" | "menantang";

export type AdaptiveMode = "normal" | "remedial" | "reinforce" | "enrichment";

export type MasteryLevel = "belum_menguasai" | "mulai_berkembang" | "mahir";

// ============================================================================
// AGENT 1: SYLLABUS COLLECTOR OUTPUT
// ============================================================================
export interface LearningObjective {
  code: string;
  description: string;
  subtopic: string;
  cognitiveLevel: string; // e.g., "C1 Mengingat", "C2 Memahami", "C3 Menerapkan", "C4 Menganalisis"
}

export interface SyllabusOutput {
  schoolTrack?: SchoolTrack;
  grade: GradeLevel;
  phase: CurriculumPhase;
  subject: SubjectName;
  mainTopic: string;
  capaianPembelajaran: string;
  learningObjectives: LearningObjective[];
  ageLanguageGuidelines: string;
}

// ============================================================================
// AGENT 2: MATERIAL RESEARCHER OUTPUT
// ============================================================================
export interface MaterialKeyPoint {
  title: string;
  explanation: string;
  example: string;
}

export interface MaterialOutput {
  title: string;
  pedagogicalMode: AdaptiveMode;
  introMessage: string;
  keyPoints: MaterialKeyPoint[];
  funFact: string;
  remedialSpotlight?: string;
}

// ============================================================================
// AGENT 3: QUESTION GENERATOR OUTPUT
// ============================================================================
export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export type VisualKind =
  | "fraction_circle"
  | "fraction_bar"
  | "shape"
  | "analog_clock"
  | "electric_circuit"
  | "plant_parts"
  | "visual_arithmetic"
  | "bar_chart"
  | "counting_grid"
  | "icon_illustration"
  | "wikimedia_photo"
  | "custom_svg";

export interface ChartDataItem {
  label: string;
  value: number;
}

export interface VisualSpec {
  kind: VisualKind;
  caption?: string;
  // fraction_circle / fraction_bar
  totalParts?: number;
  shadedParts?: number;
  // shape
  shapeType?: "rectangle" | "square" | "triangle" | "circle";
  widthLabel?: string;
  heightLabel?: string;
  // analog_clock
  hour?: number;
  minute?: number;
  // electric_circuit
  circuitType?: "series" | "parallel" | "mixed";
  bulbCount?: number;
  switchState?: "all_closed" | "s1_open" | "s2_open" | "main_open";
  showPowerState?: boolean;
  // plant_parts (1=Bunga, 2=Daun, 3=Batang, 4=Akar, atau panah tunggal '?' pada bagian tertentu)
  highlightPart?: "bunga" | "daun" | "batang" | "akar" | "all";
  // visual_arithmetic
  operator?: "+" | "-";
  leftCount?: number;
  rightCount?: number;
  // bar_chart
  chartTitle?: string;
  chartItems?: ChartDataItem[];
  // counting_grid / icon_illustration / visual_arithmetic
  iconKey?: string;
  count?: number;
  // wikimedia_photo
  searchQuery?: string;
}

export interface GeneratedQuestion {
  id: string;
  format: QuestionFormat;
  /** Alias opsional untuk kompatibilitas JSON soal eksternal/lama (default: multiple_choice) */
  type?: QuestionFormat;
  competencyCode: string;
  competencyName: string;
  difficulty: DifficultyLevel;
  prompt: string;
  storyContext?: string;
  // Format-specific fields
  options?: string[]; // multiple_choice, story_problem (when MCQ), true_false
  correctAnswer: string; // MCQ option text, true/false ("Benar"|"Salah"), or primary short answer
  acceptedAnswers?: string[]; // short_answer variations (case-insensitive)
  matchingPairs?: MatchingPair[]; // matching format
  hint: string;
  explanation: string;
  // Trigger for Agent 5 (Hybrid Visual Resolver) atau referensi slug Bank SVG (`svg_illustrations`)
  needsVisual: boolean;
  illustration_id?: string;
  visualPrompt?: string;
  visualSpec?: VisualSpec;
}

export interface QuestionBankOutput {
  sessionTheme: string;
  adaptiveStrategyUsed: string;
  questions: GeneratedQuestion[];
}

// ============================================================================
// AGENT 5: HYBRID VISUAL ILLUSTRATOR OUTPUT
// ============================================================================
export interface VisualIllustration {
  questionId: string;
  sourceType: "geometry_svg" | "custom_svg" | "twemoji_icon" | "twemoji_grid" | "wikimedia_photo";
  svgCode?: string;
  imageUrl?: string;
  gridCount?: number;
  altText: string;
  caption: string;
  attribution?: string;
}

// ============================================================================
// AGENT 6: QUESTION QUALITY, LOGIC & CURRICULUM AUDITOR OUTPUT
// ============================================================================
export interface QuestionRevisionPatch {
  prompt?: string;
  storyContext?: string;
  options?: string[];
  correctAnswer?: string;
  acceptedAnswers?: string[];
  matchingPairs?: MatchingPair[];
  hint?: string;
  explanation?: string;
  needsVisual?: boolean;
  visualPrompt?: string;
  visualSpec?: VisualSpec;
}

export interface QuestionAuditItem {
  id_soal: string;
  status: "LOLOS" | "REVISI";
  temuan_logika_relevansi: string;
  perbaikan_soal?: QuestionRevisionPatch;
}

export interface QuestionAuditOutput {
  auditItems: QuestionAuditItem[];
}

// ============================================================================
// COMBINED QUIZ SESSION PAYLOAD (API -> CLIENT)
// ============================================================================
export interface QuizQuestionWithVisual extends GeneratedQuestion {
  illustration?: VisualIllustration;
}

export interface QuizSessionPayload {
  sessionId: string;
  sessionNumber: number;
  schoolTrack: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  scopeKey: string;
  isDemoMode: boolean;
  syllabus: SyllabusOutput;
  material: MaterialOutput;
  adaptiveStrategyUsed: string;
  questions: QuizQuestionWithVisual[];
  telemetry: {
    visualsRequested: number;
    visualsGenerated: number;
    generationTimeMs: number;
    auditedCount?: number;
    revisedCount?: number;
  };
}

// ============================================================================
// STUDENT ANSWERS (CLIENT -> EVALUATE API)
// ============================================================================
export type StudentAnswerValue = string | Record<string, string>;

export interface StudentSubmissionItem {
  questionId: string;
  answer: StudentAnswerValue;
}

export type AnswerGradeStatus = "correct" | "partial" | "incorrect";

export interface DeterministicGradeItem {
  questionId: string;
  format: QuestionFormat;
  competencyCode: string;
  competencyName: string;
  prompt: string;
  studentAnswerDisplay: string;
  correctAnswerDisplay: string;
  isCorrect: boolean;
  status: AnswerGradeStatus;
  creditPercent: number; // 0 sampai 100
  needsSemanticEvaluation: boolean;
  explanation: string;
}

// ============================================================================
// AGENT 4: EVALUATOR & LEARNING ANALYST OUTPUT + FEEDBACK PAYLOADS
// ============================================================================
export interface FeedbackForAgent2 {
  mode: "remedial" | "reinforce" | "enrichment";
  topicsToReexplain: string[];
  misconceptionsDetected: string[];
  preferredApproach: string;
  focusSubtopics: string[];
}

export interface FeedbackForAgent3 {
  nextDifficulty: DifficultyLevel;
  targetCompetencies: string[];
  prioritizedFormats: QuestionFormat[];
  scaffoldingLevel: "tinggi" | "sedang" | "rendah";
  avoidRepetitionNote: string;
  recommendedActionLabel: string;
}

export interface AdaptiveFeedbackBundle {
  scopeKey: string;
  fromSessionNumber: number;
  previousScore: number;
  feedbackForAgent2: FeedbackForAgent2;
  feedbackForAgent3: FeedbackForAgent3;
}

export interface CompetencyAnalysis {
  competencyCode: string;
  competencyName: string;
  masteryLevel: MasteryLevel;
  accuracyPercent: number;
  insight: string;
}

export interface QuestionReviewItem {
  questionId: string;
  isCorrect: boolean;
  status: AnswerGradeStatus;
  creditPercent: number; // 0 sampai 100
  partialCreditReason?: string;
  studentAnswerDisplay: string;
  correctAnswerDisplay: string;
  friendlyFeedback: string;
  studyTip: string;
}

export interface EvaluationReportOutput {
  score: number;
  exactScore: number;
  partialBonusPoints: number;
  correctCount: number;
  partialCount: number;
  totalQuestions: number;
  starRating: 1 | 2 | 3;
  badgeTitle: string;
  kidFriendlySummary: string;
  parentTeacherNote: string;
  strengths: string[];
  areasToImprove: string[];
  competencyAnalysis: CompetencyAnalysis[];
  questionReviews: QuestionReviewItem[];
  feedbackForAgent2: FeedbackForAgent2;
  feedbackForAgent3: FeedbackForAgent3;
}

// ============================================================================
// API REQUEST TYPES
// ============================================================================
export interface GenerateQuizRequest {
  schoolTrack?: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  topicHint?: string;
  selectedTpCodes?: string[];
  questionCount?: number;
  sessionNumber?: number;
  previousFeedback?: AdaptiveFeedbackBundle;
  forceDemo?: boolean;
}

export interface EvaluateQuizRequest {
  schoolTrack?: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  sessionNumber: number;
  syllabus: SyllabusOutput;
  questions: GeneratedQuestion[];
  answers: StudentSubmissionItem[];
  isDemoMode?: boolean;
}
