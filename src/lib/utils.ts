import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { z } from "zod";
import type { QuestionType, Subject, Track } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Matches Postgres `public.normalize_blank`:
 * trim, collapse internal whitespace to single space, lowercase.
 */
export function normalizeBlank(input: string | null | undefined): string {
  return (input ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

export function isFillBlankCorrect(
  response: string | null | undefined,
  accepted: string[],
): boolean {
  const norm = normalizeBlank(response);
  if (!norm) return false;
  return accepted.some((acc) => normalizeBlank(acc) === norm);
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

/**
 * Computes score with negative marking (mirrors server RPC logic for tests/preview).
 */
export function computeAttemptScore(
  items: Array<{ marks: number; negativeMarks: number; isCorrect: boolean | null }>,
): { score: number; maxScore: number; correct: number; incorrect: number; unattempted: number } {
  let score = 0;
  let maxScore = 0;
  let correct = 0;
  let incorrect = 0;
  let unattempted = 0;

  for (const item of items) {
    maxScore += item.marks;
    if (item.isCorrect === true) {
      correct += 1;
      score += item.marks;
    } else if (item.isCorrect === false) {
      incorrect += 1;
      score -= Math.max(0, item.negativeMarks);
    } else {
      unattempted += 1;
    }
  }

  return {
    score: Math.round(score * 100) / 100,
    maxScore: Math.round(maxScore * 100) / 100,
    correct,
    incorrect,
    unattempted,
  };
}

/**
 * Leitner spaced repetition interval calculation (boxes 1..5 -> 1, 3, 7, 14, 30 days).
 */
export function computeLeitnerNext(currentBox: number, isCorrect: boolean): { box: number; intervalDays: number } {
  const box = isCorrect ? Math.min(5, Math.max(1, currentBox) + 1) : 1;
  const intervals = [1, 3, 7, 14, 30];
  return { box, intervalDays: intervals[box - 1] };
}

/**
 * Computes WPM and accuracy percentage for English typing practice.
 */
export function computeTypingMetrics(
  target: string,
  typed: string,
  elapsedSeconds: number,
): { wpm: number; accuracy: number; correctChars: number; totalTyped: number } {
  const totalTyped = typed.length;
  if (totalTyped === 0) {
    return { wpm: 0, accuracy: 100, correctChars: 0, totalTyped: 0 };
  }
  let correctChars = 0;
  const limit = Math.min(target.length, totalTyped);
  for (let i = 0; i < limit; i++) {
    if (typed[i] === target[i]) correctChars += 1;
  }
  const minutes = Math.max(elapsedSeconds / 60, 1 / 60);
  const wpm = Math.round(correctChars / 5 / minutes);
  const accuracy = Math.round((correctChars / totalTyped) * 100);
  return { wpm, accuracy, correctChars, totalTyped };
}

export interface StudyPlanTask {
  date: string; // YYYY-MM-DD
  subjectId: string | null;
  label: string;
  minutes: number;
}

/**
 * Rule-based weekly study planner (no AI).
 * Weights subjects by exam weight and boosts weak topics (< 50% accuracy).
 */
export function generateWeeklyPlan(params: {
  startDate: string; // YYYY-MM-DD
  dailyHours: number;
  subjects: Array<Pick<Subject, "id" | "name" | "weight" | "track">>;
  weakSubjectIds?: string[];
  tracks?: Track[];
  lang?: "en" | "hi";
}): StudyPlanTask[] {
  const dailyMinutes = Math.max(30, Math.round(params.dailyHours * 60));
  const weakSet = new Set(params.weakSubjectIds ?? []);
  const trackFilter = params.tracks && params.tracks.length > 0 ? new Set(params.tracks) : null;

  const eligible = params.subjects.filter(
    (s) => !trackFilter || s.track === "shared" || trackFilter.has(s.track),
  );
  if (eligible.length === 0) return [];

  const weighted = eligible.map((s) => ({
    ...s,
    effectiveWeight: Math.max(0.5, Number(s.weight || 1)) * (weakSet.has(s.id) ? 1.5 : 1),
  }));
  const sorted = [...weighted].sort((a, b) => b.effectiveWeight - a.effectiveWeight);

  const tasks: StudyPlanTask[] = [];
  const start = new Date(`${params.startDate}T00:00:00Z`);

  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + dayOffset);
    const iso = d.toISOString().slice(0, 10);

    // 2 focused blocks per day rotating through weighted subjects
    const firstIdx = dayOffset % sorted.length;
    const secondIdx = (dayOffset + 1) % sorted.length;
    const blocks = dailyMinutes >= 90 && sorted.length > 1 ? 2 : 1;

    if (blocks === 1) {
      const s = sorted[firstIdx];
      const name = (params.lang === "hi" ? s.name.hi || s.name.en : s.name.en || s.name.hi) || "Study";
      const tag = weakSet.has(s.id)
        ? params.lang === "hi"
          ? " (कमज़ोर विषय)"
          : " (weak focus)"
        : "";
      tasks.push({
        date: iso,
        subjectId: s.id,
        label: `${name}${tag} — Practice & Review`,
        minutes: dailyMinutes,
      });
    } else {
      const s1 = sorted[firstIdx];
      const s2 = sorted[secondIdx];
      const m1 = Math.round(dailyMinutes * 0.6);
      const m2 = dailyMinutes - m1;
      const n1 = (params.lang === "hi" ? s1.name.hi || s1.name.en : s1.name.en || s1.name.hi) || "Study";
      const n2 = (params.lang === "hi" ? s2.name.hi || s2.name.en : s2.name.en || s2.name.hi) || "Study";
      tasks.push({
        date: iso,
        subjectId: s1.id,
        label: `${n1}${weakSet.has(s1.id) ? " (weak focus)" : ""} — Concepts & Practice`,
        minutes: m1,
      });
      tasks.push({
        date: iso,
        subjectId: s2.id,
        label: `${n2}${weakSet.has(s2.id) ? " (weak focus)" : ""} — Practice & Revision`,
        minutes: m2,
      });
    }
  }

  return tasks;
}

/**
 * Prevents stale CSV values from injecting spreadsheet formulas when downloaded.
 */
export function safeCsvCell(value: string | number | null | undefined): string {
  const s = String(value ?? "");
  const guarded = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${guarded.replace(/"/g, '""')}"`;
}

/**
 * Bulk question import validation schema (used in /admin/import dry-run & commit).
 */
export const bulkQuestionRowSchema = z.object({
  subject_slug: z.string().min(1),
  topic_slug: z.string().optional().default(""),
  type: z.enum(["mcq", "fill_blank", "subjective"] satisfies Exclude<QuestionType, "code_practice">[]),
  body_en: z.string().min(3),
  body_hi: z.string().optional().default(""),
  option_a: z.string().optional().default(""),
  option_b: z.string().optional().default(""),
  option_c: z.string().optional().default(""),
  option_d: z.string().optional().default(""),
  correct_option: z.string().optional().default(""),
  accepted_blanks: z.string().optional().default(""),
  explanation_en: z.string().optional().default(""),
  explanation_hi: z.string().optional().default(""),
  code_snippet: z.string().optional().default(""),
  language: z.string().optional().default(""),
  difficulty: z.coerce.number().int().min(1).max(3).default(1),
  marks: z.coerce.number().min(0).default(2),
  negative_marks: z.coerce.number().min(0).default(0.5),
  year: z.union([z.coerce.number().int().min(1990).max(2035), z.literal(""), z.null()]).optional(),
  shift: z.string().optional().default(""),
  source: z.string().min(1, "Source is required"),
  licence: z.string().min(1, "Licence is required"),
});

export type BulkQuestionRow = z.infer<typeof bulkQuestionRowSchema>;

/**
 * Simple RFC-4180-style CSV parser for admin bulk imports (supports quoted newlines/commas).
 */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((cell) => cell !== "")) rows.push(row);

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((r) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = r[idx] ?? "";
    });
    return obj;
  });
}

export function validatePasswordStrength(password: string): {
  valid: boolean;
  label: "weak" | "fair" | "strong";
  score: number;
} {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (password.length < 8) return { valid: false, label: "weak", score };
  if (score <= 2) return { valid: true, label: "fair", score };
  return { valid: true, label: "strong", score };
}

/**
 * Deterministic string hash -> seeded PRNG (mulberry32) so a CBT attempt
 * keeps its shuffled order across page refreshes, while every new attempt
 * gets a fresh random order.
 */
function seededRandom(seed: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleArray<T>(items: T[], seed?: string): T[] {
  const arr = items.slice();
  const rng = seed ? seededRandom(seed) : Math.random;
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface ParsedPlainQuestion {
  body_en: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "a" | "b" | "c" | "d";
  explanation_en: string;
}

/**
 * Parses normal copy-pasted plain-text MCQs (zero CSV/JSON formatting needed).
 * Format per block (separated by blank line or "Q:" / "1."):
 *   Q: Question text
 *   A) Option 1
 *   B) Option 2
 *   C) Option 3
 *   D) Option 4
 *   Answer: B
 *   Explanation: Optional explanation
 */
export function parsePlainTextQuestions(input: string): ParsedPlainQuestion[] {
  const normalized = input.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const blocks = normalized
    .split(/\n(?=(?:Q(?:uestion)?\s*\d*[:.)]|\d+[.)]\s))/i)
    .map((b) => b.trim())
    .filter(Boolean);

  const results: ParsedPlainQuestion[] = [];
  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length < 3) continue;

    let body = "";
    const opts: Record<string, string> = {};
    let answer = "";
    let exp = "";

    for (const line of lines) {
      const optMatch = /^[\(\[]?([a-dA-D])[\)\].:-]\s*(.+)$/.exec(line);
      const ansMatch = /^(?:ans(?:wer)?|correct(?:\s+option)?)\s*[:=-]\s*[\(\[]?([a-dA-D])/i.exec(line);
      const expMatch = /^(?:exp(?:lanation)?|sol(?:ution)?)\s*[:=-]\s*(.+)$/i.exec(line);

      if (ansMatch) {
        answer = ansMatch[1].toLowerCase();
      } else if (expMatch) {
        exp = expMatch[1].trim();
      } else if (optMatch && body) {
        opts[optMatch[1].toLowerCase()] = optMatch[2].trim();
      } else {
        const cleaned = line.replace(/^(?:Q(?:uestion)?\s*\d*[:.)]\s*|\d+[.)]\s+)/i, "").trim();
        body = body ? `${body} ${cleaned}` : cleaned;
      }
    }

    if (body && opts.a && opts.b && ["a", "b", "c", "d"].includes(answer)) {
      results.push({
        body_en: body,
        option_a: opts.a,
        option_b: opts.b,
        option_c: opts.c ?? "",
        option_d: opts.d ?? "",
        correct_option: answer as "a" | "b" | "c" | "d",
        explanation_en: exp,
      });
    }
  }
  return results;
}
