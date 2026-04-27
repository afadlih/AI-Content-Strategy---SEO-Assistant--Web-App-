"use client";

import { FormEventHandler } from "react";
import { PLATFORM_META, TONE_OPTIONS } from "@/lib/content-config";
import { FormState, Language, Platform, Tone } from "@/lib/content-types";

type InputPanelProps = {
  form: FormState;
  loading: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onChange: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
};

export function InputPanel({ form, loading, onSubmit, onChange }: InputPanelProps) {
  const platformMeta = PLATFORM_META[form.platform];

  function toggleTone(value: Tone) {
    const exists = form.tone.includes(value);
    if (exists) {
      const nextTone = form.tone.length === 1 ? form.tone : form.tone.filter((item) => item !== value);
      onChange("tone", nextTone);
      return;
    }

    onChange("tone", [...form.tone, value]);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-white/70 bg-white/85 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.12)] backdrop-blur"
    >
      <h2 className="text-lg font-semibold text-slate-900">Strategy Input</h2>
      <p className="mt-1 text-sm text-slate-600">{platformMeta.helper}</p>

      <div className="mt-4 space-y-4">
        <div>
          <label htmlFor="topic" className="text-sm font-medium text-slate-700">
            Topic
          </label>
          <input
            id="topic"
            required
            value={form.topic}
            onChange={(event) => onChange("topic", event.target.value)}
            placeholder={platformMeta.topicPlaceholder}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2.5 text-sm text-slate-900 outline-none ring-rose-200 transition focus:border-rose-300 focus:ring-2"
          />
        </div>

        <div>
          <label htmlFor="audience" className="text-sm font-medium text-slate-700">
            Audience
          </label>
          <input
            id="audience"
            required
            value={form.audience}
            onChange={(event) => onChange("audience", event.target.value)}
            placeholder={platformMeta.audiencePlaceholder}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2.5 text-sm text-slate-900 outline-none ring-rose-200 transition focus:border-rose-300 focus:ring-2"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="platform" className="text-sm font-medium text-slate-700">
              Platform
            </label>
            <select
              id="platform"
              value={form.platform}
              onChange={(event) => onChange("platform", event.target.value as Platform)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2.5 text-sm text-slate-900 outline-none ring-rose-200 transition focus:border-rose-300 focus:ring-2"
            >
              <option value="instagram">instagram</option>
              <option value="tiktok">tiktok</option>
              <option value="twitter">twitter / x</option>
              <option value="linkedin">linkedin</option>
            </select>
          </div>
          <div>
            <label htmlFor="language" className="text-sm font-medium text-slate-700">
              Language
            </label>
            <select
              id="language"
              value={form.language}
              onChange={(event) => onChange("language", event.target.value as Language)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2.5 text-sm text-slate-900 outline-none ring-rose-200 transition focus:border-rose-300 focus:ring-2"
            >
              <option value="id">Bahasa Indonesia</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-slate-700">Tone</p>
          <p className="mt-1 text-xs text-slate-500">
            Tone berlaku ke semua variasi. Variasi beda strategi, bukan beda tone utama.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {TONE_OPTIONS.map((item) => {
              const active = form.tone.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleTone(item)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white/90 text-slate-700 hover:bg-rose-50"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="keywords" className="text-sm font-medium text-slate-700">
            Keywords (optional)
          </label>
          <textarea
            id="keywords"
            rows={3}
            value={form.keywords}
            onChange={(event) => onChange("keywords", event.target.value)}
            placeholder="e.g. skincare routine, acne care, affordable serum"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-2.5 text-sm text-slate-900 outline-none ring-rose-200 transition focus:border-rose-300 focus:ring-2"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-300/30 transition hover:from-rose-600 hover:to-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Generating..." : "Generate Strategy"}
        </button>
      </div>
    </form>
  );
}
