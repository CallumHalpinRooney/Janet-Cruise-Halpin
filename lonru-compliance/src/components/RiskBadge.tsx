import type { RiskRating } from "@/lib/types";

const styles: Record<RiskRating, string> = {
  Low: "bg-risk-low/12 text-risk-low",
  Medium: "bg-risk-medium/15 text-risk-medium",
  High: "bg-risk-high/12 text-risk-high",
};

export default function RiskBadge({ rating }: { rating: RiskRating }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[rating]}`}
    >
      {rating}
    </span>
  );
}
