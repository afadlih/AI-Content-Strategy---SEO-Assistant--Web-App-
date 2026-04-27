export type Platform = "instagram" | "tiktok" | "twitter" | "linkedin";

export type Tone =
  | "casual"
  | "viral"
  | "formal"
  | "inspirational"
  | "humorous"
  | "educational"
  | "engaging"
  | "controversial"
  | "storytelling"
  | "urgent";

export type Language = "id" | "en";
export type VariationType = "emotional" | "educational" | "viral";

export type ContentPlanItem = {
  day: string;
  idea: string;
};

export type LegacyContentResult = {
  caption: string;
  hashtags: string[];
  content_plan: ContentPlanItem[];
  seo_keywords?: string[];
};

export type PreviousVariationResult = {
  type: VariationType;
  caption: string;
  hashtags: string[];
  content_plan: ContentPlanItem[];
  engagement_score: number;
  hook_strength: number;
  cta_strength: number;
  reasoning: string;
  target_emotion: string;
  hook_type: string;
  improvement_suggestions: string[];
  optimized_version: {
    improved_caption: string;
    improved_hashtags: string[];
  };
};

export type PreviousStrategyResult = {
  variations: PreviousVariationResult[];
  best_variation_index: number;
  comparison_analysis: string;
  overall_strategy_advice: string;
  content_risk: string;
  growth_suggestion: string;
};

export type DecisionVariation = {
  type: VariationType;
  caption: string;
  hashtags: string[];
  engagement_score: number;
  hook_strength: number;
  CTA_strength?: number;
  cta_strength?: number;
  reasoning: string;
  weaknesses: string | string[];
  style_identity?: string;
  improvement_suggestions: string[];
  content_plan?: ContentPlanItem[];
  strategic_foundation?: string;
  psychological_trigger?: string;
  algorithmic_advantage?: string;
  caption_length?: number;
  hashtag_strategy?: string;
  hook_analysis?: string;
  virality_probability?: number;
  conversion_probability?: number;
  A_B_test_variant?: string;
  tone_compliance_reason?: string;
};

export type DecisionResult = {
  strategic_brief?: {
    topic?: string;
    platform?: string;
    audience_insight?: string;
    algorithm_opportunity?: string;
    primary_trigger?: string;
  };
  variations: DecisionVariation[];
  best_variation_index: number;
  comparison_summary: string;
  decision_basis?: string;
  trade_off_analysis?: string[];
  optimized_caption: string;
  optimized_hashtags: string[];
  expected_score_after_optimization: number;
  final_recommendation: string;
  execution_tip: string;
  execution_steps?: string[];
  risk_note: string;
  confidence_level?: "low" | "medium" | "high";
  tone_compliance_status?: "matched" | "partial" | "mismatch";
  validation_status?: "passed" | "soft_failed";
  validation_issues?: string[];
  retry_triggered?: boolean;
  comparison?: {
    best_variation_index?: number;
    comparison_matrix?: string;
    strategic_winner?: string;
    risk_assessment?: string;
  };
  optimization?: {
    optimized_caption?: string;
    optimized_hashtags?: string[];
    expected_score_after_optimization?: number;
    optimization_changes?: string[];
  };
  final_decision?: {
    final_recommendation?: string;
    execution_tip?: string;
    risk_note?: string;
    content_series_potential?: string;
  };
};

export type ResultState = DecisionResult | PreviousStrategyResult | LegacyContentResult;

export type FormState = {
  topic: string;
  audience: string;
  platform: Platform;
  tone: Tone[];
  language: Language;
  keywords: string;
};

export type HistoryItem = FormState & {
  result: ResultState;
  createdAt: string;
};

export type FeedbackValue = "up" | "down";

export type FeedbackRequest = {
  feedback: FeedbackValue;
  topic: string;
  platform: Platform;
  language: Language;
  bestVariationType?: VariationType;
  requestId: string;
  createdAt: string;
};
