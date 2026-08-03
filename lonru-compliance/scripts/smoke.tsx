/**
 * Offline check of the scoring engine and PDF renderer — no Supabase needed.
 * Run: npx tsx scripts/smoke.tsx
 */
import React from "react";
import { writeFileSync } from "node:fs";
import { renderToBuffer } from "@react-pdf/renderer";
import { questionnaire } from "../src/config/questionnaire";
import { scoreAssessment } from "../src/lib/scoring";
import { ReportDocument } from "../src/lib/pdf/ReportDocument";
import { branding } from "../src/config/branding";
import type { Answers } from "../src/lib/types";

// Worst plausible answer for every scoring question, to exercise every branch.
const worst: Answers = {};
for (const category of questionnaire.categories) {
  for (const q of category.questions) {
    if (!q.risk) continue;
    const twos = Object.entries(q.risk)
      .filter(([, v]) => v === 2)
      .map(([k]) => k);
    if (!twos.length) continue;
    worst[q.id] = q.type === "multi" ? twos : twos[0];
  }
}

const result = scoreAssessment(worst);
console.log("overall:", result.overallPercentage, result.overallRating);
console.log("completeness:", result.completeness);
console.log(
  "tiers:",
  ["Critical", "Important", "Recommended"].map(
    (t) => `${t}=${result.actionItems.filter((a) => a.tier === t).length}`,
  ).join(" "),
);

const missingRecs = result.actionItems.filter((a) => !a.recommendation.trim());
console.log("action items missing a recommendation:", missingRecs.length);

const empty = scoreAssessment({});
console.log("empty assessment:", empty.overallPercentage, empty.overallRating);

// Best plausible answer for every scoring question.
const best: Answers = {};
for (const category of questionnaire.categories) {
  for (const q of category.questions) {
    if (!q.risk) continue;
    const zeros = (q.type === "yesno"
      ? ["yes", "no", "unsure", "na"]
      : [...(q.options ?? []), ...(q.allowNa ? ["na"] : [])]
    ).filter((v) => (q.risk?.[v] ?? 0) === 0);
    if (!zeros.length) continue;
    best[q.id] = q.type === "multi" ? [zeros[0]] : zeros[0];
  }
}
const good = scoreAssessment(best);
console.log(
  "best-case:",
  good.overallPercentage,
  good.overallRating,
  `${good.actionItems.length} actions`,
);

renderToBuffer(
  React.createElement(ReportDocument, {
    businessName: "Sample Trading Ltd",
    sector: "Retail",
    contactName: "A. Client",
    generatedAt: new Date().toISOString(),
    closingNote: branding.defaultClosingNote,
    result,
  }) as never,
).then((buffer) => {
  writeFileSync("/tmp/lonru-sample-report.pdf", buffer);
  console.log("pdf bytes:", buffer.length);
});
