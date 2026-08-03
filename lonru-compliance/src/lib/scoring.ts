import { questionnaire, HIGH_WEIGHT_THRESHOLD } from "@/config/questionnaire";
import { recommendationFor } from "@/config/recommendations";
import type {
  ActionItem,
  Answers,
  AnswerValue,
  Category,
  CategoryScore,
  Question,
  RiskRating,
  RiskScore,
  ScoringResult,
} from "@/lib/types";

const isScoring = (q: Question) => q.type !== "text" && !!q.risk;

function scoreAnswer(question: Question, value: AnswerValue): RiskScore | null {
  if (value === null || value === undefined || value === "") return null;
  if (Array.isArray(value) && value.length === 0) return null;
  if (!question.risk) return null;

  const values = Array.isArray(value) ? value : [value];
  if (values.includes("na")) return 0;

  // Multi-select takes the worst-scoring selected option.
  return values.reduce<RiskScore>(
    (worst, v) => (Math.max(worst, question.risk?.[v] ?? 0) as RiskScore),
    0,
  );
}

function ratingFromPercentage(pct: number): RiskRating {
  if (pct >= 80) return "Low";
  if (pct >= 55) return "Medium";
  return "High";
}

function displayAnswer(value: AnswerValue): string {
  if (value === null || value === undefined || value === "") return "Not answered";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "Not answered";
  if (value === "na") return "Not applicable";
  if (value === "yes") return "Yes";
  if (value === "no") return "No";
  if (value === "unsure") return "Not sure";
  return value;
}

function categorySummary(category: Category, rating: RiskRating, high: number): string {
  const base = category.blurb;
  if (rating === "Low") {
    return `${base} Controls here are broadly in place, with no material gaps identified.`;
  }
  if (rating === "Medium") {
    return `${base} Some of the expected controls are in place but there are gaps that should be closed.`;
  }
  return `${base} This area has ${high} significant gap${high === 1 ? "" : "s"} and represents real exposure.`;
}

function tierFor(score: RiskScore, weight: number): ActionItem["tier"] | null {
  const highWeight = weight >= HIGH_WEIGHT_THRESHOLD;
  if (score === 2) return highWeight ? "Critical" : "Important";
  if (score === 1) return highWeight ? "Important" : "Recommended";
  return null;
}

export function scoreAssessment(answers: Answers): ScoringResult {
  const categoryScores: CategoryScore[] = [];
  const actionItems: ActionItem[] = [];
  let totalWeighted = 0;
  let totalWeightedMax = 0;
  let totalScoring = 0;
  let totalAnswered = 0;

  for (const category of questionnaire.categories) {
    const scoringQuestions = category.questions.filter(isScoring);
    let raw = 0;
    let answered = 0;
    let highCount = 0;

    for (const question of scoringQuestions) {
      const score = scoreAnswer(question, answers[question.id] ?? null);
      if (score === null) continue;
      answered += 1;
      raw += score;
      if (score === 2) highCount += 1;

      const tier = tierFor(score, category.weight);
      if (tier) {
        actionItems.push({
          tier,
          categoryId: category.id,
          category: category.title,
          questionId: question.id,
          question: question.text,
          answer: displayAnswer(answers[question.id] ?? null),
          score,
          recommendation: recommendationFor(question.id, score),
        });
      }
    }

    const maxScore = answered * 2;
    const percentage = maxScore === 0 ? 100 : Math.round(((maxScore - raw) / maxScore) * 100);
    const rating = answered === 0 ? "High" : ratingFromPercentage(percentage);

    totalScoring += scoringQuestions.length;
    totalAnswered += answered;
    totalWeighted += raw * category.weight;
    totalWeightedMax += maxScore * category.weight;

    categoryScores.push({
      categoryId: category.id,
      title: category.title,
      weight: category.weight,
      rawScore: raw,
      maxScore,
      percentage,
      rating,
      answeredCount: answered,
      scoringCount: scoringQuestions.length,
      summary:
        answered === 0
          ? `${category.blurb} No answers were provided for this area, so it cannot be assessed and is treated as high risk.`
          : categorySummary(category, rating, highCount),
    });
  }

  const overallPercentage =
    totalWeightedMax === 0
      ? 0
      : Math.round(((totalWeightedMax - totalWeighted) / totalWeightedMax) * 100);
  const overallRating = ratingFromPercentage(overallPercentage);

  const tierOrder = { Critical: 0, Important: 1, Recommended: 2 } as const;
  actionItems.sort(
    (a, b) => tierOrder[a.tier] - tierOrder[b.tier] || b.score - a.score,
  );

  const criticalCount = actionItems.filter((a) => a.tier === "Critical").length;
  const importantCount = actionItems.filter((a) => a.tier === "Important").length;

  return {
    overallPercentage,
    overallRating,
    categoryScores,
    actionItems,
    completeness: totalScoring === 0 ? 0 : Math.round((totalAnswered / totalScoring) * 100),
    executiveSummary: buildExecutiveSummary(
      overallPercentage,
      overallRating,
      criticalCount,
      importantCount,
      categoryScores,
    ),
  };
}

function buildExecutiveSummary(
  pct: number,
  rating: RiskRating,
  critical: number,
  important: number,
  categories: CategoryScore[],
): string {
  const worst = [...categories]
    .filter((c) => c.rating === "High")
    .sort((a, b) => b.weight - a.weight || a.percentage - b.percentage)
    .slice(0, 3)
    .map((c) => c.title);

  const opening =
    rating === "Low"
      ? `The business scores ${pct}% against the areas reviewed, which places it in the low risk band. The fundamentals are in place.`
      : rating === "Medium"
        ? `The business scores ${pct}% against the areas reviewed, placing it in the medium risk band. Core practices exist but there are gaps that would be difficult to defend if questioned.`
        : `The business scores ${pct}% against the areas reviewed, placing it in the high risk band. Several basic requirements are not currently being met.`;

  const counts =
    critical === 0 && important === 0
      ? " No urgent actions were identified."
      : ` We identified ${critical} critical item${critical === 1 ? "" : "s"} that should be addressed immediately and ${important} further item${important === 1 ? "" : "s"} to resolve in the near term.`;

  const focus = worst.length
    ? ` The weakest areas are ${worst.join(", ")}.`
    : "";

  return opening + counts + focus;
}
