"use client";

import { ScoredDate, TagKey } from "@/types";
import { useI18n } from "@/lib/i18n";

interface DateCardProps {
  result: ScoredDate;
  rank: number;
}

const TAG_STYLES: Record<TagKey, string> = {
  Lucky: "from-emerald-500/20 to-emerald-600/10 text-emerald-400 border-emerald-500/30",
  "Very Lucky":
    "from-amber-500/20 to-amber-600/10 text-amber-400 border-amber-500/30",
  "Extremely Lucky":
    "from-rose-500/20 to-rose-600/10 text-rose-300 border-rose-400/30",
};

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={i < count ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={i < count ? 0 : 1.5}
          className={`h-5 w-5 transition-all duration-500 ${
            i < count
              ? "text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]"
              : "text-amber-500/20"
          }`}
          style={{ animationDelay: `${i * 100}ms` }}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
          />
        </svg>
      ))}
    </div>
  );
}

export default function DateCard({ result, rank }: DateCardProps) {
  const { t } = useI18n();
  const { analysis } = result;

  const dateStr = result.date.toLocaleDateString(t.dateLocale, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const tagStyle = TAG_STYLES[result.tag];
  const tagLabel = t.tags[result.tag];

  return (
    <div
      className="animate-card-in group relative overflow-hidden rounded-2xl border border-amber-500/20 bg-gradient-to-br from-slate-900/90 to-slate-800/70 backdrop-blur-md transition-all duration-500 hover:border-amber-500/40 hover:shadow-[0_0_40px_rgba(245,158,11,0.12)] hover:-translate-y-1"
      style={{ animationDelay: `${rank * 200}ms` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/[0.03] to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative p-6 sm:p-8">
        {/* Header: rank + tag */}
        <div className="mb-4 flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 font-bold text-amber-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
            #{rank + 1}
          </div>
          <span
            className={`rounded-full border bg-gradient-to-r px-3 py-1 text-xs font-semibold tracking-wide ${tagStyle}`}
          >
            {tagLabel}
          </span>
        </div>

        {/* Date + stars */}
        <h3 className="mb-2 text-xl font-semibold tracking-tight text-amber-50 sm:text-2xl">
          {dateStr}
        </h3>
        <div className="mb-5">
          <StarRating count={result.stars} />
        </div>

        {/* Day pillar badge + element */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-sm font-semibold text-amber-400">
            {analysis.dayPillar}
          </span>
          <span className="text-xs text-amber-500/50">{analysis.dayElement}</span>
        </div>

        {/* Per-person analysis */}
        <div className="space-y-3">
          {analysis.people.map((p, i) => (
            <div
              key={i}
              className="border-l-2 border-amber-500/15 pl-3 transition-colors duration-300 group-hover:border-amber-500/30"
            >
              <p className="text-sm leading-relaxed text-amber-100/55">
                {p.main}
              </p>
              {p.branch && (
                <p className="mt-1 text-xs leading-relaxed text-amber-500/40 italic">
                  {p.branch}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Conclusion */}
        <p className="mt-4 text-sm font-medium leading-relaxed text-amber-200/70">
          {analysis.conclusion}
        </p>

        {/* Score bar */}
        <div className="mt-5 flex items-center gap-2 border-t border-amber-500/10 pt-4">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-amber-500/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-1000 ease-out"
              style={{ width: `${result.score}%` }}
            />
          </div>
          <span className="text-xs font-medium tabular-nums text-amber-500/70">
            {result.score}/100
          </span>
        </div>
      </div>
    </div>
  );
}
