"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { scoreAssessment } from "@/lib/scoring";
import { isDemoMode } from "@/lib/demo/data";
import type { Answers, AssessmentStatus } from "@/lib/types";

export async function createClientAndAssessment(formData: FormData) {
  if (isDemoMode) redirect("/");
  const supabase = await createClient();

  const businessName = String(formData.get("business_name") ?? "").trim();
  if (!businessName) throw new Error("Business name is required");

  const { data: client, error: clientError } = await supabase
    .from("clients")
    .insert({
      business_name: businessName,
      sector: String(formData.get("sector") ?? "") || null,
      contact_name: String(formData.get("contact_name") ?? "") || null,
      contact_email: String(formData.get("contact_email") ?? "") || null,
      employee_count: String(formData.get("employee_count") ?? "") || null,
    })
    .select("id")
    .single();

  if (clientError) throw new Error(clientError.message);

  const { data: assessment, error: assessmentError } = await supabase
    .from("assessments")
    .insert({ client_id: client.id, status: "Draft", answers: {} })
    .select("id")
    .single();

  if (assessmentError) throw new Error(assessmentError.message);

  revalidatePath("/");
  redirect(`/assessments/${assessment.id}`);
}

export async function saveAnswers(assessmentId: string, answers: Answers) {
  if (isDemoMode) return;
  const supabase = await createClient();
  const { error } = await supabase
    .from("assessments")
    .update({ answers })
    .eq("id", assessmentId);
  if (error) throw new Error(error.message);
}

export async function completeAssessment(assessmentId: string) {
  if (isDemoMode) redirect(`/assessments/${assessmentId}/report`);
  const supabase = await createClient();

  const { data: assessment, error: readError } = await supabase
    .from("assessments")
    .select("answers")
    .eq("id", assessmentId)
    .single();
  if (readError) throw new Error(readError.message);

  const result = scoreAssessment((assessment.answers ?? {}) as Answers);

  const { error: reportError } = await supabase.from("reports").upsert(
    {
      assessment_id: assessmentId,
      overall_score: result.overallPercentage,
      category_scores: result.categoryScores,
      action_items: result.actionItems,
      generated_at: new Date().toISOString(),
    },
    { onConflict: "assessment_id" },
  );
  if (reportError) throw new Error(reportError.message);

  const { error: statusError } = await supabase
    .from("assessments")
    .update({ status: "Completed", completed_at: new Date().toISOString() })
    .eq("id", assessmentId);
  if (statusError) throw new Error(statusError.message);

  revalidatePath("/");
  redirect(`/assessments/${assessmentId}/report`);
}

export async function updateStatus(
  assessmentId: string,
  status: AssessmentStatus,
) {
  if (isDemoMode) return;
  const supabase = await createClient();
  const { error } = await supabase
    .from("assessments")
    .update({ status })
    .eq("id", assessmentId);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath(`/assessments/${assessmentId}/report`);
}

export async function saveClosingNote(assessmentId: string, note: string) {
  if (isDemoMode) return;
  const supabase = await createClient();
  const { error } = await supabase
    .from("reports")
    .update({ closing_note: note })
    .eq("assessment_id", assessmentId);
  if (error) throw new Error(error.message);
  revalidatePath(`/assessments/${assessmentId}/report`);
}
