import { describe, expect, it } from "vitest";
import { tr } from "@/lib/i18n";
import {
  computeAttemptScore,
  computeLeitnerNext,
  computeTypingMetrics,
  formatDuration,
  generateWeeklyPlan,
  isFillBlankCorrect,
  normalizeBlank,
  parseCsv,
  parsePlainTextQuestions,
  safeCsvCell,
  shuffleArray,
  validatePasswordStrength,
  bulkQuestionRowSchema,
} from "@/lib/utils";
import { aiDraftOutputSchema, otpSchema, tutorRequestSchema } from "@/lib/validators";
import { isModelUnavailableError, isQuotaError } from "@/lib/ai/client";

describe("i18n tr() fallback", () => {
  it("returns requested language when present", () => {
    expect(tr({ en: "Hello", hi: "नमस्ते" }, "hi")).toBe("नमस्ते");
    expect(tr({ en: "Hello", hi: "नमस्ते" }, "en")).toBe("Hello");
  });

  it("falls back to the other language when missing or blank", () => {
    expect(tr({ en: "Only English", hi: "   " }, "hi")).toBe("Only English");
    expect(tr({ hi: "केवल हिंदी" }, "en")).toBe("केवल हिंदी");
    expect(tr(null, "en")).toBe("");
  });
});

describe("fill-in-the-blank normalisation", () => {
  it("trims, collapses whitespace, and ignores case", () => {
    expect(normalizeBlank("  Def   Function  ")).toBe("def function");
    expect(isFillBlankCorrect("  FOUR ", ["4", "four"])).toBe(true);
    expect(isFillBlankCorrect("five", ["4", "four"])).toBe(false);
    expect(isFillBlankCorrect("   ", [""])).toBe(false);
  });
});

describe("attempt scoring with negative marking", () => {
  it("calculates score, maxScore, and counts accurately", () => {
    const res = computeAttemptScore([
      { marks: 2, negativeMarks: 0.5, isCorrect: true },
      { marks: 2, negativeMarks: 0.5, isCorrect: false },
      { marks: 2, negativeMarks: 0.5, isCorrect: null },
    ]);
    expect(res).toEqual({
      score: 1.5,
      maxScore: 6,
      correct: 1,
      incorrect: 1,
      unattempted: 1,
    });
  });
});

describe("Leitner spaced repetition intervals", () => {
  it("moves up through boxes 1..5 (1, 3, 7, 14, 30 days) and resets on wrong", () => {
    expect(computeLeitnerNext(1, true)).toEqual({ box: 2, intervalDays: 3 });
    expect(computeLeitnerNext(2, true)).toEqual({ box: 3, intervalDays: 7 });
    expect(computeLeitnerNext(3, true)).toEqual({ box: 4, intervalDays: 14 });
    expect(computeLeitnerNext(4, true)).toEqual({ box: 5, intervalDays: 30 });
    expect(computeLeitnerNext(5, true)).toEqual({ box: 5, intervalDays: 30 });
    expect(computeLeitnerNext(4, false)).toEqual({ box: 1, intervalDays: 1 });
  });
});

describe("formatDuration & typing metrics", () => {
  it("formats MM:SS and HH:MM:SS cleanly", () => {
    expect(formatDuration(65)).toBe("01:05");
    expect(formatDuration(3661)).toBe("01:01:01");
    expect(formatDuration(-10)).toBe("00:00");
  });

  it("computes WPM and accuracy", () => {
    const m = computeTypingMetrics("hello world", "hello world", 60);
    expect(m.accuracy).toBe(100);
    expect(m.correctChars).toBe(11);
    expect(m.wpm).toBe(2);
  });
});

describe("rule-based weekly planner", () => {
  it("generates 7 days of tasks boosting weak subjects", () => {
    const tasks = generateWeeklyPlan({
      startDate: "2026-12-21",
      dailyHours: 2,
      subjects: [
        { id: "s1", name: { en: "Quant" }, weight: 1, track: "shared" },
        { id: "s2", name: { en: "English" }, weight: 1, track: "government" },
      ],
      weakSubjectIds: ["s1"],
      tracks: ["government"],
      lang: "en",
    });
    expect(tasks.length).toBe(14);
    expect(tasks.some((t) => t.label.includes("weak focus"))).toBe(true);
    expect(tasks.every((t) => t.minutes > 0)).toBe(true);
  });
});

describe("CSV parsing & formula injection safety", () => {
  it("parses quoted commas and guards spreadsheet formulas", () => {
    expect(safeCsvCell("=SUM(A1:A2)")).toBe(`"'=SUM(A1:A2)"`);
    const rows = parseCsv('subject_slug,body_en,source,licence\nquant,"What is 1,000 + 2?",Sample,CC0-1.0');
    expect(rows).toHaveLength(1);
    expect(rows[0].body_en).toBe("What is 1,000 + 2?");
  });

  it("validates bulk question import rows and requires source/licence", () => {
    const bad = bulkQuestionRowSchema.safeParse({
      subject_slug: "quant",
      type: "mcq",
      body_en: "Sample?",
      source: "",
      licence: "",
    });
    expect(bad.success).toBe(false);

    const good = bulkQuestionRowSchema.safeParse({
      subject_slug: "quant",
      type: "mcq",
      body_en: "What is 2 + 2?",
      option_a: "3",
      option_b: "4",
      correct_option: "b",
      source: "Sample (original)",
      licence: "CC0-1.0",
    });
    expect(good.success).toBe(true);
  });
});

describe("auth, password, AI validators & error classifiers", () => {
  it("validates 6-digit OTP and password strength", () => {
    expect(otpSchema.safeParse({ email: "a@b.com", token: "123456" }).success).toBe(true);
    expect(otpSchema.safeParse({ email: "a@b.com", token: "12ab56" }).success).toBe(false);
    expect(validatePasswordStrength("short").valid).toBe(false);
    expect(validatePasswordStrength("StrongP@ss1").label).toBe("strong");
  });

  it("validates tutor & AI draft schemas", () => {
    expect(tutorRequestSchema.safeParse({ message: "Explain ratio", lang: "hi" }).success).toBe(true);
    expect(
      aiDraftOutputSchema.safeParse({
        questions: [{ body_en: "Q1?", options: [], explanation_en: "Exp" }],
      }).success,
    ).toBe(true);
  });

  it("classifies quota vs model-unavailable errors accurately", () => {
    expect(isQuotaError(new Error("429 RESOURCE_EXHAUSTED"))).toBe(true);
    expect(isQuotaError(new Error("404 model not found"))).toBe(false);
    expect(isModelUnavailableError(new Error("404 model not found"))).toBe(true);
  });

  it("shuffles deterministically with a seed without mutating input", () => {
    const src = [1, 2, 3, 4, 5, 6, 7, 8];
    const a = shuffleArray(src, "attempt-1");
    const b = shuffleArray(src, "attempt-1");
    const c = shuffleArray(src, "attempt-2");
    expect(src).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it("parses plain-text copy-pasted MCQs without CSV/JSON", () => {
    const raw = `1. Capital of India?\nA) Mumbai\nB) New Delhi\nC) Kolkata\nD) Chennai\nAnswer: B\nExplanation: New Delhi is the capital.\n\n2. 10 + 15 = ?\nA) 20\nB) 25\nC) 30\nD) 35\nAnswer: B`;
    const parsed = parsePlainTextQuestions(raw);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].body_en).toBe("Capital of India?");
    expect(parsed[0].correct_option).toBe("b");
    expect(parsed[0].explanation_en).toBe("New Delhi is the capital.");
    expect(parsed[1].option_b).toBe("25");
  });
});
