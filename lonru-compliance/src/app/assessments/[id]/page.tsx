import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import QuestionnaireForm from "@/components/QuestionnaireForm";
import { createClient } from "@/lib/supabase/server";
import type { Answers } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AssessmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("assessments")
    .select("id, status, answers, clients(business_name, sector, employee_count)")
    .eq("id", id)
    .single();

  if (!data) notFound();

  const client = data.clients as unknown as {
    business_name: string;
    sector: string | null;
    employee_count: string | null;
  } | null;

  // Seed the questionnaire from the client record so it isn't re-keyed.
  const answers: Answers = {
    ...(client?.sector ? { org_sector: client.sector } : {}),
    ...(client?.employee_count ? { org_employees: client.employee_count } : {}),
    ...((data.answers ?? {}) as Answers),
  };

  return (
    <AppShell>
      <QuestionnaireForm
        assessmentId={data.id}
        businessName={client?.business_name ?? "Unknown business"}
        initialAnswers={answers}
      />
    </AppShell>
  );
}
