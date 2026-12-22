import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const signupSchema = z.object({
  fullName: z.string().min(2, "Enter your full name.").max(100),
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const otpSchema = z.object({
  email: z.string().email(),
  token: z.string().regex(/^\d{6}$/, "Enter the 6-digit code."),
});

export const onboardingSchema = z.object({
  tracks: z.array(z.enum(["government", "private"])).min(1, "Choose at least one track."),
  targetExams: z.array(z.string()).default([]),
  preferredLang: z.enum(["en", "hi"]).default("en"),
  examDate: z.string().optional().nullable(),
  dailyHours: z.coerce.number().min(0.5).max(16).default(2),
  dailyGoal: z.coerce.number().int().min(5).max(500).default(30),
});

export const tutorRequestSchema = z.object({
  message: z.string().min(1).max(2000),
  lang: z.enum(["en", "hi"]).default("en"),
  intent: z.enum(["general", "explain", "hint", "writing_feedback"]).default("general"),
  threadId: z.string().uuid().optional().nullable(),
  questionContext: z
    .object({
      id: z.string().uuid().optional(),
      body: z.string().max(2000),
      options: z.array(z.string().max(400)).max(6).optional(),
      studentAnswer: z.string().max(500).optional(),
      storedExplanation: z.string().max(2000).optional(),
    })
    .optional(),
});

export const aiDraftRequestSchema = z.object({
  subjectId: z.string().uuid(),
  topicId: z.string().uuid().optional().nullable(),
  type: z.enum(["mcq", "fill_blank", "subjective"]).default("mcq"),
  count: z.coerce.number().int().min(1).max(20).default(5),
  difficulty: z.coerce.number().int().min(1).max(3).default(1),
  sourceText: z.string().max(8000).optional().default(""),
  source: z.string().min(1, "Source attribution is required"),
  licence: z.string().min(1, "Licence is required"),
  createTest: z.boolean().optional().default(false),
  testTitle: z.string().max(160).optional().default(""),
  durationMin: z.coerce.number().int().min(5).max(180).optional().default(15),
  autoPublish: z.boolean().optional().default(false),
});

export const reportErrorSchema = z.object({
  entityType: z.enum(["question", "material", "current_affairs", "job_update"]),
  entityId: z.string().uuid(),
  reason: z.enum(["wrong_answer", "typo", "outdated", "translation", "copyright", "other"]),
  message: z.string().max(1000).default(""),
});

export const aiDraftOutputSchema = z.object({
  questions: z.array(
    z.object({
      body_en: z.string().min(3),
      body_hi: z.string().optional().default(""),
      options: z
        .array(
          z.object({
            id: z.string(),
            text_en: z.string(),
            text_hi: z.string().optional().default(""),
          }),
        )
        .optional()
        .default([]),
      correct_option_id: z.string().optional().default(""),
      accepted_blanks: z.array(z.string()).optional().default([]),
      explanation_en: z.string().optional().default(""),
      explanation_hi: z.string().optional().default(""),
      model_answer_en: z.string().optional().default(""),
      model_answer_hi: z.string().optional().default(""),
    }),
  ),
});
