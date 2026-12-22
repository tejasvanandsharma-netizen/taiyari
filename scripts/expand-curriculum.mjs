import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  fs
    .readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const SAMPLE_NOTE_EN =
  "Sample pattern for practice only — verify exact structure, marks, and negative marking with the latest official notification.";
const SAMPLE_NOTE_HI =
  "केवल अभ्यास के लिए नमूना पैटर्न — सटीक संरचना, अंक और नेगेटिव मार्किंग की पुष्टि नवीनतम आधिकारिक अधिसूचना से करें।";

const EXTRA_EXAMS = [
  {
    id: "10000000-0000-4000-8000-000000000003",
    track: "government",
    slug: "ssc-gd-sample",
    name: { en: "SSC GD Constable (Sample Pattern)", hi: "SSC GD कांस्टेबल (नमूना पैटर्न)" },
    description: { en: SAMPLE_NOTE_EN, hi: SAMPLE_NOTE_HI },
    pattern: {
      questions: 80, marks: 160, minutes: 60, negative_marking: 0.25,
      sections: [
        { slug: "reasoning", name: { en: "General Intelligence & Reasoning", hi: "तर्कशक्ति" }, questions: 20, marks: 40 },
        { slug: "ga", name: { en: "General Knowledge & Awareness", hi: "सामान्य ज्ञान" }, questions: 20, marks: 40 },
        { slug: "quant", name: { en: "Elementary Mathematics", hi: "प्रारंभिक गणित" }, questions: 20, marks: 40 },
        { slug: "english", name: { en: "English / Hindi", hi: "अंग्रेजी / हिंदी" }, questions: 20, marks: 40 },
      ],
    },
    active: true, position: 3,
  },
  {
    id: "10000000-0000-4000-8000-000000000004",
    track: "government",
    slug: "ssc-mts-sample",
    name: { en: "SSC MTS (Sample Pattern)", hi: "SSC MTS (नमूना पैटर्न)" },
    description: { en: SAMPLE_NOTE_EN, hi: SAMPLE_NOTE_HI },
    pattern: {
      questions: 90, marks: 270, minutes: 90, negative_marking: 1,
      sections: [
        { slug: "quant", name: { en: "Numerical & Mathematical Ability", hi: "गणितीय क्षमता" }, questions: 20, marks: 60 },
        { slug: "reasoning", name: { en: "Reasoning Ability", hi: "तर्क क्षमता" }, questions: 20, marks: 60 },
        { slug: "ga", name: { en: "General Awareness", hi: "सामान्य जागरूकता" }, questions: 25, marks: 75 },
        { slug: "english", name: { en: "English Language", hi: "अंग्रेजी भाषा" }, questions: 25, marks: 75 },
      ],
    },
    active: true, position: 4,
  },
  {
    id: "10000000-0000-4000-8000-000000000005",
    track: "government",
    slug: "rrb-ntpc-sample",
    name: { en: "Railways RRB NTPC (CBT-1 Sample)", hi: "रेलवे RRB NTPC (CBT-1 नमूना)" },
    description: { en: SAMPLE_NOTE_EN, hi: SAMPLE_NOTE_HI },
    pattern: {
      questions: 100, marks: 100, minutes: 90, negative_marking: 0.33,
      sections: [
        { slug: "ga", name: { en: "General Awareness", hi: "सामान्य जागरूकता" }, questions: 40, marks: 40 },
        { slug: "quant", name: { en: "Mathematics", hi: "गणित" }, questions: 30, marks: 30 },
        { slug: "reasoning", name: { en: "General Intelligence & Reasoning", hi: "तर्कशक्ति" }, questions: 30, marks: 30 },
      ],
    },
    active: true, position: 5,
  },
  {
    id: "10000000-0000-4000-8000-000000000006",
    track: "government",
    slug: "rrb-group-d-sample",
    name: { en: "Railways RRB Group D (Sample)", hi: "रेलवे RRB ग्रुप D (नमूना)" },
    description: { en: SAMPLE_NOTE_EN, hi: SAMPLE_NOTE_HI },
    pattern: {
      questions: 100, marks: 100, minutes: 90, negative_marking: 0.33,
      sections: [
        { slug: "ga", name: { en: "General Science & Awareness", hi: "सामान्य विज्ञान व जागरूकता" }, questions: 45, marks: 45 },
        { slug: "quant", name: { en: "Mathematics", hi: "गणित" }, questions: 25, marks: 25 },
        { slug: "reasoning", name: { en: "Reasoning", hi: "तर्कशक्ति" }, questions: 30, marks: 30 },
      ],
    },
    active: true, position: 6,
  },
  {
    id: "10000000-0000-4000-8000-000000000007",
    track: "government",
    slug: "ibps-po-clerk-sample",
    name: { en: "Banking — IBPS PO / Clerk (Prelims Sample)", hi: "बैंकिंग — IBPS PO / क्लर्क (प्रीलिम्स नमूना)" },
    description: { en: SAMPLE_NOTE_EN, hi: SAMPLE_NOTE_HI },
    pattern: {
      questions: 100, marks: 100, minutes: 60, negative_marking: 0.25,
      sections: [
        { slug: "english", name: { en: "English Language", hi: "अंग्रेजी" }, questions: 30, marks: 30 },
        { slug: "quant", name: { en: "Quantitative Aptitude", hi: "संख्यात्मक अभिरुचि" }, questions: 35, marks: 35 },
        { slug: "reasoning", name: { en: "Reasoning Ability", hi: "तर्क क्षमता" }, questions: 35, marks: 35 },
      ],
    },
    active: true, position: 7,
  },
  {
    id: "10000000-0000-4000-8000-000000000008",
    track: "government",
    slug: "sbi-po-clerk-sample",
    name: { en: "Banking — SBI PO / Clerk (Prelims Sample)", hi: "बैंकिंग — SBI PO / क्लर्क (प्रीलिम्स नमूना)" },
    description: { en: SAMPLE_NOTE_EN, hi: SAMPLE_NOTE_HI },
    pattern: {
      questions: 100, marks: 100, minutes: 60, negative_marking: 0.25,
      sections: [
        { slug: "english", name: { en: "English Language", hi: "अंग्रेजी" }, questions: 30, marks: 30 },
        { slug: "quant", name: { en: "Quantitative Aptitude", hi: "संख्यात्मक अभिरुचि" }, questions: 35, marks: 35 },
        { slug: "reasoning", name: { en: "Reasoning Ability", hi: "तर्क क्षमता" }, questions: 35, marks: 35 },
      ],
    },
    active: true, position: 8,
  },
  {
    id: "10000000-0000-4000-8000-000000000009",
    track: "government",
    slug: "upsc-cse-prelims-sample",
    name: { en: "UPSC CSE (Prelims GS Sample Pattern)", hi: "UPSC CSE (प्रीलिम्स GS नमूना पैटर्न)" },
    description: { en: SAMPLE_NOTE_EN, hi: SAMPLE_NOTE_HI },
    pattern: {
      questions: 100, marks: 200, minutes: 120, negative_marking: 0.66,
      sections: [
        { slug: "ga", name: { en: "General Studies Paper I", hi: "सामान्य अध्ययन प्रश्नपत्र I" }, questions: 100, marks: 200 },
      ],
    },
    active: true, position: 9,
  },
  {
    id: "10000000-0000-4000-8000-000000000010",
    track: "government",
    slug: "state-police-pcs-sample",
    name: { en: "State Police / State PCS (Sample)", hi: "राज्य पुलिस / राज्य PCS (नमूना)" },
    description: { en: SAMPLE_NOTE_EN, hi: SAMPLE_NOTE_HI },
    pattern: {
      questions: 150, marks: 300, minutes: 120, negative_marking: 0.5,
      sections: [
        { slug: "ga", name: { en: "General Knowledge", hi: "सामान्य ज्ञान" }, questions: 50, marks: 100 },
        { slug: "quant", name: { en: "Numerical Ability", hi: "संख्यात्मक क्षमता" }, questions: 35, marks: 70 },
        { slug: "reasoning", name: { en: "Reasoning", hi: "तर्कशक्ति" }, questions: 35, marks: 70 },
        { slug: "english", name: { en: "Language Comprehension", hi: "भाषा बोध" }, questions: 30, marks: 60 },
      ],
    },
    active: true, position: 10,
  },
  {
    id: "10000000-0000-4000-8000-000000000011",
    track: "government",
    slug: "ctet-teaching-sample",
    name: { en: "Teaching — CTET / TET (Sample)", hi: "शिक्षण — CTET / TET (नमूना)" },
    description: { en: SAMPLE_NOTE_EN, hi: SAMPLE_NOTE_HI },
    pattern: {
      questions: 150, marks: 150, minutes: 150, negative_marking: 0,
      sections: [
        { slug: "ga", name: { en: "Pedagogy & Environmental Studies", hi: "शिक्षाशास्त्र व पर्यावरण" }, questions: 60, marks: 60 },
        { slug: "quant", name: { en: "Mathematics", hi: "गणित" }, questions: 30, marks: 30 },
        { slug: "english", name: { en: "Languages I & II", hi: "भाषा I व II" }, questions: 60, marks: 60 },
      ],
    },
    active: true, position: 11,
  },
  {
    id: "10000000-0000-4000-8000-000000000012",
    track: "government",
    slug: "nda-cds-defence-sample",
    name: { en: "Defence — NDA / CDS / AFCAT (Sample)", hi: "रक्षा — NDA / CDS / AFCAT (नमूना)" },
    description: { en: SAMPLE_NOTE_EN, hi: SAMPLE_NOTE_HI },
    pattern: {
      questions: 120, marks: 300, minutes: 150, negative_marking: 0.83,
      sections: [
        { slug: "quant", name: { en: "Mathematics", hi: "गणित" }, questions: 40, marks: 100 },
        { slug: "english", name: { en: "English", hi: "अंग्रेजी" }, questions: 40, marks: 100 },
        { slug: "ga", name: { en: "General Ability & Science", hi: "सामान्य योग्यता व विज्ञान" }, questions: 40, marks: 100 },
      ],
    },
    active: true, position: 12,
  },
];

const EXTRA_SUBJECTS = [
  {
    id: "20000000-0000-4000-8000-000000000013",
    exam_id: null, track: "private", slug: "react-web",
    name: { en: "React & Frontend", hi: "React और फ्रंटएंड" },
    description: { en: "Components, hooks, state, rendering, and modern web UI.", hi: "कंपोनेंट, हुक्स, स्टेट और आधुनिक वेब UI।" },
    weight: 1.0, position: 18,
  },
  {
    id: "20000000-0000-4000-8000-000000000014",
    exam_id: null, track: "private", slug: "typescript",
    name: { en: "TypeScript", hi: "TypeScript" },
    description: { en: "Static types, generics, narrowing, and type-safe APIs.", hi: "स्टैटिक टाइप, जेनेरिक्स और टाइप-सेफ़ कोड।" },
    weight: 1.0, position: 19,
  },
  {
    id: "20000000-0000-4000-8000-000000000015",
    exam_id: null, track: "private", slug: "nodejs-apis",
    name: { en: "Node.js & REST APIs", hi: "Node.js और REST APIs" },
    description: { en: "HTTP methods, status codes, middleware, auth, and async IO.", hi: "HTTP मेथड, स्टेटस कोड, मिडलवेयर और ऑथ।" },
    weight: 1.0, position: 20,
  },
  {
    id: "20000000-0000-4000-8000-000000000016",
    exam_id: null, track: "private", slug: "cs-fundamentals",
    name: { en: "OS, DBMS & Networking", hi: "OS, DBMS और नेटवर्किंग" },
    description: { en: "Core interview CS: processes, ACID, TCP/IP, HTTP, caching.", hi: "इंटरव्यू CS: प्रोसेस, ACID, TCP/IP, HTTP, कैशिंग।" },
    weight: 1.1, position: 21,
  },
  {
    id: "20000000-0000-4000-8000-000000000017",
    exam_id: null, track: "private", slug: "system-design",
    name: { en: "System Design Basics", hi: "सिस्टम डिज़ाइन मूल बातें" },
    description: { en: "Scaling, load balancers, caching, queues, and databases.", hi: "स्केलिंग, लोड बैलेंसर, कैशिंग और डेटाबेस।" },
    weight: 1.0, position: 22,
  },
];

const EXTRA_TOPICS = [
  { id: "30000000-0000-4000-8000-000000000011", subject_id: "20000000-0000-4000-8000-000000000001", slug: "profit-loss-interest", name: { en: "Profit, Loss & Interest", hi: "लाभ, हानि और ब्याज" }, position: 3 },
  { id: "30000000-0000-4000-8000-000000000012", subject_id: "20000000-0000-4000-8000-000000000001", slug: "average-time-work", name: { en: "Average & Time-Work", hi: "औसत और समय-कार्य" }, position: 4 },
  { id: "30000000-0000-4000-8000-000000000013", subject_id: "20000000-0000-4000-8000-000000000002", slug: "coding-analogy", name: { en: "Coding & Analogy", hi: "कोडिंग और सादृश्य" }, position: 2 },
  { id: "30000000-0000-4000-8000-000000000014", subject_id: "20000000-0000-4000-8000-000000000003", slug: "vocabulary-idioms", name: { en: "Vocabulary & Idioms", hi: "शब्दावली और मुहावरे" }, position: 3 },
  { id: "30000000-0000-4000-8000-000000000015", subject_id: "20000000-0000-4000-8000-000000000004", slug: "polity-constitution", name: { en: "Polity & Constitution", hi: "राजव्यवस्था और संविधान" }, position: 2 },
  { id: "30000000-0000-4000-8000-000000000016", subject_id: "20000000-0000-4000-8000-000000000004", slug: "science-geography", name: { en: "General Science & Geography", hi: "सामान्य विज्ञान व भूगोल" }, position: 3 },
  { id: "30000000-0000-4000-8000-000000000017", subject_id: "20000000-0000-4000-8000-000000000013", slug: "react-hooks", name: { en: "Components & Hooks", hi: "कंपोनेंट और हुक्स" }, position: 1 },
  { id: "30000000-0000-4000-8000-000000000018", subject_id: "20000000-0000-4000-8000-000000000014", slug: "ts-types", name: { en: "Types & Generics", hi: "टाइप और जेनेरिक्स" }, position: 1 },
  { id: "30000000-0000-4000-8000-000000000019", subject_id: "20000000-0000-4000-8000-000000000016", slug: "dbms-networking", name: { en: "ACID, HTTP & TCP", hi: "ACID, HTTP और TCP" }, position: 1 },
];

const Q = (id, subj, topic, type, en, hi, opts, correctId, expEn, expHi, diff = 1, code = null, lang = null, accepted = [], tags = ["sample"]) => ({
  q: {
    id, subject_id: subj, topic_id: topic, exam_id: null, type,
    body: { en, hi },
    options: opts.map((o, i) => ({ id: ["a", "b", "c", "d"][i], text: { en: o[0], hi: o[1] ?? o[0] } })),
    code_snippet: code, language: lang, difficulty: diff, marks: 2, negative_marks: 0.5,
    source: "Sample (original)", licence: "CC0-1.0", ai_generated: false, status: "published", tags,
  },
  a: {
    question_id: id,
    correct: type === "mcq" ? { option_id: correctId } : null,
    accepted,
    explanation: { en: expEn, hi: expHi },
    model_answer: {},
  },
});

const QUANT = "20000000-0000-4000-8000-000000000001";
const REAS = "20000000-0000-4000-8000-000000000002";
const ENG = "20000000-0000-4000-8000-000000000003";
const GA = "20000000-0000-4000-8000-000000000004";
const PY = "20000000-0000-4000-8000-000000000005";
const C_LANG = "20000000-0000-4000-8000-000000000006";
const JS = "20000000-0000-4000-8000-000000000009";
const SQL = "20000000-0000-4000-8000-000000000011";
const DSA = "20000000-0000-4000-8000-000000000012";
const REACT = "20000000-0000-4000-8000-000000000013";
const TS = "20000000-0000-4000-8000-000000000014";
const CS = "20000000-0000-4000-8000-000000000016";

const NEW_ITEMS = [
  // Quant (6)
  Q("40000000-0000-4000-8000-000000000101", QUANT, "30000000-0000-4000-8000-000000000011", "mcq",
    "An article bought for ₹800 is sold for ₹960. What is the profit percentage?",
    "₹800 में खरीदी गई वस्तु ₹960 में बेची जाती है। लाभ प्रतिशत क्या है?",
    [["16%"], ["20%"], ["24%"], ["25%"]], "b",
    "Profit = 960 - 800 = ₹160. Profit% = (160 / 800) × 100 = 20%.",
    "लाभ = 960 - 800 = ₹160। लाभ% = (160 / 800) × 100 = 20%।", 1),
  Q("40000000-0000-4000-8000-000000000102", QUANT, "30000000-0000-4000-8000-000000000011", "mcq",
    "What is the simple interest on ₹2,000 at 5% per annum for 3 years?",
    "₹2,000 पर 5% वार्षिक दर से 3 वर्षों का साधारण ब्याज क्या होगा?",
    [["₹250"], ["₹300"], ["₹315"], ["₹350"]], "b",
    "SI = (P × R × T) / 100 = (2000 × 5 × 3) / 100 = ₹300.",
    "साधारण ब्याज = (2000 × 5 × 3) / 100 = ₹300।", 1),
  Q("40000000-0000-4000-8000-000000000103", QUANT, "30000000-0000-4000-8000-000000000012", "mcq",
    "The average of 5 consecutive odd numbers is 21. What is the largest number?",
    "5 क्रमागत विषम संख्याओं का औसत 21 है। सबसे बड़ी संख्या क्या है?",
    [["23"], ["25"], ["27"], ["29"]], "b",
    "The numbers are 17, 19, 21, 23, 25. The middle value is the average (21), so the largest is 25.",
    "संख्याएँ 17, 19, 21, 23, 25 हैं। अतः सबसे बड़ी संख्या 25 है।", 1),
  Q("40000000-0000-4000-8000-000000000104", QUANT, "30000000-0000-4000-8000-000000000012", "mcq",
    "A can finish a task in 12 days and B in 6 days. Working together, how many days will they take?",
    "A किसी काम को 12 दिन में और B 6 दिन में कर सकता है। दोनों मिलकर उसे कितने दिन में पूरा करेंगे?",
    [["3 days", "3 दिन"], ["4 days", "4 दिन"], ["5 days", "5 दिन"], ["9 days", "9 दिन"]], "b",
    "Combined rate = 1/12 + 1/6 = 3/12 = 1/4 task/day → 4 days.",
    "संयुक्त दर = 1/12 + 1/6 = 1/4 काम/दिन → 4 दिन।", 2),
  Q("40000000-0000-4000-8000-000000000105", QUANT, "30000000-0000-4000-8000-000000000001", "mcq",
    "If A : B = 2 : 3 and B : C = 4 : 5, what is A : B : C?",
    "यदि A : B = 2 : 3 और B : C = 4 : 5 है, तो A : B : C क्या होगा?",
    [["8 : 12 : 15"], ["2 : 3 : 5"], ["6 : 8 : 15"], ["8 : 10 : 15"]], "a",
    "Multiply A:B by 4 → 8:12 and B:C by 3 → 12:15. Hence A:B:C = 8:12:15.",
    "A:B को 4 से (8:12) और B:C को 3 से (12:15) गुणा करें → 8:12:15।", 2),
  Q("40000000-0000-4000-8000-000000000106", QUANT, "30000000-0000-4000-8000-000000000002", "mcq",
    "A train 150 m long passes a pole in 10 seconds. What is its speed in km/h?",
    "150 मीटर लंबी रेलगाड़ी एक खंभे को 10 सेकंड में पार करती है। उसकी चाल किमी/घंटा में क्या है?",
    [["45 km/h", "45 किमी/घंटा"], ["54 km/h", "54 किमी/घंटा"], ["60 km/h", "60 किमी/घंटा"], ["72 km/h", "72 किमी/घंटा"]], "b",
    "Speed = 150 / 10 = 15 m/s = 15 × (18/5) = 54 km/h.",
    "चाल = 150 / 10 = 15 मी/से = 15 × (18/5) = 54 किमी/घंटा।", 2),

  // Reasoning (5)
  Q("40000000-0000-4000-8000-000000000107", REAS, "30000000-0000-4000-8000-000000000013", "mcq",
    "If CAT is coded as DBU (each letter +1), how is DOG coded?",
    "यदि CAT को DBU (हर अक्षर +1) लिखा जाए, तो DOG को कैसे लिखा जाएगा?",
    [["EPH"], ["EPF"], ["CPH"], ["EOH"]], "a",
    "Shift each letter +1: D→E, O→P, G→H → EPH.",
    "प्रत्येक अक्षर को +1 बढ़ाएँ: D→E, O→P, G→H → EPH।", 1),
  Q("40000000-0000-4000-8000-000000000108", REAS, "30000000-0000-4000-8000-000000000013", "mcq",
    "Book : Reading :: Fork : ?",
    "पुस्तक : पढ़ना :: काँटा (Fork) : ?",
    [["Drawing", "चित्र बनाना"], ["Writing", "लिखना"], ["Eating", "खाना"], ["Singing", "गाना"]], "c",
    "A book is used for reading; a fork is used for eating.",
    "पुस्तक पढ़ने के लिए होती है; काँटा खाने के लिए।", 1),
  Q("40000000-0000-4000-8000-000000000109", REAS, "30000000-0000-4000-8000-000000000003", "mcq",
    "Find the next term: 1, 4, 9, 16, 25, ?",
    "अगला पद ज्ञात कीजिए: 1, 4, 9, 16, 25, ?",
    [["30"], ["32"], ["36"], ["49"]], "c",
    "These are perfect squares: $1^2, 2^2, 3^2, 4^2, 5^2, 6^2 = 36$.",
    "ये पूर्ण वर्ग हैं: $6^2 = 36$।", 1),
  Q("40000000-0000-4000-8000-000000000110", REAS, "30000000-0000-4000-8000-000000000013", "mcq",
    "A person walks 5 km North, then turns right and walks 3 km, then turns right and walks 5 km. How far is the person from the start?",
    "एक व्यक्ति उत्तर में 5 किमी चलता है, दाएँ मुड़कर 3 किमी, फिर दाएँ मुड़कर 5 किमी चलता है। वह प्रारंभिक बिंदु से कितनी दूर है?",
    [["2 km", "2 किमी"], ["3 km", "3 किमी"], ["5 km", "5 किमी"], ["8 km", "8 किमी"]], "b",
    "North 5 and South 5 cancel out, leaving 3 km East of the starting point.",
    "उत्तर 5 और दक्षिण 5 कट जाते हैं, प्रारंभ से 3 किमी पूर्व की दूरी बचती है।", 1),
  Q("40000000-0000-4000-8000-000000000111", REAS, "30000000-0000-4000-8000-000000000013", "mcq",
    "Find the odd one out:",
    "विषम शब्द चुनिए:",
    [["Square", "वर्ग"], ["Circle", "वृत्त"], ["Triangle", "त्रिभुज"], ["Rectangle", "आयत"]], "b",
    "A circle has no straight sides or vertices, unlike the other polygons.",
    "वृत्त में कोई सीधी भुजा या शीर्ष नहीं होते।", 1),

  // English (4)
  Q("40000000-0000-4000-8000-000000000112", ENG, "30000000-0000-4000-8000-000000000014", "mcq",
    "Choose the closest synonym of **BRIEF**:",
    "**BRIEF** का सबसे निकटतम समानार्थी चुनें:",
    [["Lengthy"], ["Concise"], ["Harsh"], ["Slow"]], "b",
    "Brief means short and to the point — same as **concise**.",
    "Brief का अर्थ संक्षिप्त होता है — **concise**।", 1),
  Q("40000000-0000-4000-8000-000000000113", ENG, "30000000-0000-4000-8000-000000000014", "mcq",
    "Choose the antonym of **EXPAND**:",
    "**EXPAND** का विलोम चुनें:",
    [["Grow"], ["Widen"], ["Contract"], ["Spread"]], "c",
    "Expand means grow larger; **contract** means shrink or become smaller.",
    "Expand का विपरीत **contract** (सिकुड़ना) होता है।", 1),
  Q("40000000-0000-4000-8000-000000000114", ENG, "30000000-0000-4000-8000-000000000014", "mcq",
    "What does the idiom **'once in a blue moon'** mean?",
    "मुहावरे **'once in a blue moon'** का क्या अर्थ है?",
    [["Every week"], ["Very rarely"], ["At midnight"], ["By mistake"]], "b",
    "It describes an event that happens very rarely.",
    "इसका अर्थ है — बहुत ही कभी-कभार।", 1),
  Q("40000000-0000-4000-8000-000000000115", ENG, "30000000-0000-4000-8000-000000000004", "mcq",
    "Select the correctly spelt word:",
    "सही वर्तनी वाला शब्द चुनें:",
    [["Accomodate"], ["Accommodate"], ["Acommodate"], ["Accommadate"]], "b",
    "**Accommodate** has double **c** and double **m**.",
    "**Accommodate** में दो `c` और दो `m` होते हैं।", 2),

  // General Awareness (5)
  Q("40000000-0000-4000-8000-000000000116", GA, "30000000-0000-4000-8000-000000000015", "mcq",
    "Which Article of the Constitution of India guarantees Equality before Law?",
    "भारतीय संविधान का कौन-सा अनुच्छेद 'विधि के समक्ष समता' की गारंटी देता है?",
    [["Article 12", "अनुच्छेद 12"], ["Article 14", "अनुच्छेद 14"], ["Article 19", "अनुच्छेद 19"], ["Article 32", "अनुच्छेद 32"]], "b",
    "Article 14 ensures equality before the law and equal protection of the laws within India.",
    "अनुच्छेद 14 भारत में कानून के समक्ष समानता सुनिश्चित करता है।", 1),
  Q("40000000-0000-4000-8000-000000000117", GA, "30000000-0000-4000-8000-000000000015", "mcq",
    "How many Fundamental Duties are currently listed under Article 51A of the Indian Constitution?",
    "भारतीय संविधान के अनुच्छेद 51A के अंतर्गत वर्तमान में कितने मौलिक कर्तव्य हैं?",
    [["9"], ["10"], ["11"], ["12"]], "c",
    "Initially 10 were added by the 42nd Amendment (1976); the 11th was added by the 86th Amendment (2002).",
    "42वें संशोधन से 10 जोड़े गए; 86वें संशोधन (2002) से 11वाँ कर्तव्य जुड़ा।", 2),
  Q("40000000-0000-4000-8000-000000000118", GA, "30000000-0000-4000-8000-000000000016", "mcq",
    "What is the SI unit of electric current?",
    "विद्युत धारा का SI मात्रक क्या है?",
    [["Volt", "वोल्ट"], ["Ohm", "ओम"], ["Ampere", "एम्पियर"], ["Watt", "वाट"]], "c",
    "Ampere (A) is the SI base unit of electric current.",
    "विद्युत धारा का SI मात्रक एम्पियर (A) है।", 1),
  Q("40000000-0000-4000-8000-000000000119", GA, "30000000-0000-4000-8000-000000000016", "mcq",
    "Which organelle is widely called the 'powerhouse of the cell'?",
    "किस कोशिकांग को 'कोशिका का पावरहाउस' कहा जाता है?",
    [["Ribosome", "राइबोसोम"], ["Mitochondria", "माइटोकॉन्ड्रिया"], ["Nucleus", "केंद्रक"], ["Golgi body", "गॉल्जी काय"]], "b",
    "Mitochondria generate most of a cell's supply of ATP through cellular respiration.",
    "माइटोकॉन्ड्रिया ATP के रूप में ऊर्जा उत्पन्न करता है।", 1),
  Q("40000000-0000-4000-8000-000000000120", GA, "30000000-0000-4000-8000-000000000016", "mcq",
    "Which river is the longest river flowing within India?",
    "भारत में बहने वाली सबसे लंबी नदी कौन-सी है?",
    [["Yamuna", "यमुना"], ["Ganga", "गंगा"], ["Godavari", "गोदावरी"], ["Narmada", "नर्मदा"]], "b",
    "The Ganga (~2,525 km) is the longest river flowing through India.",
    "गंगा (~2,525 किमी) भारत की सबसे लंबी नदी है।", 1),

  // Private Track (+8)
  Q("40000000-0000-4000-8000-000000000121", PY, "30000000-0000-4000-8000-000000000006", "mcq",
    "Which data type in Python is immutable?",
    "Python में कौन-सा डेटा टाइप immutable (अपरिवर्तनीय) है?",
    [["list"], ["dict"], ["set"], ["tuple"]], "d",
    "Tuples cannot be modified after creation, unlike lists, dicts, and sets.",
    "Tuple बनने के बाद बदला नहीं जा सकता।", 1),
  Q("40000000-0000-4000-8000-000000000122", JS, "30000000-0000-4000-8000-000000000007", "mcq",
    "What will this JavaScript snippet log?",
    "इस JavaScript कोड का आउटपुट क्या होगा?",
    [["\"12\""], ["3"], ["\"3\""], ["NaN"]], "a",
    "With `+`, if either operand is a string, JavaScript performs string concatenation: `1 + '2' === '12'`.",
    "`+` के साथ स्ट्रिंग होने पर JavaScript concatenation करता है: `'12'`।", 1,
    `console.log(1 + "2");`, "javascript"),
  Q("40000000-0000-4000-8000-000000000123", C_LANG, null, "mcq",
    "Which operator returns the memory address of a variable in C?",
    "C में किसी वेरिएबल का मेमोरी एड्रेस कौन-सा ऑपरेटर लौटाता है?",
    [["*"], ["&"], ["->"], ["%"]], "b",
    "The `&` (address-of) operator gives the pointer address of a variable.",
    "`&` (address-of) ऑपरेटर मेमोरी एड्रेस देता है।", 1),
  Q("40000000-0000-4000-8000-000000000124", SQL, "30000000-0000-4000-8000-000000000008", "mcq",
    "Which JOIN returns all rows from the left table and matched rows from the right table?",
    "कौन-सा JOIN बाईं टेबल की सभी पंक्तियाँ और दाईं टेबल से मेल खाने वाली पंक्तियाँ लौटाता है?",
    [["INNER JOIN"], ["LEFT JOIN"], ["RIGHT JOIN"], ["CROSS JOIN"]], "b",
    "LEFT JOIN (or LEFT OUTER JOIN) preserves every row from the left table, filling unmatched right columns with NULL.",
    "LEFT JOIN बाईं टेबल की सभी पंक्तियाँ सुरक्षित रखता है।", 1),
  Q("40000000-0000-4000-8000-000000000125", DSA, "30000000-0000-4000-8000-000000000009", "mcq",
    "Which data structure strictly follows LIFO (Last In, First Out)?",
    "कौन-सा डेटा स्ट्रक्चर LIFO नियम का पालन करता है?",
    [["Queue"], ["Stack"], ["Graph"], ["Heap"]], "b",
    "A Stack pushes and pops from the same top end (LIFO).",
    "Stack में अंतिम जोड़ा गया तत्व पहले निकलता है (LIFO)।", 1),
  Q("40000000-0000-4000-8000-000000000126", REACT, "30000000-0000-4000-8000-000000000017", "mcq",
    "Which React hook runs side effects after a component renders?",
    "कौन-सा React हुक रेंडर के बाद साइड इफेक्ट चलाता है?",
    [["useState"], ["useEffect"], ["useMemo"], ["useRef"]], "b",
    "`useEffect` synchronizes a component with external systems after commit.",
    "`useEffect` रेंडर के बाद साइड इफेक्ट्स चलाता है।", 1),
  Q("40000000-0000-4000-8000-000000000127", TS, "30000000-0000-4000-8000-000000000018", "mcq",
    "Which TypeScript type is safer than `any` when accepting unknown external input?",
    "बाहरी अज्ञात इनपुट के लिए `any` की तुलना में कौन-सा TypeScript टाइप अधिक सुरक्षित है?",
    [["object"], ["never"], ["unknown"], ["void"]], "c",
    "`unknown` forces you to narrow or validate the value before accessing properties.",
    "`unknown` उपयोग से पहले टाइप चेक/नैरोइंग अनिवार्य करता है।", 2),
  Q("40000000-0000-4000-8000-000000000128", CS, "30000000-0000-4000-8000-000000000019", "mcq",
    "Which HTTP status code indicates a resource was successfully created?",
    "कौन-सा HTTP स्टेटस कोड दर्शाता है कि नया संसाधन सफलतापूर्वक बन गया?",
    [["200"], ["201"], ["204"], ["302"]], "b",
    "HTTP `201 Created` indicates a POST/PUT request succeeded and created a new resource.",
    "`201 Created` नए संसाधन के सफलतापूर्वक बनने का संकेत देता है।", 1),
];

const EXTRA_MATERIALS = [
  {
    id: "60000000-0000-4000-8000-000000000003",
    subject_id: PY, topic_id: "30000000-0000-4000-8000-000000000006", kind: "link",
    title: { en: "Official Python Tutorial (External)", hi: "आधिकारिक Python ट्यूटोरियल (बाहरी)" },
    body_md: {}, external_url: "https://docs.python.org/3/tutorial/",
    source: "Python Software Foundation", licence: "PSF Licence (external link)",
    attribution: "Free official documentation.", status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000004",
    subject_id: JS, topic_id: "30000000-0000-4000-8000-000000000007", kind: "link",
    title: { en: "MDN JavaScript Guide (External)", hi: "MDN JavaScript गाइड (बाहरी)" },
    body_md: {}, external_url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
    source: "MDN Web Docs", licence: "CC-BY-SA-2.5 (external link)",
    attribution: "Mozilla Contributors.", status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000005",
    subject_id: REACT, topic_id: "30000000-0000-4000-8000-000000000017", kind: "link",
    title: { en: "Official React Learn Guide (External)", hi: "आधिकारिक React लर्न गाइड (बाहरी)" },
    body_md: {}, external_url: "https://react.dev/learn",
    source: "React Official Docs", licence: "CC-BY-4.0 (external link)",
    attribution: "React documentation.", status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000006",
    subject_id: TS, topic_id: "30000000-0000-4000-8000-000000000018", kind: "link",
    title: { en: "TypeScript Official Handbook (External)", hi: "TypeScript आधिकारिक हैंडबुक (बाहरी)" },
    body_md: {}, external_url: "https://www.typescriptlang.org/docs/handbook/intro.html",
    source: "TypeScript Docs", licence: "Official Docs (external link)",
    attribution: "TypeScript team.", status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000007",
    subject_id: SQL, topic_id: "30000000-0000-4000-8000-000000000008", kind: "link",
    title: { en: "PostgreSQL Official Tutorial (External)", hi: "PostgreSQL आधिकारिक ट्यूटोरियल (बाहरी)" },
    body_md: {}, external_url: "https://www.postgresql.org/docs/current/tutorial.html",
    source: "PostgreSQL Global Development Group", licence: "PostgreSQL Licence (external link)",
    attribution: "Official docs.", status: "published",
  },
];

async function main() {
  const eRes = await admin.from("exams").upsert(EXTRA_EXAMS, { onConflict: "slug" });
  console.log("exams:", eRes.error ? eRes.error.message : `OK (+${EXTRA_EXAMS.length})`);

  const sRes = await admin.from("subjects").upsert(EXTRA_SUBJECTS, { onConflict: "slug" });
  console.log("subjects:", sRes.error ? sRes.error.message : `OK (+${EXTRA_SUBJECTS.length})`);

  const tRes = await admin.from("topics").upsert(EXTRA_TOPICS, { onConflict: "subject_id,slug" });
  console.log("topics:", tRes.error ? tRes.error.message : `OK (+${EXTRA_TOPICS.length})`);

  const qRes = await admin.from("questions").upsert(NEW_ITEMS.map((x) => x.q), { onConflict: "id" });
  console.log("questions:", qRes.error ? qRes.error.message : `OK (+${NEW_ITEMS.length})`);

  const aRes = await admin.from("question_answers").upsert(NEW_ITEMS.map((x) => x.a), { onConflict: "question_id" });
  console.log("question_answers:", aRes.error ? aRes.error.message : `OK (+${NEW_ITEMS.length})`);

  const mRes = await admin.from("materials").upsert(EXTRA_MATERIALS, { onConflict: "id" });
  console.log("materials:", mRes.error ? mRes.error.message : `OK (+${EXTRA_MATERIALS.length})`);

  // Update Sample Mock Test (Govt) to 25 questions / 30 min & add Banking/Railways + Private Tech tests
  const govtMockTestId = "50000000-0000-4000-8000-000000000001";
  const dailyQuizId = "50000000-0000-4000-8000-000000000002";
  const privateTestId = "50000000-0000-4000-8000-000000000003";
  const rrbBankingTestId = "50000000-0000-4000-8000-000000000004";

  await admin.from("tests").upsert([
    {
      id: govtMockTestId, kind: "mock", exam_id: "10000000-0000-4000-8000-000000000001",
      title: { en: "Government Full Practice Mock (25 Qs)", hi: "सरकारी पूर्ण अभ्यास मॉक (25 प्रश्न)" },
      description: {
        en: "25 original sample questions across Quant, Reasoning, English, and General Awareness with negative marking.",
        hi: "संख्यात्मक अभिरुचि, तर्क, अंग्रेजी और सामान्य जागरूकता के 25 मौलिक अभ्यास प्रश्न।",
      },
      duration_min: 30, negative_marking: 0.5, source: "Sample (original)", licence: "CC0-1.0", status: "published",
    },
    {
      id: dailyQuizId, kind: "daily_quiz", exam_id: "10000000-0000-4000-8000-000000000001",
      title: { en: "Daily Practice Quiz (10 Qs)", hi: "दैनिक अभ्यास क्विज़ (10 प्रश्न)" },
      description: {
        en: "Quick 10-question warm-up quiz covering Maths, Reasoning, English, and GK.",
        hi: "गणित, तर्क, अंग्रेजी और सामान्य ज्ञान के 10 त्वरित प्रश्न।",
      },
      duration_min: 12, negative_marking: 0.5, source: "Sample (original)", licence: "CC0-1.0", status: "published",
    },
    {
      id: rrbBankingTestId, kind: "sectional", exam_id: "10000000-0000-4000-8000-000000000005",
      title: { en: "Railways & Banking Speed Test (15 Qs)", hi: "रेलवे और बैंकिंग स्पीड टेस्ट (15 प्रश्न)" },
      description: {
        en: "15 fast aptitude, reasoning, and general science practice questions.",
        hi: "15 त्वरित गणित, तर्क और सामान्य विज्ञान के प्रश्न।",
      },
      duration_min: 15, negative_marking: 0.33, source: "Sample (original)", licence: "CC0-1.0", status: "published",
    },
    {
      id: privateTestId, kind: "mock", exam_id: null,
      title: { en: "Private Tech & CS Assessment (12 Qs)", hi: "प्राइवेट टेक और CS टेस्ट (12 प्रश्न)" },
      description: {
        en: "12 sample questions across Python, JavaScript, C, SQL, DSA, React, TypeScript, and HTTP/CS.",
        hi: "Python, JS, C, SQL, DSA, React, TypeScript और CS के 12 अभ्यास प्रश्न।",
      },
      duration_min: 15, negative_marking: 0, source: "Sample (original)", licence: "CC0-1.0", status: "published",
    },
  ], { onConflict: "id" });

  // Reset test_questions cleanly for these 4 sample tests
  const allGovtIds = [
    ["40000000-0000-4000-8000-000000000001", "Quantitative Aptitude"],
    ["40000000-0000-4000-8000-000000000002", "Quantitative Aptitude"],
    ["40000000-0000-4000-8000-000000000003", "Quantitative Aptitude"],
    ["40000000-0000-4000-8000-000000000101", "Quantitative Aptitude"],
    ["40000000-0000-4000-8000-000000000102", "Quantitative Aptitude"],
    ["40000000-0000-4000-8000-000000000103", "Quantitative Aptitude"],
    ["40000000-0000-4000-8000-000000000104", "Quantitative Aptitude"],
    ["40000000-0000-4000-8000-000000000105", "Quantitative Aptitude"],
    ["40000000-0000-4000-8000-000000000106", "Quantitative Aptitude"],
    ["40000000-0000-4000-8000-000000000004", "Reasoning"],
    ["40000000-0000-4000-8000-000000000005", "Reasoning"],
    ["40000000-0000-4000-8000-000000000107", "Reasoning"],
    ["40000000-0000-4000-8000-000000000108", "Reasoning"],
    ["40000000-0000-4000-8000-000000000109", "Reasoning"],
    ["40000000-0000-4000-8000-000000000110", "Reasoning"],
    ["40000000-0000-4000-8000-000000000111", "Reasoning"],
    ["40000000-0000-4000-8000-000000000006", "English"],
    ["40000000-0000-4000-8000-000000000112", "English"],
    ["40000000-0000-4000-8000-000000000113", "English"],
    ["40000000-0000-4000-8000-000000000114", "English"],
    ["40000000-0000-4000-8000-000000000115", "English"],
    ["40000000-0000-4000-8000-000000000007", "General Awareness"],
    ["40000000-0000-4000-8000-000000000116", "General Awareness"],
    ["40000000-0000-4000-8000-000000000117", "General Awareness"],
    ["40000000-0000-4000-8000-000000000118", "General Awareness"],
  ];

  const dailyIds = [
    ["40000000-0000-4000-8000-000000000001", "Mixed"],
    ["40000000-0000-4000-8000-000000000101", "Mixed"],
    ["40000000-0000-4000-8000-000000000103", "Mixed"],
    ["40000000-0000-4000-8000-000000000004", "Mixed"],
    ["40000000-0000-4000-8000-000000000107", "Mixed"],
    ["40000000-0000-4000-8000-000000000109", "Mixed"],
    ["40000000-0000-4000-8000-000000000006", "Mixed"],
    ["40000000-0000-4000-8000-000000000112", "Mixed"],
    ["40000000-0000-4000-8000-000000000007", "Mixed"],
    ["40000000-0000-4000-8000-000000000116", "Mixed"],
  ];

  const rrbIds = [
    ["40000000-0000-4000-8000-000000000101", "Quant"],
    ["40000000-0000-4000-8000-000000000102", "Quant"],
    ["40000000-0000-4000-8000-000000000104", "Quant"],
    ["40000000-0000-4000-8000-000000000105", "Quant"],
    ["40000000-0000-4000-8000-000000000106", "Quant"],
    ["40000000-0000-4000-8000-000000000107", "Reasoning"],
    ["40000000-0000-4000-8000-000000000108", "Reasoning"],
    ["40000000-0000-4000-8000-000000000109", "Reasoning"],
    ["40000000-0000-4000-8000-000000000110", "Reasoning"],
    ["40000000-0000-4000-8000-000000000111", "Reasoning"],
    ["40000000-0000-4000-8000-000000000116", "General Awareness"],
    ["40000000-0000-4000-8000-000000000117", "General Awareness"],
    ["40000000-0000-4000-8000-000000000118", "General Awareness"],
    ["40000000-0000-4000-8000-000000000119", "General Awareness"],
    ["40000000-0000-4000-8000-000000000120", "General Awareness"],
  ];

  const privateIds = [
    ["40000000-0000-4000-8000-000000000008", "Python"],
    ["40000000-0000-4000-8000-000000000009", "Python"],
    ["40000000-0000-4000-8000-000000000121", "Python"],
    ["40000000-0000-4000-8000-000000000010", "JavaScript"],
    ["40000000-0000-4000-8000-000000000122", "JavaScript"],
    ["40000000-0000-4000-8000-000000000123", "C"],
    ["40000000-0000-4000-8000-000000000011", "SQL"],
    ["40000000-0000-4000-8000-000000000124", "SQL"],
    ["40000000-0000-4000-8000-000000000012", "DSA"],
    ["40000000-0000-4000-8000-000000000125", "DSA"],
    ["40000000-0000-4000-8000-000000000126", "React & TS"],
    ["40000000-0000-4000-8000-000000000127", "React & TS"],
  ];

  const rows = [
    ...allGovtIds.map(([qid, sec], i) => ({ test_id: govtMockTestId, question_id: qid, section: sec, position: i + 1 })),
    ...dailyIds.map(([qid, sec], i) => ({ test_id: dailyQuizId, question_id: qid, section: sec, position: i + 1 })),
    ...rrbIds.map(([qid, sec], i) => ({ test_id: rrbBankingTestId, question_id: qid, section: sec, position: i + 1 })),
    ...privateIds.map(([qid, sec], i) => ({ test_id: privateTestId, question_id: qid, section: sec, position: i + 1 })),
  ];

  await admin.from("test_questions").delete().in("test_id", [govtMockTestId, dailyQuizId, rrbBankingTestId, privateTestId]);
  const tqRes = await admin.from("test_questions").insert(rows);
  console.log("test_questions:", tqRes.error ? tqRes.error.message : `OK (${rows.length} links)`);

  // Print final counts
  for (const t of ["exams", "subjects", "topics", "questions", "tests", "materials"]) {
    const col = "id";
    const r = await admin.from(t).select(col);
    console.log("TOTAL", t, r.data?.length ?? 0);
  }
}

main();
