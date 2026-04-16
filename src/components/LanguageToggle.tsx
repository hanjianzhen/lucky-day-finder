"use client";

import { useI18n } from "@/lib/i18n";

export default function LanguageToggle() {
  const { locale, toggleLocale } = useI18n();

  return (
    <button
      onClick={toggleLocale}
      className="fixed right-4 top-4 z-50 flex items-center gap-2 rounded-full border border-amber-500/20 bg-slate-900/80 px-4 py-2 text-sm font-medium backdrop-blur-md transition-all duration-300 hover:border-amber-500/40 hover:shadow-[0_0_20px_rgba(245,158,11,0.1)] sm:right-6 sm:top-6"
      aria-label="Toggle language"
    >
      <span
        className={`transition-all duration-300 ${
          locale === "en" ? "text-amber-400" : "text-amber-500/40"
        }`}
      >
        EN
      </span>
      <div className="relative h-5 w-9 rounded-full bg-amber-500/10">
        <div
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)] transition-all duration-300 ${
            locale === "zh" ? "left-[1.125rem]" : "left-0.5"
          }`}
        />
      </div>
      <span
        className={`transition-all duration-300 ${
          locale === "zh" ? "text-amber-400" : "text-amber-500/40"
        }`}
      >
        中
      </span>
    </button>
  );
}
