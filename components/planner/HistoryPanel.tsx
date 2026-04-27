"use client";

import { PLATFORM_META } from "@/lib/content-config";
import { HistoryItem } from "@/lib/content-types";
import { formatTimestamp } from "@/lib/result-utils";

type HistoryPanelProps = {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
};

export function HistoryPanel({ history, onSelect }: HistoryPanelProps) {
  return (
    <section className="rounded-2xl border border-white/70 bg-white/85 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.12)] backdrop-blur">
      <h2 className="text-xl font-semibold text-slate-900">History</h2>
      <p className="mt-1 text-sm text-slate-600">
        Save and reload your latest 5 strategic decisions.
      </p>
      <div className="mt-4 grid gap-3">
        {history.length === 0 ? (
          <p className="text-sm text-slate-500">
            No history yet. Generated items will appear here.
          </p>
        ) : (
          history.map((item) => (
            <button
              key={`${item.createdAt}-${item.topic}`}
              type="button"
              onClick={() => onSelect(item)}
              className="rounded-xl border border-slate-200 bg-gradient-to-r from-slate-50 to-rose-50 p-4 text-left transition hover:from-white hover:to-rose-50"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-semibold text-slate-900">{item.topic}</p>
                <span className="text-xs text-slate-500">
                  {formatTimestamp(item.createdAt)}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {item.audience} | {PLATFORM_META[item.platform].label} |{" "}
                {item.language.toUpperCase()}
              </p>
            </button>
          ))
        )}
      </div>
    </section>
  );
}

