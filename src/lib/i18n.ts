import type { BiText, Lang } from "./types";

/**
 * Picks the requested language from a bilingual jsonb field,
 * falling back cleanly to the other language when missing or blank.
 */
export function tr(field: BiText | string | null | undefined, lang: Lang = "en"): string {
  if (!field) return "";
  if (typeof field === "string") return field;
  const primary = lang === "hi" ? field.hi : field.en;
  const fallback = lang === "hi" ? field.en : field.hi;
  if (primary && primary.trim()) return primary;
  if (fallback && fallback.trim()) return fallback;
  return "";
}

export const UI_STRINGS = {
  nav: {
    dashboard: { en: "Dashboard", hi: "डैशबोर्ड" },
    govt: { en: "Government", hi: "सरकारी" },
    private: { en: "Private", hi: "प्राइवेट" },
    practice: { en: "Practice", hi: "अभ्यास" },
    tests: { en: "Tests", hi: "टेस्ट" },
    pyq: { en: "PYQ", hi: "पिछले प्रश्न" },
    library: { en: "Library", hi: "लाइब्रेरी" },
    tutor: { en: "AI Tutor", hi: "AI ट्यूटर" },
    analytics: { en: "Analytics", hi: "विश्लेषण" },
    revision: { en: "Revision", hi: "रिवीज़न" },
    bookmarks: { en: "Bookmarks", hi: "बुकमार्क" },
    planner: { en: "Planner", hi: "योजना" },
    currentAffairs: { en: "Current Affairs", hi: "करेंट अफेयर्स" },
    newspaper: { en: "Daily Newspaper", hi: "दैनिक अखबार" },
    lectures: { en: "Lectures", hi: "लेक्चर" },
    jobs: { en: "Jobs & Notices", hi: "नौकरियाँ व सूचनाएँ" },
    writing: { en: "Writing", hi: "लेखन अभ्यास" },
    typing: { en: "Typing", hi: "टाइपिंग" },
    settings: { en: "Settings", hi: "सेटिंग्स" },
    admin: { en: "Admin", hi: "एडमिन" },
    more: { en: "More", hi: "अधिक" },
    home: { en: "Home", hi: "होम" },
  },
  common: {
    freeTag: { en: "100% Free · No Ads", hi: "100% निःशुल्क · बिना विज्ञापन" },
    login: { en: "Log in", hi: "लॉग इन" },
    signup: { en: "Sign up", hi: "साइन अप" },
    logout: { en: "Log out", hi: "लॉग आउट" },
    save: { en: "Save", hi: "सहेजें" },
    cancel: { en: "Cancel", hi: "रद्द करें" },
    submit: { en: "Submit", hi: "सबमिट करें" },
    loading: { en: "Loading...", hi: "लोड हो रहा है..." },
    source: { en: "Source", hi: "स्रोत" },
    licence: { en: "Licence", hi: "लाइसेंस" },
    verifyOfficial: {
      en: "Verify with the official notification.",
      hi: "कृपया आधिकारिक अधिसूचना से पुष्टि करें।",
    },
    verifyOfficialSite: {
      en: "Verify on the official website.",
      hi: "आधिकारिक वेबसाइट पर अवश्य जाँचें।",
    },
    reportError: { en: "Report an error", hi: "त्रुटि रिपोर्ट करें" },
    askAi: { en: "Ask AI about this", hi: "AI से पूछें" },
    aiDisclaimer: {
      en: "AI can make mistakes. Check important facts.",
      hi: "AI गलतियाँ कर सकता है। महत्वपूर्ण तथ्यों की पुष्टि करें।",
    },
    externalSite: { en: "external site", hi: "बाहरी वेबसाइट" },
    comingSoonCode: {
      en: "Interactive code practice is planned for a future update (no code execution in v1).",
      hi: "इंटरैक्टिव कोडिंग अभ्यास आगामी संस्करण में जोड़ा जाएगा (v1 में कोड रन नहीं होता)।",
    },
  },
  cbt: {
    notVisited: { en: "Not visited", hi: "देखा नहीं" },
    notAnswered: { en: "Not answered", hi: "उत्तर नहीं" },
    answered: { en: "Answered", hi: "उत्तर दिया" },
    marked: { en: "Marked for review", hi: "समीक्षा हेतु" },
    answeredMarked: { en: "Answered & marked", hi: "उत्तर व समीक्षा" },
    saveNext: { en: "Save & Next", hi: "सहेजें व अगला" },
    markNext: { en: "Mark for Review & Next", hi: "समीक्षा हेतु चिह्नित" },
    clearResponse: { en: "Clear Response", hi: "उत्तर हटाएँ" },
    previous: { en: "Previous", hi: "पिछला" },
    submitTest: { en: "Submit Test", hi: "टेस्ट सबमिट करें" },
  },
} as const;

export function t<
  S extends keyof typeof UI_STRINGS,
  K extends keyof (typeof UI_STRINGS)[S],
>(section: S, key: K, lang: Lang = "en"): string {
  const entry = UI_STRINGS[section][key] as unknown as BiText;
  return tr(entry, lang);
}
