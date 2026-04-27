import { NextResponse } from "next/server";
import { createRequestId, logEvent } from "@/lib/logger";

type FeedbackRequestBody = {
  feedback?: unknown;
  topic?: unknown;
  platform?: unknown;
  language?: unknown;
  bestVariationType?: unknown;
  requestId?: unknown;
  createdAt?: unknown;
};

function isPlatform(value: unknown): value is "instagram" | "tiktok" | "twitter" | "linkedin" {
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

function isVariationType(value: unknown): value is "emotional" | "educational" | "viral" {
  return value === "emotional" || value === "educational" || value === "viral";
}

function isFeedbackValue(value: unknown): value is "up" | "down" {
  return value === "up" || value === "down";
}

export async function POST(request: Request) {
  const startedAt = Date.now();
  const routeRequestId = request.headers.get("x-request-id") || createRequestId();

  try {
    const body = (await request.json()) as FeedbackRequestBody;

    const feedback = body.feedback;
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    const platform = body.platform;
    const language = body.language;
    const bestVariationType = body.bestVariationType;
    const requestId =
      typeof body.requestId === "string" && body.requestId.trim().length > 0
        ? body.requestId
        : routeRequestId;
    const createdAt =
      typeof body.createdAt === "string" ? body.createdAt : new Date().toISOString();

    if (
      !isFeedbackValue(feedback) ||
      !topic ||
      !isPlatform(platform) ||
      !isLanguage(language) ||
      (bestVariationType !== undefined && !isVariationType(bestVariationType))
    ) {
      logEvent({
        event: "feedback.request.invalid",
        level: "warn",
        requestId,
        route: "/api/feedback",
        status: 400,
        latencyMs: Date.now() - startedAt,
        metadata: {
          feedback,
          hasTopic: !!topic,
          platform: typeof platform === "string" ? platform : null,
          language: typeof language === "string" ? language : null
        }
      });

      return NextResponse.json(
        { error: "Invalid feedback payload" },
        { status: 400 }
      );
    }

    logEvent({
      event: "feedback.request.accepted",
      requestId,
      route: "/api/feedback",
      status: 200,
      latencyMs: Date.now() - startedAt,
      metadata: {
        feedback,
        topicLength: topic.length,
        platform,
        language,
        bestVariationType: bestVariationType ?? null,
        createdAt
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error";

    logEvent({
      event: "feedback.request.error",
      level: "error",
      requestId: routeRequestId,
      route: "/api/feedback",
      status: 500,
      latencyMs: Date.now() - startedAt,
      error: message
    });

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

