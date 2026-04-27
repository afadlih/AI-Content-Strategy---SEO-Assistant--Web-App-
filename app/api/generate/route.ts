import { NextResponse } from "next/server";
import { GeminiRequestError, generateContent } from "@/lib/gemini";
import { buildPrompt } from "@/lib/prompt";
import { createRequestId, logEvent } from "@/lib/logger";

type GenerateRequestBody = {
  topic?: unknown;
  audience?: unknown;
  platform?: unknown;
  tone?: unknown;
  keywords?: unknown;
  language?: unknown;
};

type Tone =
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

type ContentPlanItem = {
  day: string;
  idea: string;
};

type LegacyGenerateResponseBody = {
  caption: string;
  hashtags: string[];
  content_plan: ContentPlanItem[];
  seo_keywords?: string[];
};

type DecisionVariation = {
  type: "emotional" | "educational" | "viral";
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
  tone_compliance_reason?: string;
  content_plan?: ContentPlanItem[];
};

type DecisionEngineResponseBody = {
  variations: DecisionVariation[];
  best_variation_index: number;
  decision_basis: string;
  trade_off_analysis: string[];
  optimized_caption: string;
  optimized_hashtags: string[];
  expected_score_after_optimization: number;
  final_recommendation: string;
  execution_steps: string[];
  execution_tip: string;
  risk_note: string;
  confidence_level?: "low" | "medium" | "high";
  comparison_summary: string;
  tone_compliance_status?: "matched" | "partial" | "mismatch";
  validation_status?: "passed" | "soft_failed";
  validation_issues?: string[];
  retry_triggered?: boolean;
};

type PreviousVariationResult = {
  type: "emotional" | "educational" | "viral";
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

type PreviousStrategyAnalysisResponseBody = {
  variations: PreviousVariationResult[];
  best_variation_index: number;
  comparison_analysis: string;
  overall_strategy_advice: string;
  content_risk: string;
  growth_suggestion: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object";
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isPlatform(
  value: unknown
): value is "instagram" | "tiktok" | "twitter" | "linkedin" {
  return (
    value === "instagram" ||
    value === "tiktok" ||
    value === "twitter" ||
    value === "linkedin"
  );
}

function isLanguage(value: unknown): value is "id" | "en" {
  return value === "id" || value === "en";
}

function normalizeTone(value: unknown): Tone[] {
  const fallback: Tone[] = ["engaging"];
  const isTone = (item: unknown): item is Tone =>
    item === "casual" ||
    item === "viral" ||
    item === "formal" ||
    item === "inspirational" ||
    item === "humorous" ||
    item === "educational" ||
    item === "engaging" ||
    item === "controversial" ||
    item === "storytelling" ||
    item === "urgent";

  if (Array.isArray(value)) {
    const tones = value.filter(isTone);
    return tones.length > 0 ? tones : fallback;
  }

  if (typeof value === "string") {
    const tones = value
      .split(",")
      .map((item) => item.trim())
      .filter(isTone);
    return tones.length > 0 ? tones : fallback;
  }

  return fallback;
}

function parseJsonFromModelText(text: string): unknown {
  const clean = text.trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  try {
    return JSON.parse(clean);
  } catch {
    const firstBrace = clean.indexOf("{");
    const lastBrace = clean.lastIndexOf("}");
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(clean.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("Failed to parse AI response");
  }
}

function toFiniteNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function firstNonEmptyString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return "";
}

function normalizeWeaknesses(value: unknown): string | string[] | null {
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim();
  }
  if (Array.isArray(value)) {
    const items = value.filter((item): item is string => typeof item === "string");
    if (items.length > 0) {
      return items;
    }
  }
  return null;
}

function normalizeContentPlan(value: unknown): ContentPlanItem[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const plan = value
    .filter(
      (item): item is ContentPlanItem =>
        isRecord(item) && typeof item.day === "string" && typeof item.idea === "string"
    )
    .slice(0, 7);
  return plan.length > 0 ? plan : undefined;
}

function normalizeDecisionVariation(value: unknown): DecisionVariation | null {
  if (!isRecord(value)) {
    return null;
  }

  const type = value.type;
  if (type !== "emotional" && type !== "educational" && type !== "viral") {
    return null;
  }

  if (typeof value.caption !== "string" || !isStringArray(value.hashtags)) {
    return null;
  }

  if (typeof value.reasoning !== "string" || !isStringArray(value.improvement_suggestions)) {
    return null;
  }

  const weaknesses = normalizeWeaknesses(value.weaknesses);
  if (!weaknesses) {
    return null;
  }

  const rawCta =
    typeof value.cta_strength === "number"
      ? value.cta_strength
      : typeof value.CTA_strength === "number"
        ? value.CTA_strength
        : null;
  if (rawCta === null) {
    return null;
  }

  return {
    type,
    caption: value.caption,
    hashtags: value.hashtags,
    engagement_score: toFiniteNumber(value.engagement_score),
    hook_strength: toFiniteNumber(value.hook_strength),
    CTA_strength: toFiniteNumber(rawCta),
    reasoning: value.reasoning,
    weaknesses,
    style_identity: typeof value.style_identity === "string" ? value.style_identity : undefined,
    improvement_suggestions: value.improvement_suggestions,
    tone_compliance_reason:
      typeof value.tone_compliance_reason === "string" ? value.tone_compliance_reason : undefined,
    content_plan: normalizeContentPlan(value.content_plan)
  };
}

function hasViralTone(tone: Tone[]): boolean {
  return tone.includes("viral");
}

function getViralSignalScore(text: string): number {
  const lowered = text.toLowerCase();
  const signals = [
    "fyp",
    "trend",
    "trending",
    "viral",
    "challenge",
    "fomo",
    "part 2",
    "blow up",
    "before it's too late",
    "jangan sampai ketinggalan"
  ];
  return signals.reduce((count, signal) => (lowered.includes(signal) ? count + 1 : count), 0);
}

function evaluateToneCompliance(
  variations: DecisionVariation[],
  tone: Tone[]
): {
  status: "matched" | "partial" | "mismatch";
  shouldRetry: boolean;
} {
  if (hasViralTone(tone)) {
    return { status: "matched", shouldRetry: false };
  }

  const nonViral = variations.filter((variation) => variation.type !== "viral");
  const drift = nonViral.map((variation) => {
    const text = [
      variation.caption,
      variation.reasoning,
      variation.hashtags.join(" "),
      variation.tone_compliance_reason ?? ""
    ].join(" ");
    return getViralSignalScore(text);
  });

  const mismatch = drift.some((score) => score >= 3);
  const partial = drift.some((score) => score >= 2);
  if (mismatch) {
    return { status: "mismatch", shouldRetry: true };
  }
  if (partial) {
    return { status: "partial", shouldRetry: false };
  }
  return { status: "matched", shouldRetry: false };
}

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2);
}

function jaccard(a: string, b: string): number {
  const setA = new Set(tokenize(a));
  const setB = new Set(tokenize(b));
  if (setA.size === 0 || setB.size === 0) {
    return 0;
  }
  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) {
      intersection += 1;
    }
  }
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

function evaluateDistinctness(variations: DecisionVariation[]): {
  status: "valid" | "invalid";
  reason?: string;
} {
  if (variations.length !== 3) {
    return { status: "invalid", reason: "variations_count" };
  }

  const typeSignature = variations.map((item) => item.type).join("|");
  if (typeSignature !== "emotional|educational|viral") {
    return { status: "invalid", reason: "type_order" };
  }

  const pairIndexes: Array<[number, number]> = [
    [0, 1],
    [0, 2],
    [1, 2]
  ];
  for (const [left, right] of pairIndexes) {
    const captionSimilarity = jaccard(variations[left].caption, variations[right].caption);
    const identityLeft = variations[left].style_identity ?? "";
    const identityRight = variations[right].style_identity ?? "";
    const identitySimilarity = jaccard(identityLeft, identityRight);

    if (captionSimilarity >= 0.82 || identitySimilarity >= 0.84) {
      return { status: "invalid", reason: "high_similarity" };
    }
  }

  return { status: "valid" };
}

function getWeaknessText(value: string | string[]): string {
  if (typeof value === "string") {
    return value;
  }
  return value.join(" ");
}

function evaluateScoreConstraints(variations: DecisionVariation[]): {
  status: "valid" | "invalid";
  reason?: string;
} {
  const emotional = variations.find((item) => item.type === "emotional");
  const educational = variations.find((item) => item.type === "educational");
  const viral = variations.find((item) => item.type === "viral");
  if (!emotional || !educational || !viral) {
    return { status: "invalid", reason: "missing_type" };
  }

  const maxEngagement = Math.max(
    emotional.engagement_score,
    educational.engagement_score,
    viral.engagement_score
  );

  if (emotional.engagement_score >= maxEngagement) {
    return { status: "invalid", reason: "emotional_highest_engagement" };
  }
  if (educational.engagement_score >= maxEngagement) {
    return { status: "invalid", reason: "educational_highest_engagement" };
  }

  const educationalClaritySignals = [
    "clear",
    "step",
    "framework",
    "practical",
    "learn",
    "guide",
    "jelas",
    "langkah",
    "panduan",
    "edukasi",
    "praktis",
    "cara"
  ];
  const educationalText = `${educational.caption} ${educational.reasoning}`.toLowerCase();
  const clarityMatch = educationalClaritySignals.some((signal) =>
    educationalText.includes(signal)
  );
  if (!clarityMatch) {
    return { status: "invalid", reason: "educational_low_clarity_signal" };
  }

  if (viral.engagement_score >= maxEngagement) {
    const weaknessText = `${getWeaknessText(viral.weaknesses)} ${viral.reasoning}`.toLowerCase();
    const depthSignals = [
      "shallow",
      "short-lived",
      "surface",
      "depth",
      "retention risk",
      "dangkal",
      "jangka pendek",
      "kurang mendalam",
      "retensi"
    ];
    const hasDepthRisk = depthSignals.some((signal) => weaknessText.includes(signal));
    if (!hasDepthRisk) {
      return { status: "invalid", reason: "viral_missing_depth_tradeoff" };
    }
  }

  return { status: "valid" };
}

function routeError(error: string, requestId: string): { error: string; requestId: string } {
  return { error, requestId };
}

function collectValidationIssues(input: {
  distinctness: { status: "valid" | "invalid"; reason?: string };
  scoreConstraints: { status: "valid" | "invalid"; reason?: string };
  toneStatus: { status: "matched" | "partial" | "mismatch" };
}): string[] {
  const issues: string[] = [];
  if (input.distinctness.status === "invalid" && input.distinctness.reason) {
    issues.push(input.distinctness.reason);
  }
  if (input.scoreConstraints.status === "invalid" && input.scoreConstraints.reason) {
    issues.push(input.scoreConstraints.reason);
  }
  if (input.toneStatus.status !== "matched") {
    issues.push(`tone_${input.toneStatus.status}`);
  }
  return issues;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientGeminiError(error: unknown): error is GeminiRequestError {
  return error instanceof GeminiRequestError && (error.status === 429 || error.status === 503);
}

async function runModelWithTransientRetry(
  prompt: string,
  requestId: string,
  temperature: number
): Promise<string> {
  let attempt = 1;
  while (attempt <= 2) {
    try {
      return await generateContent(prompt, { temperature, topP: 0.9 });
    } catch (error) {
      if (isTransientGeminiError(error) && attempt === 1) {
        logEvent({
          event: "generate.model.retry.transient",
          level: "warn",
          requestId,
          route: "/api/generate",
          metadata: {
            attempt,
            nextAttempt: 2,
            providerStatus: error.providerStatus ?? error.status
          }
        });
        await sleep(900);
        attempt += 1;
        continue;
      }
      throw error;
    }
  }
  throw new Error("Model call failed");
}

function buildReinforcementPrompt(basePrompt: string, tone: Tone[]): string {
  return `${basePrompt}

REINFORCEMENT (MANDATORY):
- Selected tone must remain consistent for all strategies: ${tone.join(", ")}.
- Penalize similarity between strategies.
- Ensure emotional/educational/viral are clearly different in style and structure.
- Enforce score constraints exactly as requested.
- Return valid JSON only.`;
}

function normalizeDecisionEngineResponse(value: unknown): DecisionEngineResponseBody | null {
  if (!isRecord(value) || !Array.isArray(value.variations)) {
    return null;
  }

  const variations = value.variations
    .map(normalizeDecisionVariation)
    .filter((item): item is DecisionVariation => item !== null);
  if (variations.length !== 3) {
    return null;
  }

  const bestVariationIndex = toFiniteNumber(value.best_variation_index, 0);
  const decisionBasis = firstNonEmptyString(value.decision_basis, value.comparison_summary);
  const tradeOffAnalysis = Array.isArray(value.trade_off_analysis)
    ? value.trade_off_analysis.filter((item): item is string => typeof item === "string")
    : [];
  const executionSteps = Array.isArray(value.execution_steps)
    ? value.execution_steps.filter((item): item is string => typeof item === "string")
    : [];
  const confidenceLevel =
    value.confidence_level === "low" ||
    value.confidence_level === "medium" ||
    value.confidence_level === "high"
      ? value.confidence_level
      : undefined;

  if (!decisionBasis) {
    return null;
  }

  const best = variations[bestVariationIndex] ?? variations[0];
  return {
    variations,
    best_variation_index: bestVariationIndex >= 0 && bestVariationIndex <= 2 ? bestVariationIndex : 0,
    decision_basis: decisionBasis,
    trade_off_analysis: tradeOffAnalysis,
    optimized_caption: firstNonEmptyString(value.optimized_caption, best.caption),
    optimized_hashtags: Array.isArray(value.optimized_hashtags)
      ? value.optimized_hashtags.filter((item): item is string => typeof item === "string")
      : best.hashtags,
    expected_score_after_optimization: toFiniteNumber(value.expected_score_after_optimization),
    final_recommendation: firstNonEmptyString(value.final_recommendation, best.reasoning),
    execution_steps: executionSteps,
    execution_tip: firstNonEmptyString(value.execution_tip, executionSteps[0]),
    risk_note: firstNonEmptyString(value.risk_note, getWeaknessText(best.weaknesses)),
    confidence_level: confidenceLevel,
    comparison_summary: firstNonEmptyString(value.comparison_summary, decisionBasis)
  };
}

function isLegacyGenerateResponseBody(value: unknown): value is LegacyGenerateResponseBody {
  if (!isRecord(value)) {
    return false;
  }
  if (
    typeof value.caption !== "string" ||
    !isStringArray(value.hashtags) ||
    !Array.isArray(value.content_plan)
  ) {
    return false;
  }
  return value.content_plan.every(
    (item) => isRecord(item) && typeof item.day === "string" && typeof item.idea === "string"
  );
}

function isPreviousVariationResult(value: unknown): value is PreviousVariationResult {
  if (!isRecord(value)) {
    return false;
  }
  return (
    (value.type === "emotional" || value.type === "educational" || value.type === "viral") &&
    typeof value.caption === "string" &&
    isStringArray(value.hashtags) &&
    Array.isArray(value.content_plan) &&
    value.content_plan.every(
      (item) => isRecord(item) && typeof item.day === "string" && typeof item.idea === "string"
    ) &&
    typeof value.engagement_score === "number" &&
    typeof value.hook_strength === "number" &&
    typeof value.cta_strength === "number" &&
    typeof value.reasoning === "string" &&
    typeof value.target_emotion === "string" &&
    typeof value.hook_type === "string" &&
    isStringArray(value.improvement_suggestions) &&
    isRecord(value.optimized_version) &&
    typeof value.optimized_version.improved_caption === "string" &&
    isStringArray(value.optimized_version.improved_hashtags)
  );
}

function isPreviousStrategyAnalysisResponseBody(
  value: unknown
): value is PreviousStrategyAnalysisResponseBody {
  if (!isRecord(value)) {
    return false;
  }
  return (
    Array.isArray(value.variations) &&
    value.variations.length === 3 &&
    value.variations.every(isPreviousVariationResult) &&
    typeof value.best_variation_index === "number" &&
    value.best_variation_index >= 0 &&
    value.best_variation_index <= 2 &&
    typeof value.comparison_analysis === "string" &&
    typeof value.overall_strategy_advice === "string" &&
    typeof value.content_risk === "string" &&
    typeof value.growth_suggestion === "string"
  );
}

export async function POST(request: Request) {
  const requestId = request.headers.get("x-request-id") || createRequestId();
  const startedAt = Date.now();

  logEvent({ event: "generate.request.received", requestId, route: "/api/generate" });

  try {
    const body = (await request.json()) as GenerateRequestBody;
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    const audience = typeof body.audience === "string" ? body.audience.trim() : "";
    const platform = body.platform;
    const tone = normalizeTone(body.tone);
    const language = isLanguage(body.language) ? body.language : "id";
    const keywords = typeof body.keywords === "string" ? body.keywords.trim() : undefined;

    if (!topic || !audience || !isPlatform(platform)) {
      logEvent({
        event: "generate.response.error",
        level: "warn",
        requestId,
        route: "/api/generate",
        status: 400,
        latencyMs: Date.now() - startedAt,
        metadata: { failureCategory: "validation", routeStatus: 400 }
      });
      return NextResponse.json(
        routeError("Invalid request body. topic, audience, and platform are required.", requestId),
        { status: 400 }
      );
    }

    const prompt = buildPrompt({ topic, audience, platform, tone, keywords, language });
    const rawText = await runModelWithTransientRetry(prompt, requestId, 0.7);

    let parsed: unknown;
    try {
      parsed = parseJsonFromModelText(rawText);
    } catch {
      logEvent({
        event: "generate.response.error",
        level: "error",
        requestId,
        route: "/api/generate",
        status: 500,
        latencyMs: Date.now() - startedAt,
        metadata: { failureCategory: "parse", routeStatus: 500 }
      });
      return NextResponse.json(routeError("Failed to parse AI response", requestId), {
        status: 500
      });
    }

    let normalizedDecision = normalizeDecisionEngineResponse(parsed);
    let retryTriggered = false;

    if (normalizedDecision) {
      let toneStatus = evaluateToneCompliance(normalizedDecision.variations, tone);
      let distinctness = evaluateDistinctness(normalizedDecision.variations);
      let scoreConstraints = evaluateScoreConstraints(normalizedDecision.variations);

      if (
        toneStatus.shouldRetry ||
        distinctness.status === "invalid" ||
        scoreConstraints.status === "invalid"
      ) {
        retryTriggered = true;
        try {
          const reinforcedPrompt = buildReinforcementPrompt(prompt, tone);
          const retryText = await runModelWithTransientRetry(reinforcedPrompt, requestId, 0.9);
          const retryParsed = parseJsonFromModelText(retryText);
          const retryNormalized = normalizeDecisionEngineResponse(retryParsed);
          if (retryNormalized) {
            normalizedDecision = retryNormalized;
            toneStatus = evaluateToneCompliance(normalizedDecision.variations, tone);
            distinctness = evaluateDistinctness(normalizedDecision.variations);
            scoreConstraints = evaluateScoreConstraints(normalizedDecision.variations);
          }
        } catch (retryError) {
          logEvent({
            event: "generate.model.retry.quality.failed",
            level: "warn",
            requestId,
            route: "/api/generate",
            metadata: {
              retryTriggered: true,
              message: retryError instanceof Error ? retryError.message : "unknown"
            }
          });
        }
      }

      normalizedDecision.tone_compliance_status = toneStatus.status;
      const validationIssues = collectValidationIssues({
        distinctness,
        scoreConstraints,
        toneStatus
      });
      const softFailed = validationIssues.length > 0;
      normalizedDecision.validation_status = softFailed ? "soft_failed" : "passed";
      normalizedDecision.validation_issues = softFailed ? validationIssues : [];
      normalizedDecision.retry_triggered = retryTriggered;

      if (softFailed) {
        logEvent({
          event: "generate.response.soft_fail",
          level: "warn",
          requestId,
          route: "/api/generate",
          status: 200,
          latencyMs: Date.now() - startedAt,
          metadata: {
            failureCategory: "decision_validation_soft_fail",
            distinctnessStatus: distinctness.status,
            scoreConstraintStatus: scoreConstraints.status,
            distinctnessReason: distinctness.reason ?? null,
            scoreConstraintReason: scoreConstraints.reason ?? null,
            toneComplianceStatus: toneStatus.status,
            validationIssues,
            retryTriggered,
            routeStatus: 200
          }
        });
      }

      logEvent({
        event: "generate.response.success",
        requestId,
        route: "/api/generate",
        status: 200,
        latencyMs: Date.now() - startedAt,
        metadata: {
          finalMode: "decision",
          toneRequested: tone.join(","),
          toneComplianceStatus: normalizedDecision.tone_compliance_status,
          distinctnessStatus: distinctness.status,
          scoreConstraintStatus: scoreConstraints.status,
          validationStatus: normalizedDecision.validation_status,
          retryTriggered,
          routeStatus: 200
        }
      });
      return NextResponse.json({ data: normalizedDecision });
    }

    if (isPreviousStrategyAnalysisResponseBody(parsed)) {
      logEvent({
        event: "generate.response.success",
        requestId,
        route: "/api/generate",
        status: 200,
        latencyMs: Date.now() - startedAt,
        metadata: { finalMode: "previous", routeStatus: 200 }
      });
      return NextResponse.json({ data: parsed });
    }

    if (isLegacyGenerateResponseBody(parsed)) {
      logEvent({
        event: "generate.response.success",
        requestId,
        route: "/api/generate",
        status: 200,
        latencyMs: Date.now() - startedAt,
        metadata: { finalMode: "legacy", routeStatus: 200 }
      });
      return NextResponse.json({ data: parsed });
    }

    logEvent({
      event: "generate.response.error",
      level: "error",
      requestId,
      route: "/api/generate",
      status: 500,
      latencyMs: Date.now() - startedAt,
      metadata: { failureCategory: "normalization", routeStatus: 500 }
    });
    return NextResponse.json(routeError("AI response missing required fields", requestId), {
      status: 500
    });
  } catch (error) {
    if (error instanceof GeminiRequestError) {
      logEvent({
        event: "generate.response.error",
        level: "error",
        requestId,
        route: "/api/generate",
        status: error.status,
        latencyMs: Date.now() - startedAt,
        error: error.message,
        metadata: {
          providerStatus: error.providerStatus ?? error.status,
          failureCategory: error.failureCategory ?? "provider_generic",
          routeStatus: error.status
        }
      });
      return NextResponse.json(routeError(error.message, requestId), { status: error.status });
    }

    const message = error instanceof Error ? error.message : "Unexpected server error";
    logEvent({
      event: "generate.response.error",
      level: "error",
      requestId,
      route: "/api/generate",
      status: 500,
      latencyMs: Date.now() - startedAt,
      error: message,
      metadata: { failureCategory: "unexpected", routeStatus: 500 }
    });
    return NextResponse.json(routeError(message, requestId), { status: 500 });
  }
}
