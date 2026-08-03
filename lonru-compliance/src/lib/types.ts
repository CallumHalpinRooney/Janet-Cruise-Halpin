export type AnswerType = "yesno" | "select" | "multi" | "text";

export type RiskScore = 0 | 1 | 2;

export interface Question {
  id: string;
  type: AnswerType;
  text: string;
  help?: string;
  options?: string[];
  /** Answer value -> risk score. Values not listed score 0. */
  risk?: Record<string, RiskScore>;
  /** Adds a "Not applicable" choice that always scores 0. */
  allowNa?: boolean;
}

export interface Category {
  id: string;
  title: string;
  blurb: string;
  /** Enforcement-severity multiplier. >= HIGH_WEIGHT_THRESHOLD is a high-weight category. */
  weight: number;
  questions: Question[];
}

export interface Questionnaire {
  version: number;
  categories: Category[];
}

export type AnswerValue = string | string[] | null;
export type Answers = Record<string, AnswerValue>;

export type RiskRating = "Low" | "Medium" | "High";
export type ActionTier = "Critical" | "Important" | "Recommended";

export interface CategoryScore {
  categoryId: string;
  title: string;
  weight: number;
  /** Sum of risk scores across answered scoring questions. */
  rawScore: number;
  maxScore: number;
  /** 0-100, higher is better. */
  percentage: number;
  rating: RiskRating;
  answeredCount: number;
  scoringCount: number;
  summary: string;
}

export interface ActionItem {
  tier: ActionTier;
  categoryId: string;
  category: string;
  questionId: string;
  question: string;
  answer: string;
  score: RiskScore;
  recommendation: string;
}

export interface ScoringResult {
  overallPercentage: number;
  overallRating: RiskRating;
  categoryScores: CategoryScore[];
  actionItems: ActionItem[];
  executiveSummary: string;
  completeness: number;
}

export type AssessmentStatus =
  | "Draft"
  | "Completed"
  | "Report Sent"
  | "Follow-up Booked";

export interface Client {
  id: string;
  business_name: string;
  sector: string | null;
  contact_name: string | null;
  contact_email: string | null;
  employee_count: string | null;
  created_at: string;
}

export interface Assessment {
  id: string;
  client_id: string;
  status: AssessmentStatus;
  answers: Answers;
  created_at: string;
  completed_at: string | null;
}

export interface Report {
  id: string;
  assessment_id: string;
  overall_score: number;
  category_scores: CategoryScore[];
  action_items: ActionItem[];
  pdf_url: string | null;
  generated_at: string;
  closing_note: string | null;
}
