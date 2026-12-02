import type { GradeLevel, SchoolTrack, SubjectName } from "@/types/agents";

export interface StudentProfile {
  student_key: string;
  display_name: string;
  school_track: SchoolTrack;
  grade: GradeLevel;
  total_stars: number;
  spent_stars?: number;
  avatar_id?: string;
  theme_id?: string;
  unlocked_items?: string[];
  current_streak: number;
  longest_streak: number;
  last_active_date: string | null; // YYYY-MM-DD (waktu lokal)
  updated_at: string;
}

export interface WrongQuestionSnapshot {
  prompt: string;
  competencyName: string;
  studentAnswer: string;
  correctAnswer: string;
  subject: SubjectName;
}

export interface QuizAttemptRecord {
  id: string;
  student_key: string;
  display_name: string;
  school_track: SchoolTrack;
  grade: GradeLevel;
  subject: SubjectName;
  session_number: number;
  score: number;
  stars_earned: 1 | 2 | 3;
  correct_count: number;
  total_questions: number;
  weak_topics: string[];
  wrong_questions: WrongQuestionSnapshot[];
  created_at: string;
}

export interface StudentBadgeRecord {
  badge_code: string;
  badge_title: string;
  badge_description: string;
  subject?: string | null;
  earned_at: string;
}

export interface SubjectReportStat {
  subject: SubjectName;
  attempts: number;
  averageScore: number;
  bestScore: number;
  starsEarned: number;
}

export interface WeakTopicSummary {
  topic: string;
  subject: SubjectName;
  missCount: number;
}

export interface DigitalReportSummary {
  student: StudentProfile;
  badges: StudentBadgeRecord[];
  attempts: QuizAttemptRecord[];
  totalAttempts: number;
  overallAverage: number;
  subjectStats: SubjectReportStat[];
  frequentWeakTopics: WeakTopicSummary[];
  recentWrongQuestions: WrongQuestionSnapshot[];
}

export interface SvgIllustrationRecord {
  slug: string;
  title: string;
  subject: string;
  grade: number | null;
  tags: string[];
  svg_code: string;
  created_at?: string;
  source?: "seeded" | "local" | "supabase";
}
