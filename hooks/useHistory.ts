"use client";

import { useEffect, useState } from "react";
import { HISTORY_KEY, MAX_HISTORY_ITEMS, TONE_OPTIONS } from "@/lib/content-config";
import { HistoryItem, Tone } from "@/lib/content-types";
import { isResultState } from "@/lib/result-utils";

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(HISTORY_KEY);
      if (!stored) {
        return;
      }

      const parsed = JSON.parse(stored) as unknown;
      if (!Array.isArray(parsed)) {
        return;
      }

      const safeHistory = parsed.filter(
        (item): item is HistoryItem =>
          !!item &&
          typeof item === "object" &&
          typeof item.topic === "string" &&
          typeof item.audience === "string" &&
          typeof item.keywords === "string" &&
          typeof item.createdAt === "string" &&
          (item.platform === "instagram" ||
            item.platform === "tiktok" ||
            item.platform === "twitter" ||
            item.platform === "linkedin") &&
          (item.language === "id" || item.language === "en") &&
          Array.isArray(item.tone) &&
          item.tone.every((entry: unknown) => TONE_OPTIONS.includes(entry as Tone)) &&
          isResultState(item.result)
      );

      setHistory(safeHistory.slice(0, MAX_HISTORY_ITEMS));
    } catch {
      window.localStorage.removeItem(HISTORY_KEY);
    }
  }, []);

  function persist(nextHistory: HistoryItem[]) {
    setHistory(nextHistory);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
  }

  function save(item: HistoryItem) {
    persist([item, ...history].slice(0, MAX_HISTORY_ITEMS));
  }

  return { history, save };
}

