"use client";

import { FormEvent, useState } from "react";
import { HistoryPanel } from "@/components/planner/HistoryPanel";
import { InputPanel } from "@/components/planner/InputPanel";
import { ResultPanel } from "@/components/planner/ResultPanel";
import { useContentGenerator } from "@/hooks/useContentGenerator";
import { useHistory } from "@/hooks/useHistory";
import { PLATFORM_META } from "@/lib/content-config";
import { FormState, HistoryItem } from "@/lib/content-types";

const INITIAL_FORM: FormState = {
  topic: "",
  audience: "",
  platform: "instagram",
  tone: ["engaging"],
  language: "id",
  keywords: ""
};

export default function HomePage() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const { history, save } = useHistory();
  const { result, setResult, loading, error, setError, submit } = useContentGenerator();

  const platformMeta = PLATFORM_META[form.platform];
  const languageLabel = form.language === "id" ? "Bahasa Indonesia" : "English";

  function handleChange<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const generated = await submit(form);
    if (!generated) {
      return;
    }

    save({
      ...form,
      result: generated,
      createdAt: new Date().toISOString()
    });
  }

  function handleHistorySelect(item: HistoryItem) {
    setForm({
      topic: item.topic,
      audience: item.audience,
      platform: item.platform,
      tone: item.tone,
      language: item.language,
      keywords: item.keywords
    });
    setResult(item.result);
    setError(null);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-transparent px-3 py-8 sm:px-4 lg:px-5">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-8 h-72 w-72 rounded-full bg-rose-300/30 blur-3xl" />
        <div className="absolute -right-16 top-20 h-80 w-80 rounded-full bg-orange-300/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-amber-300/25 blur-3xl" />
      </div>

      <div className="relative mx-auto flex max-w-6xl flex-col gap-5">
        <header className="rounded-2xl border border-white/70 bg-gradient-to-r from-amber-50/90 via-rose-50/80 to-orange-50/90 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.12)] backdrop-blur">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            AI Content Strategy Assistant
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900 sm:text-3xl">
            Dynamic Full-Strategy Planner
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Build, compare, and decide the best strategy for {platformMeta.label} in{" "}
            {languageLabel}. Detail stays available with expand mode.
          </p>
        </header>

        <section className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
          <InputPanel
            form={form}
            loading={loading}
            onSubmit={handleSubmit}
            onChange={handleChange}
          />
          <ResultPanel loading={loading} error={error} result={result} form={form} />
        </section>

        <HistoryPanel history={history} onSelect={handleHistorySelect} />
      </div>
    </main>
  );
}
