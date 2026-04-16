"use client";

import { Person } from "@/types";
import { useI18n } from "@/lib/i18n";

interface PersonCardProps {
  person: Person;
  onRemove: (id: string) => void;
  onChange: (id: string, field: "name" | "birthDate" | "birthHour", value: string) => void;
}

export default function PersonCard({
  person,
  onRemove,
  onChange,
}: PersonCardProps) {
  const { t } = useI18n();

  return (
    <div className="group relative rounded-2xl border border-amber-500/20 bg-gradient-to-br from-slate-900/80 to-slate-800/60 p-5 backdrop-blur-sm transition-all duration-300 hover:border-amber-500/40 hover:shadow-[0_0_30px_rgba(245,158,11,0.08)]">
      <button
        onClick={() => onRemove(person.id)}
        className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full text-amber-500/40 transition-all duration-200 hover:bg-red-500/10 hover:text-red-400"
        aria-label="Remove person"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-4 w-4"
        >
          <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
        </svg>
      </button>

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium tracking-wider text-amber-500/70 uppercase">
            {t.name}
          </label>
          <input
            type="text"
            value={person.name}
            onChange={(e) => onChange(person.id, "name", e.target.value)}
            placeholder={t.namePlaceholder}
            className="w-full rounded-lg border border-amber-500/15 bg-black/30 px-4 py-2.5 text-sm text-amber-50 placeholder-amber-500/25 outline-none transition-all duration-200 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20"
          />
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium tracking-wider text-amber-500/70 uppercase">
              {t.birthDate}
            </label>
            <input
              type="date"
              value={person.birthDate}
              onChange={(e) => onChange(person.id, "birthDate", e.target.value)}
              className="w-full rounded-lg border border-amber-500/15 bg-black/30 px-4 py-2.5 text-sm text-amber-50 outline-none transition-all duration-200 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 [color-scheme:dark]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium tracking-wider text-amber-500/70 uppercase">
              {t.birthHour}
            </label>
            <select
              value={person.birthHour}
              onChange={(e) => onChange(person.id, "birthHour", e.target.value)}
              className="h-[42px] w-full min-w-[110px] appearance-none rounded-lg border border-amber-500/15 bg-black/30 px-3 py-2.5 text-sm text-amber-50 outline-none transition-all duration-200 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 [color-scheme:dark]"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23d97706' fill-opacity='0.5' d='M2.22 4.22a.75.75 0 011.06 0L6 6.94l2.72-2.72a.75.75 0 111.06 1.06l-3.25 3.25a.75.75 0 01-1.06 0L2.22 5.28a.75.75 0 010-1.06z'/%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 10px center",
                paddingRight: "28px",
              }}
            >
              <option value="" className="bg-slate-900 text-amber-50">
                {t.unknownHour}
              </option>
              {t.hourLabels.map((label, i) => (
                <option key={i} value={String(i)} className="bg-slate-900 text-amber-50">
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
