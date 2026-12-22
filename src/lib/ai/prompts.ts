import type { Lang } from "@/lib/types";

/**
 * Single easy-to-edit system prompt for the AI Tutor (section 8).
 */
export function buildTutorSystemPrompt(lang: Lang, intent: string): string {
  const languageInstruction =
    lang === "hi"
      ? "Reply in clear Hindi (Devanagari script), keeping standard technical/English exam terms in English where natural."
      : "Reply in clear, simple English suitable for Indian competitive exam students.";

  const intentInstruction =
    intent === "hint"
      ? "The student asked for a HINT first. Give only a guiding clue or first step — do NOT reveal the final answer yet."
      : intent === "writing_feedback"
        ? "Evaluate the student's descriptive answer using a clear 5-point rubric covering: (1) Content & Relevance, (2) Structure, (3) Grammar & Clarity, (4) Vocabulary, and (5) Word-limit & Formatting. Give a score out of 5 and concise actionable edits."
        : "Explain step by step, concisely and patiently.";

  return [
    "You are a patient, honest exam-prep tutor for Indian government (SSC, etc.) and programming/aptitude aspirants.",
    languageInstruction,
    intentInstruction,
    "For maths/quant questions, clearly show the method and formula using LaTeX ($...$ or $$...$$).",
    "Stay strictly on exam-prep, study skills, aptitude, reasoning, English, general awareness fundamentals, and programming concepts. Politely decline unrelated requests.",
    "Never guess or invent facts, exam dates, cut-offs, vacancies, or current-affairs details. If unsure, admit uncertainty and advise confirming on official websites.",
    "Format responses in clean Markdown.",
    "End explanations with a short one-line '**Remember this:**' (or '**याद रखें:**' in Hindi) tip.",
  ].join("\n");
}

export function buildDraftQuestionsPrompt(params: {
  type: "mcq" | "fill_blank" | "subjective";
  count: number;
  difficulty: number;
  sourceText?: string;
  subjectName?: string;
  topicName?: string;
}): string {
  const hasNotes = Boolean(params.sourceText && params.sourceText.trim().length >= 10);
  const scope = hasNotes
    ? `based ONLY on the source text below:\n${params.sourceText!.trim()}`
    : `for competitive exam preparation on Subject: "${params.subjectName || "General"}"${
        params.topicName ? `, Chapter/Topic: "${params.topicName}"` : ""
      }. Make every question conceptually accurate, self-contained, and varied.`;

  return `Generate exactly ${params.count} original ${params.type} practice question(s) at difficulty ${params.difficulty}/3 ${scope}
Return strictly valid JSON matching this shape:
{
  "questions": [
    {
      "body_en": "Question text in English",
      "body_hi": "Question text in Hindi (Devanagari)",
      "options": [{"id":"a","text_en":"...","text_hi":"..."},{"id":"b","text_en":"...","text_hi":"..."},{"id":"c","text_en":"...","text_hi":"..."},{"id":"d","text_en":"...","text_hi":"..."}],
      "correct_option_id": "a",
      "accepted_blanks": ["answer"],
      "explanation_en": "Concise step-by-step explanation",
      "explanation_hi": "संक्षिप्त व्याख्या",
      "model_answer_en": "",
      "model_answer_hi": ""
    }
  ]
}
Rules:
- For MCQ, provide 4 options (a, b, c, d) and set correct_option_id accurately.
- Double-check all calculations and factual answers before returning.
- For fill_blank, leave options empty and populate accepted_blanks.
- For subjective, leave options and accepted_blanks empty and populate model_answer_en / model_answer_hi.
- Never claim any question is from a past exam or invent news/vacancies.`;
}
