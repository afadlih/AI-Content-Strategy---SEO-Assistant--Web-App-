"use client";

import { useEffect, useRef, useState } from "react";

export type CopyFeedbackState = "caption" | "hashtags" | "optimized" | "summary" | null;

export function useCopyFeedback() {
  const [copyFeedback, setCopyFeedback] = useState<CopyFeedbackState>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function copy(type: Exclude<CopyFeedbackState, null>, text: string) {
    await navigator.clipboard.writeText(text);
    setCopyFeedback(type);

    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = window.setTimeout(() => {
      setCopyFeedback(null);
    }, 1500);
  }

  return { copyFeedback, copy };
}

