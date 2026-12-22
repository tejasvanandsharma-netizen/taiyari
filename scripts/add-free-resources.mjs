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

const QUANT = "20000000-0000-4000-8000-000000000001";
const REAS = "20000000-0000-4000-8000-000000000002";
const ENG = "20000000-0000-4000-8000-000000000003";
const GA = "20000000-0000-4000-8000-000000000004";
const CPP = "20000000-0000-4000-8000-000000000007";
const JAVA = "20000000-0000-4000-8000-000000000008";
const JS = "20000000-0000-4000-8000-000000000009";
const HTML = "20000000-0000-4000-8000-000000000010";
const SQL = "20000000-0000-4000-8000-000000000011";
const DSA = "20000000-0000-4000-8000-000000000012";
const CS = "20000000-0000-4000-8000-000000000016";

const VERIFIED_RESOURCES = [
  // ---- In-app original bilingual study notes (Markdown + KaTeX + Code) ----
  {
    id: "60000000-0000-4000-8000-000000000101",
    subject_id: QUANT,
    topic_id: "30000000-0000-4000-8000-000000000002",
    kind: "note",
    title: {
      en: "Time, Speed, Distance & Train Formula Sheet",
      hi: "समय, चाल, दूरी और रेलगाड़ी सूत्र पत्रक",
    },
    body_md: {
      en: `# Time, Speed & Distance Essentials

$$
\\text{Speed} = \\frac{\\text{Distance}}{\\text{Time}}, \\qquad \\text{Distance} = \\text{Speed} \\times \\text{Time}
$$

## Unit Conversion
- $\\text{km/h} \\rightarrow \\text{m/s}$: multiply by $\\frac{5}{18}$
- $\\text{m/s} \\rightarrow \\text{km/h}$: multiply by $\\frac{18}{5}$

## Average Speed (equal distances)
$$
\\text{Average Speed} = \\frac{2xy}{x + y}
$$

## Train Problems
- Passing a pole or standing person: distance $= L_{\\text{train}}$
- Passing a platform or bridge: distance $= L_{\\text{train}} + L_{\\text{platform}}$
- Opposite directions: relative speed $= v_1 + v_2$
- Same direction: relative speed $= |v_1 - v_2|$`,
      hi: `# समय, चाल और दूरी के मूल सूत्र

$$
\\text{चाल} = \\frac{\\text{दूरी}}{\\text{समय}}, \\qquad \\text{दूरी} = \\text{चाल} \\times \\text{समय}
$$

## इकाई रूपांतरण
- $\\text{किमी/घंटा} \\rightarrow \\text{मी/से}$: $\\frac{5}{18}$ से गुणा करें
- $\\text{मी/से} \\rightarrow \\text{किमी/घंटा}$: $\\frac{18}{5}$ से गुणा करें

## औसत चाल (समान दूरी होने पर)
$$
\\text{औसत चाल} = \\frac{2xy}{x + y}
$$`,
    },
    external_url: null,
    source: "Sample (original)",
    licence: "CC0-1.0",
    attribution: "Original study note created for Taiyari.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000102",
    subject_id: REAS,
    topic_id: "30000000-0000-4000-8000-000000000003",
    kind: "note",
    title: {
      en: "Number Series & Coding-Decoding Cheat Sheet",
      hi: "संख्या श्रृंखला और कोडिंग-डिकोडिंग त्वरित नोट्स",
    },
    body_md: {
      en: `# Spotting Series Patterns Quickly

1. **Constant difference** (AP): $+3, +3, +3...$
2. **Increasing difference**: $+2, +4, +6, +8...$
3. **Squares & cubes**: $n^2, n^2 \\pm 1, n^3, n^3 \\pm 1$
4. **Geometric / multiplier**: $\\times 2, \\times 3, \\times 2 + 1$
5. **Alternate series**: check odd positions and even positions separately.

> **Alphabet Tip:** Remember **EJOTY** = 5, 10, 15, 20, 25 for fast letter-shift decoding.`,
      hi: `# श्रृंखला पहचानने की तेज़ विधि

1. **समान अंतर**: $+3, +3, +3...$
2. **बढ़ता अंतर**: $+2, +4, +6, +8...$
3. **वर्ग और घन**: $n^2, n^2 \\pm 1, n^3, n^3 \\pm 1$
4. **गुणज पैटर्न**: $\\times 2, \\times 3, \\times 2 + 1$
5. **एकांतर श्रृंखला**: विषम और सम स्थानों को अलग देखें।

> **टिप:** अक्षर कोडिंग के लिए **EJOTY** = 5, 10, 15, 20, 25 याद रखें।`,
    },
    external_url: null,
    source: "Sample (original)",
    licence: "CC0-1.0",
    attribution: "Original study note created for Taiyari.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000103",
    subject_id: GA,
    topic_id: "30000000-0000-4000-8000-000000000015",
    kind: "note",
    title: {
      en: "Indian Constitution — Fundamental Rights Overview (Articles 12–35)",
      hi: "भारतीय संविधान — मौलिक अधिकार संक्षेप (अनुच्छेद 12–35)",
    },
    body_md: {
      en: `# Fundamental Rights (Part III, Articles 12–35)

| Category | Articles |
|---|---|
| Right to Equality | Articles 14–18 |
| Right to Freedom | Articles 19–22 |
| Right against Exploitation | Articles 23–24 |
| Right to Freedom of Religion | Articles 25–28 |
| Cultural & Educational Rights | Articles 29–30 |
| Right to Constitutional Remedies | Article 32 |

> Verify exact constitutional wording against the official Constitution of India PDF (legislative.gov.in).`,
      hi: `# मौलिक अधिकार (भाग III, अनुच्छेद 12–35)

| श्रेणी | अनुच्छेद |
|---|---|
| समता का अधिकार | अनुच्छेद 14–18 |
| स्वतंत्रता का अधिकार | अनुच्छेद 19–22 |
| शोषण के विरुद्ध अधिकार | अनुच्छेद 23–24 |
| धार्मिक स्वतंत्रता का अधिकार | अनुच्छेद 25–28 |
| संस्कृति और शिक्षा संबंधी अधिकार | अनुच्छेद 29–30 |
| संवैधानिक उपचारों का अधिकार | अनुच्छेद 32 |`,
    },
    external_url: null,
    source: "Sample (original summary)",
    licence: "CC0-1.0",
    attribution: "High-level study table — verify exact wording with official Constitution text.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000104",
    subject_id: DSA,
    topic_id: "30000000-0000-4000-8000-000000000009",
    kind: "note",
    title: {
      en: "Big-O Complexity & Data Structures Cheat Sheet",
      hi: "Big-O जटिलता और डेटा स्ट्रक्चर नोट्स",
    },
    body_md: {
      en: `# Common Time Complexities

| Operation / Algorithm | Average | Worst |
|---|---|---|
| Array index access | $O(1)$ | $O(1)$ |
| Binary Search (sorted) | $O(\\log n)$ | $O(\\log n)$ |
| Hash Map lookup | $O(1)$ | $O(n)$ |
| Merge Sort | $O(n \\log n)$ | $O(n \\log n)$ |
| Quick Sort | $O(n \\log n)$ | $O(n^2)$ |
| Bubble / Insertion Sort | $O(n^2)$ | $O(n^2)$ |

\`\`\`python
def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
\`\`\``,
      hi: `# प्रमुख टाइम कॉम्प्लेक्सिटी तालिका

| ऑपरेशन / एल्गोरिदम | औसत | वर्स्ट केस |
|---|---|---|
| ऐरे इंडेक्स एक्सेस | $O(1)$ | $O(1)$ |
| बाइनरी सर्च | $O(\\log n)$ | $O(\\log n)$ |
| हैश मैप लुकअप | $O(1)$ | $O(n)$ |
| मर्ज सॉर्ट | $O(n \\log n)$ | $O(n \\log n)$ |`,
    },
    external_url: null,
    source: "Sample (original)",
    licence: "CC0-1.0",
    attribution: "Original CS cheat sheet for the Private track.",
    status: "published",
  },

  // ---- Verified Official FREE Government PDFs, Textbooks, PYQs & Lectures ----
  {
    id: "60000000-0000-4000-8000-000000000201",
    subject_id: GA, topic_id: null, kind: "link",
    title: {
      en: "NCERT Official Free Textbooks PDF (Classes I–XII)",
      hi: "NCERT आधिकारिक निःशुल्क पाठ्यपुस्तकें PDF (कक्षा 1–12)",
    },
    body_md: {},
    external_url: "https://ncert.nic.in/textbook.php",
    source: "NCERT (Govt. of India)",
    licence: "Official free portal (external link)",
    attribution: "Download chapter-wise or full book PDFs in Hindi & English directly from NCERT.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000202",
    subject_id: GA, topic_id: null, kind: "link",
    title: {
      en: "ePathshala — NCERT Digital Books & e-Resources",
      hi: "ई-पाठशाला (ePathshala) — NCERT डिजिटल किताबें",
    },
    body_md: {},
    external_url: "https://epathshala.nic.in",
    source: "NCERT / Ministry of Education",
    licence: "Official free portal (external link)",
    attribution: "Free bilingual e-books and audio/video resources.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000203",
    subject_id: GA, topic_id: null, kind: "link",
    title: {
      en: "NIOS Official Free Study Material PDFs",
      hi: "NIOS आधिकारिक निःशुल्क अध्ययन सामग्री PDF",
    },
    body_md: {},
    external_url: "https://www.nios.ac.in",
    source: "National Institute of Open Schooling",
    licence: "Official free portal (external link)",
    attribution: "Free Class 10, 12, and vocational PDFs in Hindi & English.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000204",
    subject_id: GA, topic_id: null, kind: "link",
    title: {
      en: "National Digital Library of India (NDLI — IIT Kharagpur)",
      hi: "राष्ट्रीय डिजिटल लाइब्रेरी (NDLI — IIT खड़गपुर)",
    },
    body_md: {},
    external_url: "https://ndl.iitkgp.ac.in",
    source: "Ministry of Education / IIT Kharagpur",
    licence: "Official free repository (external link)",
    attribution: "Free academic books, notes, and competitive exam papers.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000205",
    subject_id: GA, topic_id: null, kind: "link",
    title: {
      en: "UPSC Official Previous Year Question Papers (PDF Archive)",
      hi: "UPSC आधिकारिक पिछले वर्षों के प्रश्नपत्र (PDF संग्रह)",
    },
    body_md: {},
    external_url: "https://www.upsc.gov.in",
    source: "UPSC (Govt. of India)",
    licence: "Official public archive (external link)",
    attribution: "Go to Examinations → Previous Question Papers for CSE, NDA, CDS, and more.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000206",
    subject_id: ENG, topic_id: null, kind: "link",
    title: {
      en: "SSC Official Portal (Syllabus, Notices & Updates)",
      hi: "SSC आधिकारिक पोर्टल (सिलेबस, सूचनाएँ व अपडेट)",
    },
    body_md: {},
    external_url: "https://ssc.gov.in",
    source: "Staff Selection Commission",
    licence: "Official portal (external link)",
    attribution: "Official notifications, syllabi, and answer keys.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000207",
    subject_id: QUANT, topic_id: null, kind: "link",
    title: {
      en: "NTA Official Free Mock Tests & Exam Prep Portal",
      hi: "NTA आधिकारिक निःशुल्क मॉक टेस्ट और तैयारी पोर्टल",
    },
    body_md: {},
    external_url: "https://nta.ac.in",
    source: "National Testing Agency",
    licence: "Official free portal (external link)",
    attribution: "Official CBT mock test practice resources.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000208",
    subject_id: GA, topic_id: null, kind: "link",
    title: {
      en: "CTET Official Information Bulletins & Answer Keys",
      hi: "CTET आधिकारिक बुलेटिन और उत्तर कुंजी",
    },
    body_md: {},
    external_url: "https://ctet.nic.in",
    source: "CBSE / CTET",
    licence: "Official portal (external link)",
    attribution: "Official syllabi, bulletins, and past keys.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000209",
    subject_id: QUANT, topic_id: null, kind: "link",
    title: {
      en: "SWAYAM — Govt. of India Free Video Lectures & Courses",
      hi: "SWAYAM — भारत सरकार के निःशुल्क वीडियो लेक्चर",
    },
    body_md: {},
    external_url: "https://swayam.gov.in",
    source: "Ministry of Education (SWAYAM)",
    licence: "Official free courses (external link)",
    attribution: "Free video lectures across maths, science, economics, humanities, and CS.",
    status: "published",
  },

  // ---- Verified Free Private-Track Lectures, Courses & References ----
  {
    id: "60000000-0000-4000-8000-000000000301",
    subject_id: CS, topic_id: null, kind: "link",
    title: {
      en: "NPTEL (IIT/IISc) Free Video Lectures",
      hi: "NPTEL (IIT/IISc) निःशुल्क वीडियो लेक्चर",
    },
    body_md: {},
    external_url: "https://swayam.gov.in/explorer?nc=NPTEL",
    source: "NPTEL / SWAYAM",
    licence: "Free open courseware (external link)",
    attribution: "Free IIT/IISc computer science, DSA, DBMS, OS, and networking lectures.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000302",
    subject_id: CS, topic_id: null, kind: "link",
    title: {
      en: "Harvard CS50x — Free Computer Science Course",
      hi: "Harvard CS50x — निःशुल्क कंप्यूटर साइंस कोर्स",
    },
    body_md: {},
    external_url: "https://cs50.harvard.edu/x",
    source: "Harvard University (CS50)",
    licence: "Open courseware (external link)",
    attribution: "Free lectures, notes, and problem sets (C, Python, SQL, HTML/CSS/JS).",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000303",
    subject_id: HTML, topic_id: null, kind: "link",
    title: {
      en: "freeCodeCamp — Free Interactive Web & Coding Curriculum",
      hi: "freeCodeCamp — निःशुल्क कोडिंग पाठ्यक्रम",
    },
    body_md: {},
    external_url: "https://www.freecodecamp.org/",
    source: "freeCodeCamp.org",
    licence: "Free non-profit curriculum (external link)",
    attribution: "Free web dev, JavaScript, Python, SQL, and DSA tracks.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000304",
    subject_id: JS, topic_id: null, kind: "link",
    title: {
      en: "JavaScript.info — The Modern JavaScript Tutorial",
      hi: "JavaScript.info — आधुनिक JavaScript ट्यूटोरियल",
    },
    body_md: {},
    external_url: "https://javascript.info/",
    source: "javascript.info",
    licence: "Free online book (external link)",
    attribution: "Complete deep-dive from fundamentals to async JS.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000305",
    subject_id: SQL, topic_id: null, kind: "link",
    title: {
      en: "SQLBolt — Free Interactive SQL Lessons",
      hi: "SQLBolt — निःशुल्क इंटरैक्टिव SQL पाठ",
    },
    body_md: {},
    external_url: "https://sqlbolt.com/",
    source: "SQLBolt",
    licence: "Free web tutorial (external link)",
    attribution: "Quick interactive exercises covering SELECT, JOIN, and GROUP BY.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000306",
    subject_id: JAVA, topic_id: null, kind: "link",
    title: {
      en: "Dev.java — Official Oracle Java Learning Portal",
      hi: "Dev.java — आधिकारिक Oracle Java लर्निंग पोर्टल",
    },
    body_md: {},
    external_url: "https://dev.java/",
    source: "Oracle (Dev.java)",
    licence: "Official free portal (external link)",
    attribution: "Official modern Java tutorials and guides.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000307",
    subject_id: CPP, topic_id: null, kind: "link",
    title: {
      en: "cppreference — Complete C & C++ Standard Reference",
      hi: "cppreference — पूर्ण C व C++ मानक संदर्भ",
    },
    body_md: {},
    external_url: "https://en.cppreference.com/",
    source: "cppreference.com",
    licence: "CC-BY-SA-3.0 (external link)",
    attribution: "Authoritative C and C++ standard library reference.",
    status: "published",
  },
  {
    id: "60000000-0000-4000-8000-000000000308",
    subject_id: HTML, topic_id: null, kind: "link",
    title: {
      en: "The Odin Project — Free Full-Stack Web Curriculum",
      hi: "The Odin Project — निःशुल्क फुल-स्टैक वेब कोर्स",
    },
    body_md: {},
    external_url: "https://www.theodinproject.com/",
    source: "The Odin Project",
    licence: "Open source curriculum (external link)",
    attribution: "Project-based free HTML, CSS, JavaScript, and backend path.",
    status: "published",
  },
];

async function main() {
  const res = await admin.from("materials").upsert(VERIFIED_RESOURCES, { onConflict: "id" });
  console.log("materials upsert:", res.error ? res.error.message : `OK (+${VERIFIED_RESOURCES.length})`);

  const total = await admin.from("materials").select("id, kind");
  const counts = (total.data ?? []).reduce((acc, r) => {
    acc[r.kind] = (acc[r.kind] || 0) + 1;
    return acc;
  }, {});
  console.log("TOTAL materials:", total.data?.length ?? 0, counts);
}

main();
