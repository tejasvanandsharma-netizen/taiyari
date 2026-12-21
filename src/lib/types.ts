export type Lang = "en" | "hi";
export type Track = "government" | "private";
export type SubjectTrack = "government" | "private" | "shared";
export type Role = "student" | "admin";
export type QuestionType = "mcq" | "fill_blank" | "subjective" | "code_practice";
export type ContentStatus = "draft" | "needs_review" | "published" | "unpublished";
export type TestKind = "mock" | "sectional" | "virtual" | "pyq" | "daily_quiz";
export type AttemptMode = "practice" | "mock" | "virtual" | "revision";

export interface BiText {
  en?: string;
  hi?: string;
}

export interface QuestionOption {
  id: string;
  text: BiText;
}

export interface Profile {
  id: string;
  full_name: string;
  role: Role;
  tracks: Track[];
  target_exams: string[];
  preferred_lang: Lang;
  exam_date: string | null;
  daily_hours: number;
  daily_goal: number;
  onboarding_done: boolean;
  created_at: string;
}

export interface ExamSectionPattern {
  slug?: string;
  name: BiText;
  questions?: number;
  marks?: number;
  duration_min?: number | null;
}

export interface ExamPattern {
  questions?: number;
  marks?: number;
  minutes?: number;
  negative_marking?: number;
  sections?: ExamSectionPattern[];
}

export interface Exam {
  id: string;
  track: Track;
  slug: string;
  name: BiText;
  description: BiText;
  pattern: ExamPattern;
  active: boolean;
  position: number;
}

export interface Subject {
  id: string;
  exam_id: string | null;
  track: SubjectTrack;
  slug: string;
  name: BiText;
  description: BiText;
  weight: number;
  position: number;
}

export interface Topic {
  id: string;
  subject_id: string;
  slug: string;
  name: BiText;
  position: number;
}

export interface Question {
  id: string;
  subject_id: string;
  topic_id: string | null;
  exam_id: string | null;
  type: QuestionType;
  body: BiText;
  options: QuestionOption[];
  code_snippet: string | null;
  language: string | null;
  difficulty: 1 | 2 | 3;
  year: number | null;
  shift: string | null;
  marks: number;
  negative_marks: number;
  source: string;
  source_url?: string | null;
  licence: string;
  ai_generated?: boolean;
  status?: ContentStatus;
  tags?: string[];
}

export interface AttemptQuestion extends Question {
  section: string;
  position: number;
  saved_response: QuestionResponse | null;
  marked_for_review: boolean;
  time_spent_sec: number;
}

export interface QuestionResponse {
  option_id?: string;
  text?: string;
}

export interface CheckAnswerResult {
  question_id: string;
  is_correct: boolean | null;
  correct: { option_id?: string } | null;
  accepted: string[];
  explanation: BiText;
  model_answer: BiText;
}

export interface TestSummary {
  id: string;
  kind: TestKind;
  exam_id: string | null;
  title: BiText;
  description: BiText;
  duration_min: number;
  negative_marking: number;
  sections: ExamSectionPattern[];
  year: number | null;
  shift: string | null;
  source: string;
  licence: string;
  status: ContentStatus;
}

export interface Material {
  id: string;
  subject_id: string;
  topic_id: string | null;
  kind: "ebook" | "note" | "link";
  title: BiText;
  body_md: BiText;
  external_url: string | null;
  source: string;
  licence: string;
  attribution: string;
  status: ContentStatus;
}

export interface CurrentAffair {
  id: string;
  date: string;
  title: BiText;
  summary_md: BiText;
  category: string;
  source: string;
  licence: string;
  source_url: string | null;
  status: ContentStatus;
}

export interface JobUpdate {
  id: string;
  title: BiText;
  org: string;
  type: "vacancy" | "admit_card" | "result" | "notification";
  last_date: string | null;
  link_url: string;
  source: string;
  licence: string;
  status: ContentStatus;
}

export interface AiQuota {
  user_used: number;
  user_limit: number;
  global_used: number;
  global_limit: number;
  remaining: number;
}
