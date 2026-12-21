import { notFound, redirect } from "next/navigation";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { CbtEngine } from "@/components/CbtEngine";
import type { AttemptQuestion, Lang } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AttemptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();
  if (!supabase) notFound();

  const { data: attempt } = await supabase
    .from("attempts")
    .select("id, deadline_at, submitted_at")
    .eq("id", id)
    .maybeSingle();

  if (!attempt) notFound();
  if (attempt.submitted_at) {
    redirect(`/tests/result/${id}`);
  }

  const { data: questions, error } = await supabase.rpc("get_attempt_questions", {
    p_attempt_id: id,
  });

  if (error || !questions || questions.length === 0) {
    notFound();
  }

  return (
    <CbtEngine
      attemptId={id}
      deadlineAt={attempt.deadline_at}
      initialQuestions={questions as AttemptQuestion[]}
      lang={lang}
    />
  );
}
