import {
  ContentPlanItem,
  DecisionResult,
  DecisionVariation,
  LegacyContentResult,
  PreviousStrategyResult,
  PreviousVariationResult,
  ResultState,
  VariationType
} from "@/lib/content-types";

export function isContentPlanItem(value: unknown): value is ContentPlanItem {
  return (
    !!value &&
    typeof value === "object" &&
    typeof (value as { day?: unknown }).day === "string" &&
    typeof (value as { idea?: unknown }).idea === "string"
  );
}

export function isLegacyContentResult(value: unknown): value is LegacyContentResult {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<LegacyContentResult>;
  return (
    typeof candidate.caption === "string" &&
    Array.isArray(candidate.hashtags) &&
    candidate.hashtags.every((item) => typeof item === "string") &&
    Array.isArray(candidate.content_plan) &&
    candidate.content_plan.every(isContentPlanItem)
  );
}

export function isDecisionVariation(value: unknown): value is DecisionVariation {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<DecisionVariation>;
  return (
    (candidate.type === "emotional" ||
      candidate.type === "educational" ||
      candidate.type === "viral") &&
    typeof candidate.caption === "string" &&
    Array.isArray(candidate.hashtags) &&
    candidate.hashtags.every((item) => typeof item === "string") &&
    typeof candidate.engagement_score === "number" &&
    typeof candidate.hook_strength === "number" &&
    (typeof candidate.CTA_strength === "number" ||
      typeof candidate.cta_strength === "number") &&
    typeof candidate.reasoning === "string" &&
    (typeof candidate.weaknesses === "string" ||
      (Array.isArray(candidate.weaknesses) &&
        candidate.weaknesses.every((item) => typeof item === "string"))) &&
    Array.isArray(candidate.improvement_suggestions) &&
    candidate.improvement_suggestions.every((item) => typeof item === "string")
  );
}

export function isDecisionResult(value: unknown): value is DecisionResult {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<DecisionResult>;
  return (
    Array.isArray(candidate.variations) &&
    candidate.variations.length === 3 &&
    candidate.variations.every(isDecisionVariation) &&
    typeof candidate.best_variation_index === "number" &&
    candidate.best_variation_index >= 0 &&
    candidate.best_variation_index <= 2 &&
    typeof candidate.comparison_summary === "string" &&
    typeof candidate.optimized_caption === "string" &&
    Array.isArray(candidate.optimized_hashtags) &&
    candidate.optimized_hashtags.every((item) => typeof item === "string") &&
    typeof candidate.expected_score_after_optimization === "number" &&
    typeof candidate.final_recommendation === "string" &&
    typeof candidate.execution_tip === "string" &&
    typeof candidate.risk_note === "string"
  );
}

export function isPreviousVariationResult(value: unknown): value is PreviousVariationResult {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<PreviousVariationResult>;
  return (
    (candidate.type === "emotional" ||
      candidate.type === "educational" ||
      candidate.type === "viral") &&
    typeof candidate.caption === "string" &&
    Array.isArray(candidate.hashtags) &&
    candidate.hashtags.every((item) => typeof item === "string") &&
    Array.isArray(candidate.content_plan) &&
    candidate.content_plan.every(isContentPlanItem) &&
    typeof candidate.engagement_score === "number" &&
    typeof candidate.hook_strength === "number" &&
    typeof candidate.cta_strength === "number" &&
    typeof candidate.reasoning === "string" &&
    typeof candidate.target_emotion === "string" &&
    typeof candidate.hook_type === "string" &&
    Array.isArray(candidate.improvement_suggestions) &&
    candidate.improvement_suggestions.every((item) => typeof item === "string") &&
    candidate.optimized_version !== undefined &&
    typeof candidate.optimized_version === "object" &&
    typeof candidate.optimized_version.improved_caption === "string" &&
    Array.isArray(candidate.optimized_version.improved_hashtags) &&
    candidate.optimized_version.improved_hashtags.every(
      (item) => typeof item === "string"
    )
  );
}

export function isPreviousStrategyResult(value: unknown): value is PreviousStrategyResult {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<PreviousStrategyResult>;
  return (
    Array.isArray(candidate.variations) &&
    candidate.variations.length === 3 &&
    candidate.variations.every(isPreviousVariationResult) &&
    typeof candidate.best_variation_index === "number" &&
    candidate.best_variation_index >= 0 &&
    candidate.best_variation_index <= 2 &&
    typeof candidate.comparison_analysis === "string" &&
    typeof candidate.overall_strategy_advice === "string" &&
    typeof candidate.content_risk === "string" &&
    typeof candidate.growth_suggestion === "string"
  );
}

export function isResultState(value: unknown): value is ResultState {
  return (
    isDecisionResult(value) ||
    isPreviousStrategyResult(value) ||
    isLegacyContentResult(value)
  );
}

export function normalizeRawText(text: string): string {
  return text.trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
}

export function buildFallbackLegacyResult(raw: string): LegacyContentResult {
  return {
    caption: raw,
    hashtags: [],
    content_plan: []
  };
}

export function parseUnknownPayload(payload: unknown): ResultState | null {
  if (isResultState(payload)) {
    return payload;
  }

  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    isResultState((payload as { data: unknown }).data)
  ) {
    return (payload as { data: ResultState }).data;
  }

  if (typeof payload === "string") {
    const raw = normalizeRawText(payload);
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (isResultState(parsed)) {
        return parsed;
      }
    } catch {
      return buildFallbackLegacyResult(raw);
    }
    return buildFallbackLegacyResult(raw);
  }

  return null;
}

export function isDecisionMode(result: ResultState): result is DecisionResult {
  return isDecisionResult(result);
}

export function isPreviousMode(result: ResultState): result is PreviousStrategyResult {
  return isPreviousStrategyResult(result);
}

export function getVariationLabel(value: VariationType): string {
  if (value === "emotional") {
    return "Emotional";
  }
  if (value === "educational") {
    return "Educational";
  }
  return "Viral";
}

export function getCtaStrength(variation: DecisionVariation): number {
  if (typeof variation.CTA_strength === "number") {
    return variation.CTA_strength;
  }
  if (typeof variation.cta_strength === "number") {
    return variation.cta_strength;
  }
  return 0;
}

export function firstNonEmptyString(...values: Array<string | undefined>): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return "";
}

export function getDecisionComparisonSummary(result: DecisionResult): string {
  const tradeOff = Array.isArray(result.trade_off_analysis)
    ? result.trade_off_analysis.find(
        (item) => typeof item === "string" && item.trim().length > 0
      )
    : "";
  return firstNonEmptyString(
    result.decision_basis,
    tradeOff,
    result.comparison_summary,
    result.comparison?.comparison_matrix,
    result.comparison?.strategic_winner
  );
}

export function getDecisionFinalCaption(result: DecisionResult): string {
  const best = result.variations[result.best_variation_index] || result.variations[0];
  return firstNonEmptyString(
    result.optimized_caption,
    result.optimization?.optimized_caption,
    best?.caption
  );
}

export function getDecisionFinalHashtags(result: DecisionResult): string[] {
  const best = result.variations[result.best_variation_index] || result.variations[0];
  if (result.optimized_hashtags.length > 0) {
    return result.optimized_hashtags;
  }
  if (result.optimization?.optimized_hashtags?.length) {
    return result.optimization.optimized_hashtags;
  }
  return best?.hashtags ?? [];
}

export function getDecisionFinalRecommendation(result: DecisionResult): string {
  const best = result.variations[result.best_variation_index] || result.variations[0];
  return firstNonEmptyString(
    result.final_recommendation,
    result.final_decision?.final_recommendation,
    result.comparison?.strategic_winner,
    best?.reasoning
  );
}

export function getDecisionExecutionTip(result: DecisionResult): string {
  return firstNonEmptyString(
    result.execution_tip,
    result.execution_steps?.[0],
    result.final_decision?.execution_tip,
    result.optimization?.optimization_changes?.[0]
  );
}

export function getDecisionRiskNote(result: DecisionResult): string {
  const best = result.variations[result.best_variation_index] || result.variations[0];
  const weakness =
    typeof best?.weaknesses === "string" ? best.weaknesses : best?.weaknesses?.[0];
  return firstNonEmptyString(
    result.risk_note,
    result.final_decision?.risk_note,
    result.comparison?.risk_assessment,
    weakness
  );
}

export function getDecisionWeakness(value: DecisionVariation): string {
  if (typeof value.weaknesses === "string") {
    return value.weaknesses;
  }
  if (Array.isArray(value.weaknesses)) {
    return value.weaknesses.find((item) => item.trim().length > 0) ?? "";
  }
  return "";
}

export function getDecisionExecutionSteps(result: DecisionResult): string[] {
  if (Array.isArray(result.execution_steps) && result.execution_steps.length > 0) {
    return result.execution_steps;
  }

  const fallback = firstNonEmptyString(
    result.execution_tip,
    result.final_decision?.execution_tip,
    result.optimization?.optimization_changes?.[0]
  );

  return fallback ? [fallback] : [];
}

export function getNormalizedContentPlan(
  plan: ContentPlanItem[] | undefined
): ContentPlanItem[] {
  if (!Array.isArray(plan)) {
    return [];
  }

  return plan
    .filter(
      (item) =>
        typeof item.day === "string" &&
        item.day.trim().length > 0 &&
        typeof item.idea === "string" &&
        item.idea.trim().length > 0
    )
    .map((item) => ({ day: item.day.trim(), idea: item.idea.trim() }))
    .slice(0, 7);
}

export function getBestVariationPlan(result: DecisionResult): ContentPlanItem[] {
  const best = result.variations[result.best_variation_index] ?? result.variations[0];
  return getNormalizedContentPlan(best?.content_plan);
}

export function cleanModelText(value: string): string {
  return value
    .replace(/\*\*/g, "")
    .replace(/\s+\n/g, "\n")
    .replace(/\r/g, "")
    .trim();
}

export function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString();
}
