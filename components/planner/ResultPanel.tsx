"use client";

import { useRef, useState } from "react";
import { useCopyFeedback } from "@/hooks/useCopyFeedback";
import { FormState, FeedbackValue, ResultState } from "@/lib/content-types";
import {
  cleanModelText,
  getBestVariationPlan,
  getCtaStrength,
  getDecisionComparisonSummary,
  getDecisionExecutionSteps,
  getDecisionExecutionTip,
  getDecisionFinalCaption,
  getDecisionFinalHashtags,
  getDecisionFinalRecommendation,
  getDecisionRiskNote,
  getDecisionWeakness,
  getNormalizedContentPlan,
  getVariationLabel,
  isDecisionMode,
  isPreviousMode
} from "@/lib/result-utils";

type ResultPanelProps = {
  loading: boolean;
  error: string | null;
  result: ResultState | null;
  form: FormState;
};

export function ResultPanel({ loading, error, result, form }: ResultPanelProps) {
  const { copyFeedback, copy } = useCopyFeedback();
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const feedbackLockRef = useRef(false);

  async function handleCopy(type: "caption" | "hashtags" | "optimized" | "summary") {
    if (!result) {
      return;
    }

    let text = "";

    if (isDecisionMode(result)) {
      const best = result.variations[result.best_variation_index] || result.variations[0];
      const finalCaption = getDecisionFinalCaption(result);
      const finalHashtags = getDecisionFinalHashtags(result);
      const summary = getDecisionComparisonSummary(result);
      const finalRecommendation = getDecisionFinalRecommendation(result);
      const executionTip = getDecisionExecutionTip(result);
      const riskNote = getDecisionRiskNote(result);

      if (type === "caption") {
        text = finalCaption || best?.caption || "";
      } else if (type === "hashtags") {
        text = finalHashtags.join(" ");
      } else if (type === "optimized") {
        text = [finalCaption, finalHashtags.join(" ")].filter(Boolean).join("\n\n");
      } else {
        text = [
          `Best Strategy: ${best ? getVariationLabel(best.type) : "-"}`,
          summary,
          finalRecommendation,
          executionTip,
          riskNote
        ]
          .filter(Boolean)
          .join("\n\n");
      }
    } else if (isPreviousMode(result)) {
      const best = result.variations[result.best_variation_index] || result.variations[0];
      if (type === "caption") {
        text = best?.caption || "";
      } else if (type === "hashtags") {
        text = (best?.hashtags || []).join(" ");
      } else if (type === "optimized") {
        text = [
          best?.optimized_version.improved_caption || "",
          (best?.optimized_version.improved_hashtags || []).join(" ")
        ]
          .filter(Boolean)
          .join("\n\n");
      } else {
        text = [
          `Best Strategy: ${best ? getVariationLabel(best.type) : "-"}`,
          result.comparison_analysis,
          result.overall_strategy_advice,
          result.content_risk,
          result.growth_suggestion
        ]
          .filter(Boolean)
          .join("\n\n");
      }
    } else {
      if (type === "caption") {
        text = result.caption;
      } else if (type === "hashtags") {
        text = result.hashtags.join(" ");
      } else {
        text = [result.caption, result.hashtags.join(" ")].filter(Boolean).join("\n\n");
      }
    }

    await copy(type, text);
  }

  async function sendFeedback(value: FeedbackValue) {
    if (!result || !isDecisionMode(result) || feedbackLockRef.current || feedbackLoading) {
      return;
    }

    const best = result.variations[result.best_variation_index] || result.variations[0];
    const requestId = crypto.randomUUID();

    feedbackLockRef.current = true;
    setFeedbackLoading(true);
    setFeedbackMessage(null);

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feedback: value,
          topic: form.topic,
          platform: form.platform,
          language: form.language,
          bestVariationType: best?.type,
          requestId,
          createdAt: new Date().toISOString()
        })
      });

      if (!response.ok) {
        setFeedbackMessage("Failed to send feedback");
        return;
      }

      setFeedbackMessage("Thanks for your feedback");
    } catch {
      setFeedbackMessage("Failed to send feedback");
    } finally {
      setFeedbackLoading(false);
      feedbackLockRef.current = false;
    }
  }

  if (loading) {
    return (
      <section className="rounded-2xl border border-white/70 bg-white/85 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.12)] backdrop-blur">
        <div className="animate-pulse space-y-3">
          <div className="h-6 w-44 rounded bg-slate-200" />
          <div className="h-24 rounded-xl bg-slate-200" />
          <div className="h-28 rounded-xl bg-slate-200" />
          <div className="h-28 rounded-xl bg-slate-200" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-2xl border border-white/70 bg-white/85 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.12)] backdrop-blur">
        <div className="rounded-xl border border-red-200 bg-gradient-to-r from-red-50 to-rose-50 p-4">
          <h2 className="text-lg font-semibold text-red-700">Error</h2>
          <p className="mt-2 text-sm text-red-600">{error}</p>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="rounded-2xl border border-white/70 bg-white/85 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.12)] backdrop-blur">
        <div className="rounded-xl border border-dashed border-rose-300 bg-gradient-to-r from-rose-50 to-orange-50 p-8 text-center">
          <h2 className="text-xl font-semibold text-slate-900">
            Decision output will appear here
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Submit your brief to get best strategy decision, comparison scores, and
            final execution-ready output.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-white/70 bg-white/85 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.12)] backdrop-blur">
      {isDecisionMode(result) ? (
        <div className="space-y-4">
          {(() => {
            const bestPlan = getBestVariationPlan(result);
            const bestVariation =
              result.variations[result.best_variation_index] || result.variations[0];
            const otherVariations = result.variations.filter(
              (_, index) => index !== result.best_variation_index
            );

            return (
              <section className="rounded-xl border border-orange-100/80 bg-gradient-to-r from-amber-50 to-orange-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  7-Day Future Content Plan
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Primary plan for {getVariationLabel(bestVariation.type)} strategy
                </p>

                {bestPlan.length > 0 ? (
                  <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                    {bestPlan.map((item) => (
                      <div
                        key={`${item.day}-${item.idea}`}
                        className="rounded-lg bg-white/95 px-3 py-2 ring-1 ring-slate-200"
                      >
                        <p className="text-xs font-semibold text-slate-900">{item.day}</p>
                        <p className="mt-1 text-sm leading-6 text-slate-700">{item.idea}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 rounded-lg bg-white/95 px-3 py-2 text-sm text-slate-600 ring-1 ring-slate-200">
                    Plan unavailable for this response.
                  </p>
                )}

                {otherVariations.length > 0 && (
                  <details className="mt-3 rounded-lg bg-white/95 p-3 ring-1 ring-slate-200">
                    <summary className="cursor-pointer text-sm font-semibold text-slate-900">
                      Show other strategy plans
                    </summary>
                    <div className="mt-3 space-y-3">
                      {otherVariations.map((variation, index) => {
                        const plan = getNormalizedContentPlan(variation.content_plan);
                        return (
                          <div
                            key={`${variation.type}-${index}-plan`}
                            className="rounded-lg border border-slate-200 px-3 py-2"
                          >
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                              {getVariationLabel(variation.type)}
                            </p>
                            {plan.length > 0 ? (
                              <div className="mt-2 max-h-40 space-y-2 overflow-y-auto pr-1">
                                {plan.map((item) => (
                                  <div key={`${item.day}-${item.idea}`}>
                                    <p className="text-xs font-semibold text-slate-900">
                                      {item.day}
                                    </p>
                                    <p className="text-sm leading-6 text-slate-700">
                                      {item.idea}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="mt-2 text-sm text-slate-600">
                                Plan unavailable for this strategy.
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </details>
                )}
              </section>
            );
          })()}

          <section className="rounded-xl border border-orange-100/80 bg-gradient-to-r from-rose-50 to-orange-50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Decision Header
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">
                  Best Strategy:{" "}
                  {getVariationLabel(
                    result.variations[result.best_variation_index]?.type || "emotional"
                  )}
                </h2>
                {result.tone_compliance_status && (
                  <span
                    className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                      result.tone_compliance_status === "matched"
                        ? "bg-green-100 text-green-700"
                        : result.tone_compliance_status === "partial"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {result.tone_compliance_status === "matched"
                      ? "Tone matched"
                      : result.tone_compliance_status === "partial"
                        ? "Tone partial"
                        : "Tone needs review"}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy("caption")}
                  className="rounded-lg border border-slate-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-rose-50"
                >
                  {copyFeedback === "caption" ? "Copied!" : "Copy Caption"}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy("hashtags")}
                  className="rounded-lg border border-slate-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-rose-50"
                >
                  {copyFeedback === "hashtags" ? "Copied!" : "Copy Hashtags"}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy("optimized")}
                  className="rounded-lg border border-slate-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-rose-50"
                >
                  {copyFeedback === "optimized" ? "Copied!" : "Copy Optimized"}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy("summary")}
                  className="rounded-lg border border-slate-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-rose-50"
                >
                  {copyFeedback === "summary" ? "Copied!" : "Copy Summary"}
                </button>
              </div>
            </div>

            {result.variations[result.best_variation_index]?.tone_compliance_reason && (
              <p className="mt-3 text-xs text-slate-600">
                Tone note:{" "}
                {result.variations[result.best_variation_index]?.tone_compliance_reason}
              </p>
            )}
            {result.validation_status === "soft_failed" && (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
                <p className="text-xs font-medium text-amber-800">
                  Generated with quality warnings. Review recommended.
                </p>
                {result.validation_issues && result.validation_issues.length > 0 && (
                  <p className="mt-1 text-xs text-amber-700">
                    Issues: {result.validation_issues.slice(0, 3).join(", ")}
                  </p>
                )}
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-600">Was this helpful?</span>
              <button
                type="button"
                disabled={feedbackLoading}
                onClick={() => sendFeedback("up")}
                className="rounded-lg border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700 disabled:opacity-60"
              >
                Helpful
              </button>
              <button
                type="button"
                disabled={feedbackLoading}
                onClick={() => sendFeedback("down")}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 disabled:opacity-60"
              >
                Not helpful
              </button>
              {feedbackMessage && (
                <span className="text-xs text-slate-600">{feedbackMessage}</span>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-orange-100/80 bg-gradient-to-r from-amber-50 to-orange-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
              Comparison Table
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[420px] border-separate border-spacing-y-2 text-left text-sm">
                <thead>
                  <tr className="text-slate-500">
                    <th className="px-3 py-2 font-semibold">Type</th>
                    <th className="px-3 py-2 font-semibold">Score</th>
                    <th className="px-3 py-2 font-semibold">Hook</th>
                    <th className="px-3 py-2 font-semibold">CTA</th>
                  </tr>
                </thead>
                <tbody>
                  {result.variations.map((variation, index) => {
                    const isBest = index === result.best_variation_index;
                    return (
                      <tr
                        key={`${variation.type}-${index}`}
                        className={
                          isBest
                            ? "bg-gradient-to-r from-rose-500 to-orange-500 text-white"
                            : "bg-white/95 text-slate-800"
                        }
                      >
                        <td className="rounded-l-xl px-3 py-3 font-semibold">
                          {getVariationLabel(variation.type)}
                        </td>
                        <td className="px-3 py-3">{variation.engagement_score.toFixed(1)}</td>
                        <td className="px-3 py-3">{variation.hook_strength.toFixed(1)}</td>
                        <td className="rounded-r-xl px-3 py-3">
                          {getCtaStrength(variation).toFixed(1)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              {getDecisionComparisonSummary(result)}
            </p>
            {result.trade_off_analysis && result.trade_off_analysis.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm text-slate-700">
                {result.trade_off_analysis.slice(0, 3).map((item) => (
                  <li key={item}>- {item}</li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-orange-100/80 bg-gradient-to-r from-orange-50 to-amber-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
              Strategy Detail (Compact)
            </p>
            <div className="mt-3 space-y-2">
              {result.variations.map((variation, index) => (
                <details
                  key={`${variation.type}-${index}-detail`}
                  className="rounded-xl bg-white/95 p-3 ring-1 ring-slate-200"
                >
                  <summary className="cursor-pointer text-sm font-semibold text-slate-900">
                    {getVariationLabel(variation.type)} insight
                  </summary>
                  <div className="mt-2 space-y-2 text-sm leading-6 text-slate-700">
                    {variation.style_identity && (
                      <p>
                        <span className="font-medium text-slate-900">Style identity:</span>{" "}
                        {variation.style_identity}
                      </p>
                    )}
                    <p>
                      <span className="font-medium text-slate-900">Weakness:</span>{" "}
                      {getDecisionWeakness(variation)}
                    </p>
                    <p>
                      <span className="font-medium text-slate-900">Reasoning:</span>{" "}
                      {variation.reasoning}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-orange-100/80 bg-gradient-to-r from-amber-50 to-rose-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
              Final Output
            </p>
            <div className="mt-3 space-y-3">
              <div className="rounded-xl bg-white/95 p-3 ring-1 ring-slate-200">
                <p className="text-sm font-semibold text-slate-900">Final Caption</p>
                <div className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-slate-800">
                  {cleanModelText(getDecisionFinalCaption(result))}
                </div>
              </div>

              <div className="rounded-xl bg-white/95 p-3 ring-1 ring-slate-200">
                <p className="text-sm font-semibold text-slate-900">Final Hashtags</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {getDecisionFinalHashtags(result).map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700"
                    >
                      {item.startsWith("#") ? item : `#${item}`}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-white/95 p-3 ring-1 ring-slate-200">
                  <p className="text-sm font-semibold text-slate-900">Execution Tip</p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {getDecisionExecutionTip(result)}
                  </p>
                  {getDecisionExecutionSteps(result).length > 0 && (
                    <ul className="mt-2 space-y-1 text-sm text-slate-700">
                      {getDecisionExecutionSteps(result).slice(0, 3).map((step) => (
                        <li key={step}>- {step}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="rounded-xl bg-white/95 p-3 ring-1 ring-slate-200">
                  <p className="text-sm font-semibold text-slate-900">Expected Score</p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {result.expected_score_after_optimization.toFixed(1)} / 10
                  </p>
                  {result.confidence_level && (
                    <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                      Confidence: {result.confidence_level}
                    </p>
                  )}
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {getDecisionFinalRecommendation(result)}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-white/95 p-3 ring-1 ring-slate-200">
                <p className="text-sm font-semibold text-slate-900">Risk Note</p>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  {getDecisionRiskNote(result)}
                </p>
              </div>
            </div>
          </section>
        </div>
      ) : isPreviousMode(result) ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-orange-100/80 bg-gradient-to-r from-amber-50 to-orange-50 p-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Compatibility Mode (Previous Schema)
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              {result.comparison_analysis}
            </p>
          </div>
          <details className="rounded-xl border border-orange-100/80 bg-gradient-to-r from-amber-50 to-orange-50 p-4">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900">
              Show previous detail
            </summary>
            <div className="mt-3 space-y-2 text-sm text-slate-700">
              <p>{result.overall_strategy_advice}</p>
              <p>{result.content_risk}</p>
              <p>{result.growth_suggestion}</p>
            </div>
          </details>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl border border-orange-100/80 bg-gradient-to-r from-amber-50 to-orange-50 p-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Compatibility Mode (Legacy Schema)
            </h2>
            <div className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-slate-800">
              {cleanModelText(result.caption)}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
