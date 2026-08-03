import Link from "next/link";
import AppShell from "@/components/AppShell";
import RiskBadge from "@/components/RiskBadge";
import StatusSelect from "@/components/StatusSelect";
import { createClient } from "@/lib/supabase/server";
import type { AssessmentStatus, RiskRating } from "@/lib/types";

export const dynamic = "force-dynamic";

interface Row {
  id: string;
  status: AssessmentStatus;
  created_at: string;
  completed_at: string | null;
  clients: { business_name: string; sector: string | null } | null;
  reports: { overall_score: number }[];
}

function ratingFor(score: number): RiskRating {
  if (score >= 80) return "Low";
  if (score >= 55) return "Medium";
  return "High";
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("assessments")
    .select(
      "id, status, created_at, completed_at, clients(business_name, sector), reports(overall_score)",
    )
    .order("created_at", { ascending: false });

  const rows = (data ?? []) as unknown as Row[];

  return (
    <AppShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-brand">Assessments</h1>
          <p className="text-sm text-muted">
            {rows.length} assessment{rows.length === 1 ? "" : "s"} on file
          </p>
        </div>
        <Link
          href="/clients/new"
          className="rounded bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          New assessment
        </Link>
      </div>

      {error && (
        <p className="mt-6 rounded bg-risk-high/10 px-4 py-3 text-sm text-risk-high">
          Could not load assessments: {error.message}
        </p>
      )}

      {!error && rows.length === 0 && (
        <p className="mt-10 rounded border border-dashed border-black/15 p-10 text-center text-muted">
          No assessments yet. Create your first client to get started.
        </p>
      )}

      {rows.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-black/10 bg-white">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-sand text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Business</th>
                <th className="px-4 py-3 font-medium">Sector</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3 font-medium">Risk</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const score = row.reports?.[0]?.overall_score ?? null;
                return (
                  <tr key={row.id} className="border-t border-black/5">
                    <td className="px-4 py-3 font-medium">
                      {row.clients?.business_name ?? "Unknown"}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {row.clients?.sector ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {new Date(row.created_at).toLocaleDateString("en-IE")}
                    </td>
                    <td className="px-4 py-3">
                      {score === null ? "—" : `${score}%`}
                    </td>
                    <td className="px-4 py-3">
                      {score === null ? (
                        <span className="text-muted">—</span>
                      ) : (
                        <RiskBadge rating={ratingFor(score)} />
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusSelect
                        assessmentId={row.id}
                        status={row.status}
                        disabled={score === null}
                      />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        href={`/assessments/${row.id}`}
                        className="text-brand underline underline-offset-2"
                      >
                        Edit
                      </Link>
                      {score !== null && (
                        <Link
                          href={`/assessments/${row.id}/report`}
                          className="ml-3 text-brand underline underline-offset-2"
                        >
                          Report
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
