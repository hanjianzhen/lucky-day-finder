"use client";

import { ScoredDate, TagKey } from "@/types";
import { useI18n } from "@/lib/i18n";

interface DateRowProps {
  result: ScoredDate;
  isExpanded: boolean;
  onToggle: () => void;
}

const TAG_COLORS: Record<TagKey, string> = {
  Lucky: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
  "Very Lucky": "text-amber-400 bg-amber-500/10 border-amber-500/25",
  "Extremely Lucky": "text-rose-300 bg-rose-500/10 border-rose-400/25",
};

const STAR_COUNTS: Record<TagKey, number> = {
  Lucky: 3,
  "Very Lucky": 4,
  "Extremely Lucky": 5,
};

function MiniStars({ count }: { count: number }) {
  return (
    <span className="flex gap-px text-amber-400">
      {Array.from({ length: count }).map((_, i) => (
        <svg key={i} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-3 w-3">
          <path d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" />
        </svg>
      ))}
    </span>
  );
}

export default function DateRow({ result, isExpanded, onToggle }: DateRowProps) {
  const { t } = useI18n();
  const { analysis } = result;

  const shortDate = result.date.toLocaleDateString(t.dateLocale, {
    month: "short",
    day: "numeric",
    weekday: "short",
  });

  const fullDate = result.date.toLocaleDateString(t.dateLocale, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const tagLabel = t.tags[result.tag];
  const tagColor = TAG_COLORS[result.tag];
  const starCount = STAR_COUNTS[result.tag];

  return (
    <div className="rounded-xl border border-amber-500/10 bg-slate-900/40 transition-all duration-300 hover:border-amber-500/25">
      {/* Compact header row */}
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-2 px-4 py-3 text-left sm:gap-3"
      >
        <span className="shrink-0 rounded-md border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 text-xs font-semibold text-amber-400">
          {analysis.dayPillar}
        </span>

        <span className="min-w-0 flex-1 truncate text-sm text-amber-50/80">
          {shortDate}
        </span>

        <MiniStars count={starCount} />

        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tagColor}`}>
          {tagLabel}
        </span>

        <span className="shrink-0 text-xs tabular-nums text-amber-500/50">
          {result.score}
        </span>

        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={`h-4 w-4 shrink-0 text-amber-500/30 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
        >
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
        </svg>
      </button>

      {/* Expandable detail */}
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: isExpanded ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div className="border-t border-amber-500/10 px-4 pb-5 pt-4">
            <h4 className="mb-1 text-base font-semibold text-amber-50 sm:text-lg">
              {fullDate}
            </h4>
            <p className="mb-4 text-xs text-amber-500/45">{analysis.dayElement}</p>

            <div className="space-y-2.5">
              {analysis.people.map((p, i) => (
                <div
                  key={i}
                  className="border-l-2 border-amber-500/15 pl-3"
                >
                  <p className="text-sm leading-relaxed text-amber-100/55">
                    {p.main}
                  </p>
                  {p.branch && (
                    <p className="mt-0.5 text-xs leading-relaxed text-amber-500/40 italic">
                      {p.branch}
                    </p>
                  )}
                  {p.hour && (
                    <p className="mt-0.5 text-xs leading-relaxed text-violet-400/45 italic">
                      {p.hour}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <p className="mt-3 text-sm font-medium text-amber-200/70">
              {analysis.conclusion}
            </p>

            {/* Score bar */}
            <div className="mt-4 flex items-center gap-2">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-amber-500/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400"
                  style={{ width: `${result.score}%` }}
                />
              </div>
              <span className="text-xs tabular-nums text-amber-500/60">
                {result.score}/100
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
