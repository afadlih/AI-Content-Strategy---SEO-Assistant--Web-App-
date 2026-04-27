"use client";

import { useState } from "react";
import { FormState, ResultState } from "@/lib/content-types";
import { parseUnknownPayload } from "@/lib/result-utils";

type ErrorEnvelope = {
  error?: string;
  requestId?: string;
};

function extractErrorMessage(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const data = payload as ErrorEnvelope;
  if (typeof data.error !== "string" || data.error.trim().length === 0) {
    return null;
  }

  if (typeof data.requestId === "string" && data.requestId.trim().length > 0) {
    return `${data.error} (Error ID: ${data.requestId})`;
  }

  return data.error;
}

export function useContentGenerator() {
  const [result, setResult] = useState<ResultState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(form: FormState): Promise<ResultState | null> {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      const text = await response.text();
      let payload: unknown = null;
      try {
        payload = JSON.parse(text) as unknown;
      } catch {
        payload = text;
      }

      if (!response.ok) {
        setResult(null);
        setError(
          extractErrorMessage(payload) ?? "Failed to generate content"
        );
        return null;
      }

      const parsed = parseUnknownPayload(payload);
      if (!parsed) {
        setResult(null);
        setError("Failed to generate content");
        return null;
      }

      setResult(parsed);
      return parsed;
    } catch {
      setResult(null);
      setError("Failed to generate content. Please try again.");
      return null;
    } finally {
      setLoading(false);
    }
  }

  return {
    result,
    setResult,
    loading,
    error,
    setError,
    submit
  };
}
