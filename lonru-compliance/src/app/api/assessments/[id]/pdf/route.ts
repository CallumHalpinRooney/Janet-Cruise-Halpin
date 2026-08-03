import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { createClient } from "@/lib/supabase/server";
import { scoreAssessment } from "@/lib/scoring";
import { ReportDocument } from "@/lib/pdf/ReportDocument";
import { branding } from "@/config/branding";
import type { Answers } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { data } = await supabase
    .from("assessments")
    .select(
      "id, answers, completed_at, clients(business_name, sector, contact_name), reports(closing_note, generated_at)",
    )
    .eq("id", id)
    .single();

  if (!data) return new Response("Not found", { status: 404 });

  const client = data.clients as unknown as {
    business_name: string;
    sector: string | null;
    contact_name: string | null;
  } | null;
  const report = (data.reports as unknown as
    | { closing_note: string | null; generated_at: string }[]
    | null)?.[0];

  const result = scoreAssessment((data.answers ?? {}) as Answers);
  const businessName = client?.business_name ?? "Assessment";

  const element = React.createElement(ReportDocument, {
    businessName,
    sector: client?.sector ?? null,
    contactName: client?.contact_name ?? null,
    generatedAt:
      report?.generated_at ?? data.completed_at ?? new Date().toISOString(),
    closingNote: report?.closing_note ?? branding.defaultClosingNote,
    result,
  });

  const buffer = await renderToBuffer(
    element as unknown as Parameters<typeof renderToBuffer>[0],
  );

  const filename = `${businessName.replace(/[^a-z0-9]+/gi, "-")}-gdpr-assessment.pdf`;

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
