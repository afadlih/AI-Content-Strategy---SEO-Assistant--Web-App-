"use client";

import { FormEvent, useState } from "react";

export type FormValues = {
  topic: string;
  audience: string;
  platform: "instagram" | "tiktok";
  tone: string;
};

type FormProps = {
  isLoading: boolean;
  onSubmit: (values: FormValues) => Promise<void>;
};

const initialValues: FormValues = {
  topic: "",
  audience: "",
  platform: "instagram",
  tone: ""
};

export default function Form({ isLoading, onSubmit }: FormProps) {
  const [values, setValues] = useState<FormValues>(initialValues);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(values);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.08)] backdrop-blur sm:p-8"
    >
      <div className="space-y-5">
        <div className="space-y-2">
          <span className="inline-flex rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">
            Content Brief
          </span>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            Describe the campaign
          </h2>
          <p className="text-sm leading-6 text-slate-600">
            Fill in the details below to generate a caption, hashtags, and a weekly
            content plan.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="topic" className="text-sm font-medium text-slate-700">
            Topic
          </label>
          <input
            id="topic"
            required
            value={values.topic}
            onChange={(event) =>
              setValues((current) => ({ ...current, topic: event.target.value }))
            }
            placeholder="e.g. fashion hijab, skincare routine"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-300 focus:bg-white focus:ring-4 focus:ring-orange-100"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="audience" className="text-sm font-medium text-slate-700">
            Audience
          </label>
          <input
            id="audience"
            required
            value={values.audience}
            onChange={(event) =>
              setValues((current) => ({ ...current, audience: event.target.value }))
            }
            placeholder="e.g. remaja perempuan 18-25"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-300 focus:bg-white focus:ring-4 focus:ring-orange-100"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="platform" className="text-sm font-medium text-slate-700">
              Platform
            </label>
            <select
              id="platform"
              value={values.platform}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  platform: event.target.value as FormValues["platform"]
                }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-300 focus:bg-white focus:ring-4 focus:ring-orange-100"
            >
              <option value="instagram">instagram</option>
              <option value="tiktok">tiktok</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="tone" className="text-sm font-medium text-slate-700">
              Tone
            </label>
            <input
              id="tone"
              value={values.tone}
              onChange={(event) =>
                setValues((current) => ({ ...current, tone: event.target.value }))
              }
              placeholder="e.g. casual, inspirational, fun"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-300 focus:bg-white focus:ring-4 focus:ring-orange-100"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Generating strategy..." : "Generate Strategy"}
        </button>
      </div>
    </form>
  );
}
