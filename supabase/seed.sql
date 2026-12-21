-- ============================================================================
-- Taiyari — Minimal Honest Sample Seed Data (`supabase/seed.sql`)
-- Run AFTER supabase/schema.sql.
--
-- IMPORTANT:
-- * Every item is an ORIGINAL sample tagged source = 'Sample (original)',
--   licence = 'CC0-1.0' so admins can easily filter and replace it later.
-- * NO fabricated news, vacancies, exam notifications, or "actual past-paper"
--   questions are included. Current affairs and job updates stay empty until
--   an admin curates verified items from official sources.
-- * Exam patterns are sample defaults — always verify with official notices.
-- ============================================================================

-- 1. EXAMS (sample patterns — admin-editable)
insert into public.exams (id, track, slug, name, description, pattern, active, position)
values
  (
    '10000000-0000-4000-8000-000000000001',
    'government',
    'ssc-cgl-sample',
    '{"en":"SSC CGL (Tier-I Sample Pattern)","hi":"SSC CGL (टियर-I नमूना पैटर्न)"}'::jsonb,
    '{"en":"Sample pattern for practice only — verify exact structure, marks, and negative marking with the latest official SSC notification.","hi":"केवल अभ्यास के लिए नमूना पैटर्न — सटीक संरचना, अंक और नेगेटिव मार्किंग की पुष्टि नवीनतम आधिकारिक SSC अधिसूचना से करें।"}'::jsonb,
    '{
      "questions": 100,
      "marks": 200,
      "minutes": 60,
      "negative_marking": 0.5,
      "sections": [
        {"slug": "reasoning", "name": {"en": "General Intelligence & Reasoning", "hi": "सामान्य बुद्धिमत्ता और तर्क"}, "questions": 25, "marks": 50},
        {"slug": "ga", "name": {"en": "General Awareness", "hi": "सामान्य जागरूकता"}, "questions": 25, "marks": 50},
        {"slug": "quant", "name": {"en": "Quantitative Aptitude", "hi": "संख्यात्मक अभिरुचि"}, "questions": 25, "marks": 50},
        {"slug": "english", "name": {"en": "English Comprehension", "hi": "अंग्रेजी बोध"}, "questions": 25, "marks": 50}
      ]
    }'::jsonb,
    true,
    1
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'government',
    'ssc-chsl-sample',
    '{"en":"SSC CHSL (Tier-I Sample Pattern)","hi":"SSC CHSL (टियर-I नमूना पैटर्न)"}'::jsonb,
    '{"en":"Sample pattern for practice only — verify with the latest official SSC notification.","hi":"केवल अभ्यास के लिए नमूना पैटर्न — नवीनतम आधिकारिक SSC अधिसूचना से पुष्टि करें।"}'::jsonb,
    '{
      "questions": 100,
      "marks": 200,
      "minutes": 60,
      "negative_marking": 0.5,
      "sections": [
        {"slug": "english", "name": {"en": "English Language", "hi": "अंग्रेजी भाषा"}, "questions": 25, "marks": 50},
        {"slug": "reasoning", "name": {"en": "General Intelligence", "hi": "सामान्य बुद्धिमत्ता"}, "questions": 25, "marks": 50},
        {"slug": "quant", "name": {"en": "Quantitative Aptitude", "hi": "संख्यात्मक अभिरुचि"}, "questions": 25, "marks": 50},
        {"slug": "ga", "name": {"en": "General Awareness", "hi": "सामान्य जागरूकता"}, "questions": 25, "marks": 50}
      ]
    }'::jsonb,
    true,
    2
  )
on conflict (slug) do nothing;

-- 2. SUBJECTS (Government, Shared, and Private programming languages)
insert into public.subjects (id, exam_id, track, slug, name, description, weight, position)
values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'shared', 'quant', '{"en":"Quantitative Aptitude","hi":"संख्यात्मक अभिरुचि"}'::jsonb, '{"en":"Arithmetic, algebra, percentages, ratios, and geometry basics.","hi":"अंकगणित, बीजगणित, प्रतिशत, अनुपात और ज्यामिति के मूल सिद्धांत।"}'::jsonb, 1.5, 1),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'shared', 'reasoning', '{"en":"General Intelligence & Reasoning","hi":"सामान्य बुद्धिमत्ता और तर्क"}'::jsonb, '{"en":"Series, analogies, coding-decoding, and logical puzzles.","hi":"श्रृंखला, सादृश्य, कोडिंग-डिकोडिंग और तार्किक पहेलियाँ।"}'::jsonb, 1.2, 2),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'government', 'english', '{"en":"English Comprehension","hi":"अंग्रेजी बोध"}'::jsonb, '{"en":"Grammar, vocabulary, sentence improvement, and reading.","hi":"व्याकरण, शब्दावली, वाक्य सुधार और पठन।"}'::jsonb, 1.2, 3),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', 'government', 'general-awareness', '{"en":"General Awareness","hi":"सामान्य जागरूकता"}'::jsonb, '{"en":"Static fundamentals: polity, geography, history, and science.","hi":"मौलिक विषय: राजव्यवस्था, भूगोल, इतिहास और विज्ञान।"}'::jsonb, 1.0, 4),
  ('20000000-0000-4000-8000-000000000005', null, 'private', 'python', '{"en":"Python","hi":"पायथन (Python)"}'::jsonb, '{"en":"Core syntax, data structures, functions, and output tracing.","hi":"मूल सिंटैक्स, डेटा स्ट्रक्चर, फ़ंक्शन और आउटपुट ट्रेसिंग।"}'::jsonb, 1.0, 10),
  ('20000000-0000-4000-8000-000000000006', null, 'private', 'c-lang', '{"en":"C","hi":"सी (C)"}'::jsonb, '{"en":"Pointers, arrays, loops, and memory basics.","hi":"पॉइंटर, ऐरे, लूप और मेमोरी के मूल सिद्धांत।"}'::jsonb, 1.0, 11),
  ('20000000-0000-4000-8000-000000000007', null, 'private', 'cpp', '{"en":"C++","hi":"सी++ (C++)"}'::jsonb, '{"en":"OOP, STL basics, references, and templates.","hi":"OOP, STL मूल बातें, रेफ़रेंस और टेम्पलेट।"}'::jsonb, 1.0, 12),
  ('20000000-0000-4000-8000-000000000008', null, 'private', 'java', '{"en":"Java","hi":"जावा (Java)"}'::jsonb, '{"en":"JVM, OOP, collections, and exception handling.","hi":"JVM, OOP, कलेक्शन और एक्सेप्शन हैंडलिंग।"}'::jsonb, 1.0, 13),
  ('20000000-0000-4000-8000-000000000009', null, 'private', 'javascript', '{"en":"JavaScript","hi":"जावास्क्रिप्ट (JavaScript)"}'::jsonb, '{"en":"Closures, promises, array methods, and event loop.","hi":"क्लोज़र, प्रॉमिस, ऐरे मेथड और इवेंट लूप।"}'::jsonb, 1.0, 14),
  ('20000000-0000-4000-8000-000000000010', null, 'private', 'html-css', '{"en":"HTML & CSS","hi":"HTML और CSS"}'::jsonb, '{"en":"Semantic HTML, Flexbox, Grid, and accessibility basics.","hi":"सिमेंटिक HTML, Flexbox, Grid और एक्सेसिबिलिटी।"}'::jsonb, 0.8, 15),
  ('20000000-0000-4000-8000-000000000011', null, 'private', 'sql', '{"en":"SQL","hi":"SQL"}'::jsonb, '{"en":"SELECT, JOIN, GROUP BY, indexes, and normalization.","hi":"SELECT, JOIN, GROUP BY, इंडेक्स और नॉर्मलाइज़ेशन।"}'::jsonb, 1.0, 16),
  ('20000000-0000-4000-8000-000000000012', null, 'private', 'dsa-basics', '{"en":"DSA Basics","hi":"DSA मूल सिद्धांत"}'::jsonb, '{"en":"Time complexity, arrays, stacks, queues, trees, and searching.","hi":"टाइम कॉम्प्लेक्सिटी, ऐरे, स्टैक, क्यू, ट्री और सर्चिंग।"}'::jsonb, 1.2, 17)
on conflict (slug) do nothing;

-- 3. TOPICS
insert into public.topics (id, subject_id, slug, name, position)
values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'percentage', '{"en":"Percentage & Ratio","hi":"प्रतिशत और अनुपात"}'::jsonb, 1),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'time-speed-distance', '{"en":"Time, Speed & Distance","hi":"समय, चाल और दूरी"}'::jsonb, 2),
  ('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000002', 'number-series', '{"en":"Number Series","hi":"संख्या श्रृंखला"}'::jsonb, 1),
  ('30000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000003', 'grammar-usage', '{"en":"Grammar & Usage","hi":"व्याकरण और प्रयोग"}'::jsonb, 1),
  ('30000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000004', 'static-fundamentals', '{"en":"Static Fundamentals","hi":"मौलिक सामान्य ज्ञान"}'::jsonb, 1),
  ('30000000-0000-4000-8000-000000000006', '20000000-0000-4000-8000-000000000005', 'python-basics', '{"en":"Syntax & Data Types","hi":"सिंटैक्स और डेटा प्रकार"}'::jsonb, 1),
  ('30000000-0000-4000-8000-000000000007', '20000000-0000-4000-8000-000000000009', 'js-fundamentals', '{"en":"Scope & Types","hi":"स्कोप और प्रकार"}'::jsonb, 1),
  ('30000000-0000-4000-8000-000000000008', '20000000-0000-4000-8000-000000000011', 'sql-queries', '{"en":"Queries & Joins","hi":"क्वेरी और जॉइन"}'::jsonb, 1),
  ('30000000-0000-4000-8000-000000000009', '20000000-0000-4000-8000-000000000012', 'complexity', '{"en":"Complexity & Structures","hi":"जटिलता और संरचनाएँ"}'::jsonb, 1),
  ('30000000-0000-4000-8000-000000000010', '20000000-0000-4000-8000-000000000003', 'descriptive-writing', '{"en":"Descriptive Writing","hi":"वर्णनात्मक लेखन"}'::jsonb, 2)
on conflict (subject_id, slug) do nothing;

-- 4. ORIGINAL SAMPLE QUESTIONS (CC0-1.0, strictly non-PYQ)
insert into public.questions (
  id, subject_id, topic_id, exam_id, type, body, options, code_snippet, language,
  difficulty, marks, negative_marks, source, licence, ai_generated, status, tags
)
values
  -- Quant MCQ 1
  (
    '40000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001',
    'mcq',
    '{"en":"If 20% of a number is 48, what is 35% of that number?","hi":"यदि किसी संख्या का 20% मान 48 है, तो उस संख्या का 35% क्या होगा?"}'::jsonb,
    '[{"id":"a","text":{"en":"72","hi":"72"}},{"id":"b","text":{"en":"84","hi":"84"}},{"id":"c","text":{"en":"90","hi":"90"}},{"id":"d","text":{"en":"96","hi":"96"}}]'::jsonb,
    null, null, 1, 2, 0.5, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample','daily']
  ),
  -- Quant MCQ 2
  (
    '40000000-0000-4000-8000-000000000002',
    '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001',
    'mcq',
    '{"en":"A cyclist travels 36 km in 2 hours. What is the average speed in m/s?","hi":"एक साइकिल चालक 2 घंटे में 36 किमी चलता है। उसकी औसत चाल मीटर/सेकंड में क्या है?"}'::jsonb,
    '[{"id":"a","text":{"en":"5 m/s","hi":"5 मी/से"}},{"id":"b","text":{"en":"10 m/s","hi":"10 मी/से"}},{"id":"c","text":{"en":"18 m/s","hi":"18 मी/से"}},{"id":"d","text":{"en":"6 m/s","hi":"6 मी/से"}}]'::jsonb,
    null, null, 1, 2, 0.5, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample','daily']
  ),
  -- Quant Fill Blank
  (
    '40000000-0000-4000-8000-000000000003',
    '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001',
    'fill_blank',
    '{"en":"The ratio of 250 m to 1 km in simplest form is 1 : ____.","hi":"250 मीटर और 1 किमी का सरलतम अनुपात 1 : ____ है।"}'::jsonb,
    '[]'::jsonb,
    null, null, 1, 2, 0.5, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample']
  ),
  -- Reasoning MCQ
  (
    '40000000-0000-4000-8000-000000000004',
    '20000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001',
    'mcq',
    '{"en":"Find the next number in the series: 3, 6, 12, 24, ?","hi":"श्रृंखला में अगली संख्या ज्ञात कीजिए: 3, 6, 12, 24, ?"}'::jsonb,
    '[{"id":"a","text":{"en":"36","hi":"36"}},{"id":"b","text":{"en":"42","hi":"42"}},{"id":"c","text":{"en":"48","hi":"48"}},{"id":"d","text":{"en":"54","hi":"54"}}]'::jsonb,
    null, null, 1, 2, 0.5, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample','daily']
  ),
  -- Reasoning MCQ 2
  (
    '40000000-0000-4000-8000-000000000005',
    '20000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001',
    'mcq',
    '{"en":"Find the missing term: 2, 5, 10, 17, 26, ?","hi":"लुप्त संख्या ज्ञात कीजिए: 2, 5, 10, 17, 26, ?"}'::jsonb,
    '[{"id":"a","text":{"en":"35","hi":"35"}},{"id":"b","text":{"en":"37","hi":"37"}},{"id":"c","text":{"en":"39","hi":"39"}},{"id":"d","text":{"en":"41","hi":"41"}}]'::jsonb,
    null, null, 2, 2, 0.5, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample']
  ),
  -- English MCQ
  (
    '40000000-0000-4000-8000-000000000006',
    '20000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001',
    'mcq',
    '{"en":"Choose the correct verb: Neither the teacher nor the students ____ ready for the surprise quiz.","hi":"सही क्रिया चुनें: Neither the teacher nor the students ____ ready for the surprise quiz."}'::jsonb,
    '[{"id":"a","text":{"en":"is","hi":"is"}},{"id":"b","text":{"en":"was","hi":"was"}},{"id":"c","text":{"en":"were","hi":"were"}},{"id":"d","text":{"en":"has","hi":"has"}}]'::jsonb,
    null, null, 2, 2, 0.5, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample','daily']
  ),
  -- General Awareness MCQ
  (
    '40000000-0000-4000-8000-000000000007',
    '20000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000001',
    'mcq',
    '{"en":"Which gas makes up the largest proportion of Earth''s atmosphere?","hi":"पृथ्वी के वायुमंडल में सबसे अधिक प्रतिशत किस गैस का है?"}'::jsonb,
    '[{"id":"a","text":{"en":"Oxygen","hi":"ऑक्सीजन"}},{"id":"b","text":{"en":"Nitrogen","hi":"नाइट्रोजन"}},{"id":"c","text":{"en":"Carbon dioxide","hi":"कार्बन डाइऑक्साइड"}},{"id":"d","text":{"en":"Argon","hi":"आर्गन"}}]'::jsonb,
    null, null, 1, 2, 0.5, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample','daily']
  ),
  -- Private: Python predict output
  (
    '40000000-0000-4000-8000-000000000008',
    '20000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000006', null,
    'mcq',
    '{"en":"What will the following Python code print?","hi":"निम्नलिखित Python कोड का आउटपुट क्या होगा?"}'::jsonb,
    '[{"id":"a","text":{"en":"[1, 2, 3]","hi":"[1, 2, 3]"}},{"id":"b","text":{"en":"[1, 2, 3, 4]","hi":"[1, 2, 3, 4]"}},{"id":"c","text":{"en":"Error","hi":"त्रुटि (Error)"}},{"id":"d","text":{"en":"None","hi":"None"}}]'::jsonb,
    E'a = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)', 'python', 2, 2, 0, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample','predict-output']
  ),
  -- Private: Python fill blank
  (
    '40000000-0000-4000-8000-000000000009',
    '20000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000006', null,
    'fill_blank',
    '{"en":"Complete the Python keyword used to define a function: `____ greet():`","hi":"Python में फ़ंक्शन परिभाषित करने का कीवर्ड पूरा करें: `____ greet():`"}'::jsonb,
    '[]'::jsonb,
    E'____ greet():\n    return "Hello"', 'python', 1, 2, 0, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample']
  ),
  -- Private: JavaScript predict output
  (
    '40000000-0000-4000-8000-000000000010',
    '20000000-0000-4000-8000-000000000009', '30000000-0000-4000-8000-000000000007', null,
    'mcq',
    '{"en":"What does `typeof null` return in JavaScript?","hi":"JavaScript में `typeof null` क्या लौटाता है?"}'::jsonb,
    '[{"id":"a","text":{"en":"\"null\"","hi":"\"null\""}},{"id":"b","text":{"en":"\"object\"","hi":"\"object\""}},{"id":"c","text":{"en":"\"undefined\"","hi":"\"undefined\""}},{"id":"d","text":{"en":"\"boolean\"","hi":"\"boolean\""}}]'::jsonb,
    E'console.log(typeof null);', 'javascript', 2, 2, 0, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample','interview']
  ),
  -- Private: SQL MCQ
  (
    '40000000-0000-4000-8000-000000000011',
    '20000000-0000-4000-8000-000000000011', '30000000-0000-4000-8000-000000000008', null,
    'mcq',
    '{"en":"Which SQL clause filters aggregated groups after GROUP BY?","hi":"GROUP BY के बाद समूहीकृत परिणामों को फ़िल्टर करने के लिए कौन-सा SQL क्लॉज़ उपयोग होता है?"}'::jsonb,
    '[{"id":"a","text":{"en":"WHERE","hi":"WHERE"}},{"id":"b","text":{"en":"ORDER BY","hi":"ORDER BY"}},{"id":"c","text":{"en":"HAVING","hi":"HAVING"}},{"id":"d","text":{"en":"DISTINCT","hi":"DISTINCT"}}]'::jsonb,
    null, 'sql', 2, 2, 0, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample','interview']
  ),
  -- Private: DSA Basics MCQ
  (
    '40000000-0000-4000-8000-000000000012',
    '20000000-0000-4000-8000-000000000012', '30000000-0000-4000-8000-000000000009', null,
    'mcq',
    '{"en":"What is the worst-case time complexity of binary search on a sorted array of n elements?","hi":"n तत्वों के सॉर्टेड ऐरे पर बाइनरी सर्च की वर्स्ट-केस टाइम कॉम्प्लेक्सिटी क्या है?"}'::jsonb,
    '[{"id":"a","text":{"en":"O(1)","hi":"O(1)"}},{"id":"b","text":{"en":"O(log n)","hi":"O(log n)"}},{"id":"c","text":{"en":"O(n)","hi":"O(n)"}},{"id":"d","text":{"en":"O(n log n)","hi":"O(n log n)"}}]'::jsonb,
    null, null, 1, 2, 0, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample','interview']
  ),
  -- Subjective / Descriptive prompts (SSC style)
  (
    '40000000-0000-4000-8000-000000000013',
    '20000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000001',
    'subjective',
    '{"en":"Write a concise essay (200–250 words) on: \"The role of free public libraries in building an equitable society.\"","hi":"संक्षिप्त निबंध (200–250 शब्द) लिखें: \"समान समाज के निर्माण में निःशुल्क सार्वजनिक पुस्तकालयों की भूमिका।\""}'::jsonb,
    '[]'::jsonb,
    null, null, 2, 50, 0, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample','essay']
  ),
  (
    '40000000-0000-4000-8000-000000000014',
    '20000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000001',
    'subjective',
    '{"en":"Write a formal application (120–150 words) to the Municipal Commissioner requesting street lighting repairs in your locality.","hi":"अपने क्षेत्र की स्ट्रीट लाइटों की मरम्मत के अनुरोध हेतु नगर आयुक्त को एक औपचारिक आवेदन (120–150 शब्द) लिखें।"}'::jsonb,
    '[]'::jsonb,
    null, null, 1, 50, 0, 'Sample (original)', 'CC0-1.0', false, 'published', array['sample','letter']
  )
on conflict (id) do nothing;

-- 5. HIDDEN ANSWERS (never directly selectable by students)
insert into public.question_answers (question_id, correct, accepted, explanation, model_answer)
values
  ('40000000-0000-4000-8000-000000000001', '{"option_id":"b"}'::jsonb, '{}'::text[], '{"en":"If $20\\%$ of $x = 48$, then $x = \\frac{48 \\times 100}{20} = 240$. Now $35\\%$ of $240 = \\frac{35}{100} \\times 240 = 84$.","hi":"यदि $x$ का $20\\% = 48$, तो $x = 240$। अब $240$ का $35\\% = 84$।"}'::jsonb, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000002', '{"option_id":"a"}'::jsonb, '{}'::text[], '{"en":"Speed $= 36 / 2 = 18\\text{ km/h}$. Multiply by $\\frac{5}{18}$ to convert to m/s: $18 \\times \\frac{5}{18} = 5\\text{ m/s}$.","hi":"चाल $= 36/2 = 18$ किमी/घंटा। मीटर/सेकंड के लिए $\\frac{5}{18}$ से गुणा करें: $5$ मी/से।"}'::jsonb, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000003', null, array['4','four'], '{"en":"$1\\text{ km} = 1000\\text{ m}$, so $250 : 1000 = 1 : 4$.","hi":"$1$ किमी $= 1000$ मीटर, इसलिए $250 : 1000 = 1 : 4$।"}'::jsonb, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000004', '{"option_id":"c"}'::jsonb, '{}'::text[], '{"en":"Each term doubles the previous one: $24 \\times 2 = 48$.","hi":"प्रत्येक पद पिछले पद का दोगुना है: $24 \\times 2 = 48$।"}'::jsonb, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000005', '{"option_id":"b"}'::jsonb, '{}'::text[], '{"en":"Differences are $+3, +5, +7, +9$, so the next difference is $+11$. Thus $26 + 11 = 37$. (Also $n^2 + 1$.)","hi":"अंतर $+3, +5, +7, +9$ हैं, अतः अगला अंतर $+11$ होगा: $26 + 11 = 37$।"}'::jsonb, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000006', '{"option_id":"c"}'::jsonb, '{}'::text[], '{"en":"With **neither...nor**, the verb agrees with the subject closer to it (`students`, plural), so **were** is correct.","hi":"**neither...nor** के साथ क्रिया निकटतम कर्ता (`students`, बहुवचन) के अनुसार आती है, इसलिए **were** सही है।"}'::jsonb, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000007', '{"option_id":"b"}'::jsonb, '{}'::text[], '{"en":"Dry air near Earth''s surface is about 78% nitrogen, 21% oxygen, and ~1% argon and other gases.","hi":"पृथ्वी के वायुमंडल में लगभग 78% नाइट्रोजन, 21% ऑक्सीजन और ~1% आर्गन व अन्य गैसें होती हैं।"}'::jsonb, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000008', '{"option_id":"b"}'::jsonb, '{}'::text[], '{"en":"Lists in Python are mutable. `b = a` assigns a reference to the **same list**, so `b.append(4)` also mutates `a`.","hi":"Python में लिस्ट mutable होती है। `b = a` उसी लिस्ट का रेफ़रेंस देता है, इसलिए `a` भी बदल जाती है।"}'::jsonb, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000009', null, array['def'], '{"en":"In Python, functions are declared using the `def` keyword.","hi":"Python में फ़ंक्शन `def` कीवर्ड से परिभाषित किए जाते हैं।"}'::jsonb, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000010', '{"option_id":"b"}'::jsonb, '{}'::text[], '{"en":"Due to a well-known historical quirk in JavaScript''s first implementation, `typeof null` evaluates to `\"object\"`.","hi":"JavaScript की प्रारंभिक संरचना के एक ऐतिहासिक कारण से `typeof null` का मान `\"object\"` होता है।"}'::jsonb, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000011', '{"option_id":"c"}'::jsonb, '{}'::text[], '{"en":"`WHERE` filters rows before grouping; `HAVING` filters groups after `GROUP BY` and aggregate functions.","hi":"`WHERE` समूहीकरण से पहले पंक्तियों को फ़िल्टर करता है; `HAVING` `GROUP BY` के बाद समूहों को फ़िल्टर करता है।"}'::jsonb, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000012', '{"option_id":"b"}'::jsonb, '{}'::text[], '{"en":"Each comparison cuts the remaining search interval in half, giving $O(\\log n)$ worst-case time.","hi":"प्रत्येक चरण में खोज क्षेत्र आधा हो जाता है, अतः वर्स्ट-केस जटिलता $O(\\log n)$ है।"}'::jsonb, '{}'::jsonb),
  ('40000000-0000-4000-8000-000000000013', null, '{}'::text[], '{}'::jsonb, '{"en":"**Structure outline:**\n1. **Introduction:** Define public libraries as open community spaces offering books, digital access, and quiet study areas free of cost.\n2. **Body:** Explain how they bridge economic gaps for students preparing for exams, preserve local languages, foster reading habits, and provide reliable information.\n3. **Challenges & Way Forward:** Mention funding, maintenance, and rural reach; suggest community partnerships and digital catalogues.\n4. **Conclusion:** Reiterate that investing in free libraries yields long-term civic and educational dividends.","hi":"**संरचना रूपरेखा:**\n1. **परिचय:** सार्वजनिक पुस्तकालयों को निःशुल्क ज्ञान, अध्ययन स्थान और डिजिटल संसाधन देने वाले सामुदायिक केंद्र के रूप में परिभाषित करें।\n2. **मुख्य भाग:** प्रतियोगी परीक्षाओं की तैयारी करने वाले छात्रों के लिए समान अवसर, पठन संस्कृति और स्थानीय भाषाओं का संरक्षण।\n3. **चुनौतियाँ व सुझाव:** रखरखाव, बजट और ग्रामीण पहुँच; डिजिटल कैटलॉग और सामुदायिक सहयोग।\n4. **निष्कर्ष:** निःशुल्क पुस्तकालयों में निवेश एक जागरूक और समान समाज की नींव है।"}'::jsonb),
  ('40000000-0000-4000-8000-000000000014', null, '{}'::text[], '{}'::jsonb, '{"en":"To,\nThe Municipal Commissioner,\n[City Name]\n\n**Subject:** Request for repair of non-functional street lights in [Locality Name].\n\nRespected Sir/Madam,\nI am a resident of [Locality Name]. Several street lights along the main lane have been non-functional for the past two weeks, causing inconvenience to commuters, senior citizens, and students returning late from classes.\n\nI kindly request you to direct the concerned department to inspect and repair the lights at the earliest.\n\nYours faithfully,\n[Your Name]","hi":"सेवा में,\nनगर आयुक्त,\n[शहर का नाम]\n\n**विषय:** [मोहल्ले का नाम] में खराब स्ट्रीट लाइटों की मरम्मत के संबंध में।\n\nमहोदय/महोदया,\nमैं [मोहल्ले का नाम] का निवासी हूँ। मुख्य मार्ग पर पिछले दो सप्ताह से कई स्ट्रीट लाइटें बंद पड़ी हैं, जिससे यात्रियों, वरिष्ठ नागरिकों और देर से लौटने वाले छात्रों को कठिनाई हो रही है।\n\nअतः आपसे विनम्र निवेदन है कि संबंधित विभाग को शीघ्र मरम्मत के निर्देश देने की कृपा करें।\n\nभवदीय,\n[आपका नाम]"}'::jsonb)
on conflict (question_id) do nothing;

-- 6. SAMPLE TESTS
insert into public.tests (id, kind, exam_id, title, description, duration_min, negative_marking, sections, source, licence, status)
values
  (
    '50000000-0000-4000-8000-000000000001',
    'mock',
    '10000000-0000-4000-8000-000000000001',
    '{"en":"Sample Mini Mock Test (Govt Track)","hi":"नमूना मिनी मॉक टेस्ट (सरकारी ट्रैक)"}'::jsonb,
    '{"en":"7 original sample questions across Quant, Reasoning, English, and General Awareness to test the CBT engine.","hi":"CBT इंजन का अनुभव लेने के लिए 7 मौलिक नमूना प्रश्न।"}'::jsonb,
    15,
    0.5,
    '[{"name":{"en":"Quantitative Aptitude","hi":"संख्यात्मक अभिरुचि"}},{"name":{"en":"Reasoning","hi":"तर्क"}},{"name":{"en":"English","hi":"अंग्रेजी"}},{"name":{"en":"General Awareness","hi":"सामान्य जागरूकता"}}]'::jsonb,
    'Sample (original)',
    'CC0-1.0',
    'published'
  ),
  (
    '50000000-0000-4000-8000-000000000002',
    'daily_quiz',
    '10000000-0000-4000-8000-000000000001',
    '{"en":"Sample Daily Practice Quiz","hi":"नमूना दैनिक अभ्यास क्विज़"}'::jsonb,
    '{"en":"Quick 5-question sample warm-up quiz.","hi":"त्वरित 5 प्रश्नों की नमूना अभ्यास क्विज़।"}'::jsonb,
    10,
    0.5,
    '[{"name":{"en":"Mixed","hi":"मिश्रित"}}]'::jsonb,
    'Sample (original)',
    'CC0-1.0',
    'published'
  )
on conflict (id) do nothing;

insert into public.test_questions (test_id, question_id, section, position)
values
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', 'Quantitative Aptitude', 1),
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000002', 'Quantitative Aptitude', 2),
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000003', 'Quantitative Aptitude', 3),
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000004', 'Reasoning', 1),
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000005', 'Reasoning', 2),
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000006', 'English', 1),
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000007', 'General Awareness', 1),
  ('50000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000001', 'Mixed', 1),
  ('50000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000002', 'Mixed', 2),
  ('50000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000004', 'Mixed', 3),
  ('50000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000006', 'Mixed', 4),
  ('50000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000007', 'Mixed', 5)
on conflict (test_id, question_id) do nothing;

-- 7. SAMPLE LIBRARY MATERIALS (Markdown + KaTeX + Code)
insert into public.materials (id, subject_id, topic_id, kind, title, body_md, source, licence, attribution, status)
values
  (
    '60000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001',
    '30000000-0000-4000-8000-000000000001',
    'note',
    '{"en":"Percentage & Ratio Quick Sheet","hi":"प्रतिशत और अनुपात त्वरित नोट्स"}'::jsonb,
    '{"en":"# Percentage Essentials\n\nA percentage is a fraction with denominator **100**.\n\n$$\n\\text{Percentage} = \\frac{\\text{Part}}{\\text{Whole}} \\times 100\n$$\n\n## Common Fraction Conversions\n| Fraction | Percentage |\n|---|---|\n| $1/2$ | $50\\%$ |\n| $1/4$ | $25\\%$ |\n| $1/5$ | $20\\%$ |\n| $1/8$ | $12.5\\%$ |\n\n> **Tip:** To convert $\\text{km/h}$ to $\\text{m/s}$, multiply by $\\frac{5}{18}$.","hi":"# प्रतिशत के मूल नियम\n\nप्रतिशत वह भिन्न है जिसका हर **100** होता है।\n\n$$\n\\text{प्रतिशत} = \\frac{\\text{भाग}}{\\text{कुल}} \\times 100\n$$\n\n## प्रमुख भिन्न-प्रतिशत मान\n| भिन्न | प्रतिशत |\n|---|---|\n| $1/2$ | $50\\%$ |\n| $1/4$ | $25\\%$ |\n| $1/5$ | $20\\%$ |\n| $1/8$ | $12.5\\%$ |"}'::jsonb,
    'Sample (original)',
    'CC0-1.0',
    'Original study note created as sample content.',
    'published'
  ),
  (
    '60000000-0000-4000-8000-000000000002',
    '20000000-0000-4000-8000-000000000005',
    '30000000-0000-4000-8000-000000000006',
    'ebook',
    '{"en":"Chapter 1: Python References & Lists","hi":"अध्याय 1: Python रेफ़रेंस और लिस्ट"}'::jsonb,
    '{"en":"# References vs Copies in Python\n\nAssigning one list variable to another does **not** create a copy — both names point to the same object in memory.\n\n```python\noriginal = [10, 20]\nalias = original\ncopy_list = original.copy()\n\nalias.append(30)\nprint(original)   # [10, 20, 30]\nprint(copy_list)  # [10, 20]\n```\n\nUse `.copy()` or slicing `original[:]` when you want an independent shallow copy.","hi":"# Python में रेफ़रेंस बनाम कॉपी\n\nएक लिस्ट वेरिएबल को दूसरे में असाइन करने से नई कॉपी **नहीं** बनती — दोनों नाम एक ही ऑब्जेक्ट को दर्शाते हैं।\n\n```python\noriginal = [10, 20]\nalias = original\ncopy_list = original.copy()\n\nalias.append(30)\nprint(original)   # [10, 20, 30]\nprint(copy_list)  # [10, 20]\n```\n\nस्वतंत्र कॉपी बनाने के लिए `.copy()` या `original[:]` का उपयोग करें।"}'::jsonb,
    'Sample (original)',
    'CC0-1.0',
    'Original sample chapter created for the Private track.',
    'published'
  )
on conflict (id) do nothing;
