import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import { createClient } from "@/lib/supabase/server";
import { getAssessment } from "@/lib/data";
import { isDemoMode } from "@/lib/demo/data";
import { scoreAssessment } from "@/lib/scoring";
import { ReportDocument } from "@/lib/pdf/ReportDocument";
import { branding } from "@/config/branding";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!isDemoMode) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return new Response("Unauthorized", { status: 401 });
  }

  const data = await getAssessment(id);
  if (!data) return new Response("Not found", { status: 404 });

  const client = data.client;
  const report = data.report;

  const result = scoreAssessment(data.answers);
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
