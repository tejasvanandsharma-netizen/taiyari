import Link from "next/link";
import { APP_NAME } from "@/lib/config";

export default function ContentPolicyPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <Link href="/" className="text-sm text-[#1d4ed8] hover:underline mb-6 inline-block">
        ← Back to {APP_NAME}
      </Link>
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 text-sm text-slate-700 leading-relaxed">
        <h1 className="text-2xl font-bold text-slate-900">Content &amp; Attribution Policy</h1>
        <p>
          Every question, note, chapter, and update on {APP_NAME} displays its{" "}
          <strong>source</strong> and <strong>licence</strong>.
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Seeded starter questions and notes are original sample content marked{" "}
            <code>Sample (original)</code> under <code>CC0-1.0</code>.
          </li>
          <li>
            We never invent news, vacancies, notifications, or falsely label original questions as
            &ldquo;actual past-paper&rdquo; questions.
          </li>
          <li>
            AI-drafted questions are saved as <code>needs_review</code> and never published to
            students until an administrator checks and approves them.
          </li>
          <li>
            Spotted a mistake or copyright concern? Use the <strong>Report an error</strong>{" "}
            button on any question or material and an admin will review or unpublish it promptly.
          </li>
        </ul>
      </div>
    </main>
  );
}
