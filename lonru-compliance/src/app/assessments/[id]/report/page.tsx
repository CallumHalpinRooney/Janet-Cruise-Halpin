import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import RiskBadge from "@/components/RiskBadge";
import ClosingNoteEditor from "@/components/ClosingNoteEditor";
import { branding } from "@/config/branding";
import { createClient } from "@/lib/supabase/server";
import { scoreAssessment } from "@/lib/scoring";
import type { Answers, ActionItem, ActionTier } from "@/lib/types";

export const dynamic = "force-dynamic";

const TIERS: { tier: ActionTier; heading: string; blurb: string }[] = [
  {
    tier: "Critical",
    heading: "Critical — address immediately",
    blurb: "These represent real legal exposure and should be dealt with first.",
  },
  {
    tier: "Important",
    heading: "Important — address soon",
    blurb: "Gaps that would be difficult to defend if the business were questioned.",
  },
  {
    tier: "Recommended",
    heading: "Recommended — best practice",
    blurb: "Not urgent, but worth doing to put the business on a solid footing.",
  },
];

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("assessments")
    .select(
      "id, answers, completed_at, clients(business_name, sector, contact_name), reports(closing_note, generated_at)",
    )
    .eq("id", id)
    .single();

  if (!data) notFound();

  const client = data.clients as unknown as {
    business_name: string;
    sector: string | null;
    contact_name: string | null;
  } | null;
  const report = (data.reports as unknown as
    | { closing_note: string | null; generated_at: string }[]
    | null)?.[0];

  const result = scoreAssessment((data.answers ?? {}) as Answers);
  const closingNote = report?.closing_note ?? branding.defaultClosingNote;
  const generatedAt = report?.generated_at ?? data.completed_at;

  return (
    <AppShell>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-brand">
            {client?.business_name ?? "Assessment"}
          </h1>
          <p className="text-sm text-muted">
            GDPR risk assessment
            {generatedAt &&
              ` · ${new Date(generatedAt).toLocaleDateString("en-IE")}`}
          </p>
        </div>
        <div className="no-print flex gap-3">
          <Link
            href={`/assessments/${id}`}
            className="rounded border border-black/15 px-4 py-2 text-sm"
          >
            Edit answers
          </Link>
          <a
            href={`/api/assessments/${id}/pdf`}
            className="rounded bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Download PDF
          </a>
        </div>
      </div>

      <section className="mt-6 rounded-lg border border-black/10 bg-white p-6">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-4xl font-semibold text-brand">
              {result.overallPercentage}%
            </p>
            <p className="text-xs uppercase tracking-wide text-muted">
              Overall score
            </p>
          </div>
          <div>
            <RiskBadge rating={result.overallRating} />
            <p className="mt-1 text-xs uppercase tracking-wide text-muted">
              Risk rating
            </p>
          </div>
          <div>
            <p className="text-lg font-medium">{result.completeness}%</p>
            <p className="text-xs uppercase tracking-wide text-muted">
              Questionnaire completeness
            </p>
          </div>
        </div>
        <p className="mt-4 max-w-3xl leading-relaxed">
          {result.executiveSummary}
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-brand">
          Category breakdown
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {result.categoryScores.map((c) => (
            <div
              key={c.categoryId}
              className="rounded-lg border border-black/10 bg-white p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-medium">{c.title}</h3>
                <RiskBadge rating={c.rating} />
              </div>
              <p className="mt-1 text-xs text-muted">
                {c.percentage}% · {c.answeredCount}/{c.scoringCount} scored
                questions answered
              </p>
              <p className="mt-2 text-sm leading-relaxed">{c.summary}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-brand">
          Prioritised actions
        </h2>
        {result.actionItems.length === 0 && (
          <p className="mt-2 text-sm text-muted">
            No actions identified from the answers provided.
          </p>
        )}
        {TIERS.map(({ tier, heading, blurb }) => {
          const items = result.actionItems.filter(
            (a: ActionItem) => a.tier === tier,
          );
          if (!items.length) return null;
          return (
            <div key={tier} className="mt-4">
              <h3 className="font-medium">{heading}</h3>
              <p className="text-xs text-muted">{blurb}</p>
              <ol className="mt-2 space-y-2">
                {items.map((a) => (
                  <li
                    key={a.questionId}
                    className="rounded-lg border border-black/10 bg-white p-4"
                  >
                    <p className="text-xs uppercase tracking-wide text-muted">
                      {a.category}
                    </p>
                    <p className="mt-1 leading-relaxed">{a.recommendation}</p>
                    <p className="mt-2 text-xs text-muted">
                      Based on: “{a.question}” — {a.answer}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-brand">Closing note</h2>
        <ClosingNoteEditor assessmentId={id} initialNote={closingNote} />
      </section>

      <p className="mt-8 text-xs text-muted">{branding.reportDisclaimer}</p>
    </AppShell>
  );
}
