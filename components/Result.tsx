"use client";

export type GeneratedContent = {
  caption: string;
  hashtags: string[];
  content_plan: Array<{
    day: string;
    idea: string;
  }>;
};

type ResultProps = {
  data: GeneratedContent | null;
  error: string | null;
  isLoading: boolean;
};

async function copyToClipboard(value: string) {
  await navigator.clipboard.writeText(value);
}

function LoadingState() {
  return (
    <div className="rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.08)] backdrop-blur sm:p-8">
      <div className="space-y-4 animate-pulse">
        <div className="h-6 w-40 rounded bg-slate-200" />
        <div className="h-28 rounded-2xl bg-slate-200" />
        <div className="h-28 rounded-2xl bg-slate-200" />
        <div className="h-48 rounded-2xl bg-slate-200" />
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.08)] backdrop-blur sm:p-8">
      <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
        <span className="inline-flex rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
          Awaiting Output
        </span>
        <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
          Results appear here
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">
          Submit a content brief to generate a caption, a hashtag pack, and a
          complete 7-day content plan.
        </p>
      </div>
    </div>
  );
}

function ErrorState({ error }: { error: string }) {
  return (
    <div className="rounded-[2rem] border border-red-200/70 bg-white/90 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.08)] backdrop-blur sm:p-8">
      <div className="rounded-[1.5rem] bg-red-50 px-5 py-5">
        <h2 className="text-xl font-semibold text-red-700">Something went wrong</h2>
        <p className="mt-2 text-sm leading-6 text-red-600">{error}</p>
      </div>
    </div>
  );
}

export default function Result({ data, error, isLoading }: ResultProps) {
  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  if (!data) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/70 bg-white/88 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.08)] backdrop-blur sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">
              Caption
            </span>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
              Ready-to-post copy
            </h2>
          </div>
          <button
            type="button"
            onClick={() => copyToClipboard(data.caption)}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-orange-200 hover:bg-orange-50"
          >
            Copy Caption
          </button>
        </div>
        <pre className="mt-5 whitespace-pre-wrap rounded-[1.5rem] bg-slate-50 px-5 py-5 text-sm leading-7 text-slate-800">
          {data.caption}
        </pre>
      </section>

      <section className="rounded-[2rem] border border-white/70 bg-white/88 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.08)] backdrop-blur sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
              Hashtags
            </span>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
              Discovery-ready tags
            </h2>
          </div>
          <button
            type="button"
            onClick={() => copyToClipboard(data.hashtags.join(" "))}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-teal-200 hover:bg-teal-50"
          >
            Copy All Hashtags
          </button>
        </div>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {data.hashtags.map((hashtag) => (
            <span
              key={hashtag}
              className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700"
            >
              {hashtag.startsWith("#") ? hashtag : `#${hashtag}`}
            </span>
          ))}
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/70 bg-white/88 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.08)] backdrop-blur sm:p-8">
        <div>
          <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
            7-Day Plan
          </span>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
            Weekly content roadmap
          </h2>
        </div>

        <div className="mt-5 space-y-3">
          {data.content_plan.map((item, index) => (
            <div
              key={`${item.day}-${index}`}
              className="rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 py-4 transition hover:border-slate-300 hover:bg-white"
            >
              <p className="text-sm font-semibold text-slate-900">{item.day}</p>
              <p className="mt-1 text-sm leading-6 text-slate-700">{item.idea}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
