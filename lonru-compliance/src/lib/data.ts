import { createClient } from "@/lib/supabase/server";
import { scoreAssessment } from "@/lib/scoring";
import { demoAssessments, isDemoMode } from "@/lib/demo/data";
import type { Answers, AssessmentStatus } from "@/lib/types";

export interface AssessmentListRow {
  id: string;
  status: AssessmentStatus;
  created_at: string;
  businessName: string;
  sector: string | null;
  overallScore: number | null;
}

export interface AssessmentDetail {
  id: string;
  status: AssessmentStatus;
  answers: Answers;
  completed_at: string | null;
  client: {
    business_name: string;
    sector: string | null;
    contact_name: string | null;
    employee_count: string | null;
  } | null;
  report: { closing_note: string | null; generated_at: string } | null;
}

export async function listAssessments(): Promise<{
  rows: AssessmentListRow[];
  error: string | null;
}> {
  if (isDemoMode) {
    return {
      rows: demoAssessments.map((a) => ({
        id: a.id,
        status: a.status,
        created_at: a.created_at,
        businessName: a.client.business_name,
        sector: a.client.sector,
        overallScore: a.report
          ? scoreAssessment(a.answers).overallPercentage
          : null,
      })),
      error: null,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("assessments")
    .select(
      "id, status, created_at, clients(business_name, sector), reports(overall_score)",
    )
    .order("created_at", { ascending: false });

  if (error) return { rows: [], error: error.message };

  const raw = (data ?? []) as unknown as {
    id: string;
    status: AssessmentStatus;
    created_at: string;
    clients: { business_name: string; sector: string | null } | null;
    reports: { overall_score: number }[] | null;
  }[];

  return {
    rows: raw.map((r) => ({
      id: r.id,
      status: r.status,
      created_at: r.created_at,
      businessName: r.clients?.business_name ?? "Unknown",
      sector: r.clients?.sector ?? null,
      overallScore: r.reports?.[0]?.overall_score ?? null,
    })),
    error: null,
  };
}

export async function getAssessment(
  id: string,
): Promise<AssessmentDetail | null> {
  if (isDemoMode) {
    const a = demoAssessments.find((d) => d.id === id);
    return a
      ? {
          id: a.id,
          status: a.status,
          answers: a.answers,
          completed_at: a.completed_at,
          client: a.client,
          report: a.report,
        }
      : null;
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("assessments")
    .select(
      "id, status, answers, completed_at, clients(business_name, sector, contact_name, employee_count), reports(closing_note, generated_at)",
    )
    .eq("id", id)
    .single();

  if (!data) return null;

  return {
    id: data.id,
    status: data.status,
    answers: (data.answers ?? {}) as Answers,
    completed_at: data.completed_at,
    client: (data.clients ?? null) as unknown as AssessmentDetail["client"],
    report:
      (data.reports as unknown as AssessmentDetail["report"][] | null)?.[0] ??
      null,
  };
}
