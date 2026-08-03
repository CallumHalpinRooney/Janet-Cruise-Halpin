import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import QuestionnaireForm from "@/components/QuestionnaireForm";
import { getAssessment } from "@/lib/data";
import type { Answers } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AssessmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getAssessment(id);

  if (!data) notFound();

  const client = data.client;

  // Seed the questionnaire from the client record so it isn't re-keyed.
  const answers: Answers = {
    ...(client?.sector ? { org_sector: client.sector } : {}),
    ...(client?.employee_count ? { org_employees: client.employee_count } : {}),
    ...data.answers,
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
