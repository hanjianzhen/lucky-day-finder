"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import PersonCard from "@/components/PersonCard";
import DateRow from "@/components/DateRow";
import LoadingAnimation from "@/components/LoadingAnimation";
import LanguageToggle from "@/components/LanguageToggle";
import { Person, EventType, ScoredDate, EVENT_TYPES, TagKey } from "@/types";
import { calculateLuckyDates } from "@/lib/scoring";
import { useI18n } from "@/lib/i18n";

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

const EMPTY_PERSON = (): Person => ({
  id: generateId(),
  name: "",
  birthDate: "",
  birthHour: "",
});

type FilterLevel = "all" | "Very Lucky" | "Extremely Lucky";

interface MonthGroup {
  key: string;
  label: string;
  dates: ScoredDate[];
}

function groupByMonth(dates: ScoredDate[], dateLocale: string): MonthGroup[] {
  const groups = new Map<string, MonthGroup>();
  for (const d of dates) {
    const key = `${d.date.getFullYear()}-${String(d.date.getMonth() + 1).padStart(2, "0")}`;
    if (!groups.has(key)) {
      const label = d.date.toLocaleDateString(dateLocale, {
        year: "numeric",
        month: "long",
      });
      groups.set(key, { key, label, dates: [] });
    }
    groups.get(key)!.dates.push(d);
  }
  return Array.from(groups.values());
}

const FILTER_OPTIONS: { level: FilterLevel; minScore: number; tagKey?: TagKey }[] = [
  { level: "all", minScore: 0 },
  { level: "Extremely Lucky", minScore: 75, tagKey: "Extremely Lucky" },
  { level: "Very Lucky", minScore: 60, tagKey: "Very Lucky" },
];

export default function Home() {
  const { t, locale } = useI18n();
  const [people, setPeople] = useState<Person[]>([EMPTY_PERSON()]);
  const [eventType, setEventType] = useState<EventType>("wedding");
  const [results, setResults] = useState<ScoredDate[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<FilterLevel>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const addPerson = useCallback(() => {
    setPeople((prev) => [...prev, EMPTY_PERSON()]);
  }, []);

  const removePerson = useCallback((id: string) => {
    setPeople((prev) =>
      prev.length > 1 ? prev.filter((p) => p.id !== id) : prev
    );
  }, []);

  const updatePerson = useCallback(
    (id: string, field: "name" | "birthDate" | "birthHour", value: string) => {
      setPeople((prev) =>
        prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
      );
    },
    []
  );

  const isFormValid =
    people.every((p) => p.name.trim() && p.birthDate) && people.length > 0;

  const handleSubmit = useCallback(() => {
    if (!isFormValid) return;
    setResults(null);
    setLoading(true);
    setFilter("all");
    setExpandedId(null);
    setTimeout(() => {
      const scored = calculateLuckyDates(people, eventType, locale);
      setLoading(false);
      setResults(scored);
    }, 2500);
  }, [people, eventType, isFormValid, locale]);

  const filtered = useMemo(() => {
    if (!results) return [];
    if (filter === "all") return results;
    const minScore = filter === "Extremely Lucky" ? 75 : 60;
    return results.filter((r) => r.score >= minScore);
  }, [results, filter]);

  const monthGroups = useMemo(
    () => groupByMonth(filtered, t.dateLocale),
    [filtered, t.dateLocale]
  );

  const filterCounts = useMemo(() => {
    if (!results) return { all: 0, veryLucky: 0, extremelyLucky: 0 };
    return {
      all: results.length,
      veryLucky: results.filter((r) => r.score >= 60).length,
      extremelyLucky: results.filter((r) => r.score >= 75).length,
    };
  }, [results]);

  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (results && !loading && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [results, loading]);

  const toggleExpand = useCallback((dateKey: string) => {
    setExpandedId((prev) => (prev === dateKey ? null : dateKey));
  }, []);

  return (
    <main className="relative flex min-h-screen flex-col items-center overflow-hidden bg-slate-950 px-4 py-12 sm:px-6 sm:py-16">
      <LanguageToggle />

      {/* Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-amber-500/[0.04] blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-amber-600/[0.06] blur-3xl" />
        <div className="absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-amber-400/[0.03] blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 mb-12 text-center sm:mb-16">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/5 px-4 py-1.5 text-xs font-medium tracking-widest text-amber-500/70 uppercase">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
            <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
          </svg>
          {t.badge}
        </div>
        <h1 className="bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl md:text-6xl">
          {t.title}
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-amber-100/40 sm:text-base">
          {t.subtitle}
        </p>
      </header>

      {/* Form */}
      <section className="relative z-10 w-full max-w-2xl">
        <div className="mb-8">
          <label className="mb-3 block text-xs font-medium tracking-wider text-amber-500/70 uppercase">
            {t.eventType}
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {EVENT_TYPES.map((value) => (
              <button
                key={value}
                onClick={() => setEventType(value)}
                className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-all duration-300 ${
                  eventType === value
                    ? "border-amber-500/50 bg-amber-500/10 text-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.1)]"
                    : "border-amber-500/10 bg-slate-900/50 text-amber-100/40 hover:border-amber-500/25 hover:text-amber-100/60"
                }`}
              >
                {t.events[value]}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between">
            <label className="text-xs font-medium tracking-wider text-amber-500/70 uppercase">
              {t.people}
            </label>
            <button
              onClick={addPerson}
              className="flex items-center gap-1.5 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-1.5 text-xs font-medium text-amber-400 transition-all duration-200 hover:border-amber-500/40 hover:bg-amber-500/10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
              </svg>
              {t.addPerson}
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {people.map((person) => (
              <PersonCard
                key={person.id}
                person={person}
                onRemove={removePerson}
                onChange={updatePerson}
              />
            ))}
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!isFormValid || loading}
          className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-amber-600 to-amber-500 px-8 py-4 text-base font-semibold text-slate-950 shadow-[0_0_30px_rgba(245,158,11,0.2)] transition-all duration-300 hover:shadow-[0_0_50px_rgba(245,158,11,0.3)] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
              <path d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813A3.75 3.75 0 007.466 7.89l.813-2.846A.75.75 0 019 4.5zM18 1.5a.75.75 0 01.728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 010 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 01-1.456 0l-.258-1.036a2.625 2.625 0 00-1.91-1.91l-1.036-.258a.75.75 0 010-1.456l1.036-.258a2.625 2.625 0 001.91-1.91l.258-1.036A.75.75 0 0118 1.5z" />
            </svg>
            {t.findDates}
          </span>
          <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
        </button>
      </section>

      {/* Results */}
      <section ref={resultRef} className="relative z-10 mt-12 w-full max-w-2xl sm:mt-16">
        {loading && <LoadingAnimation />}

        {results && !loading && (
          <div>
            {/* Summary */}
            <div className="mb-6 text-center">
              <p className="text-sm text-amber-400/70">
                <span className="text-2xl font-bold tabular-nums text-amber-400">
                  {results.length}
                </span>{" "}
                {t.resultFound}
              </p>
            </div>

            {/* Filter tabs */}
            <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
              {FILTER_OPTIONS.map(({ level, tagKey }) => {
                const count =
                  level === "all"
                    ? filterCounts.all
                    : level === "Extremely Lucky"
                      ? filterCounts.extremelyLucky
                      : filterCounts.veryLucky;
                const label =
                  level === "all"
                    ? t.filterAll
                    : t.tags[tagKey!];
                return (
                  <button
                    key={level}
                    onClick={() => setFilter(level)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-all duration-300 ${
                      filter === level
                        ? "border-amber-500/50 bg-amber-500/10 text-amber-400"
                        : "border-amber-500/10 text-amber-100/35 hover:border-amber-500/25 hover:text-amber-100/55"
                    }`}
                  >
                    {label}
                    <span className="ml-1.5 tabular-nums opacity-60">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Month groups */}
            {monthGroups.length === 0 ? (
              <p className="py-12 text-center text-sm text-amber-500/40">
                {t.noResults}
              </p>
            ) : (
              <div className="space-y-8">
                {monthGroups.map((group) => (
                  <div key={group.key}>
                    {/* Month header */}
                    <div className="mb-3 flex items-center gap-3">
                      <h3 className="shrink-0 text-sm font-semibold text-amber-400/80">
                        {group.label}
                      </h3>
                      <div className="h-px flex-1 bg-amber-500/10" />
                      <span className="shrink-0 text-xs tabular-nums text-amber-500/35">
                        {group.dates.length} {t.datesCount}
                      </span>
                    </div>

                    {/* Date rows */}
                    <div className="space-y-2">
                      {group.dates.map((result) => {
                        const key = result.date.toISOString();
                        return (
                          <DateRow
                            key={key}
                            result={result}
                            isExpanded={expandedId === key}
                            onToggle={() => toggleExpand(key)}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="relative z-10 mt-16 text-center text-xs text-amber-500/20">
        {t.footer}
      </footer>
    </main>
  );
}
