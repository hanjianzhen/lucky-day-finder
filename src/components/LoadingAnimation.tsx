"use client";

import { useI18n } from "@/lib/i18n";

export default function LoadingAnimation() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="relative mb-8 h-24 w-24">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-amber-500 [animation-duration:2s]" />
        <div className="absolute inset-2 animate-spin rounded-full border-2 border-transparent border-t-amber-400/60 [animation-direction:reverse] [animation-duration:3s]" />
        <div className="absolute inset-4 animate-spin rounded-full border-2 border-transparent border-t-amber-300/40 [animation-duration:4s]" />
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-8 w-8 animate-pulse text-amber-400"
          >
            <path
              fillRule="evenodd"
              d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </div>
      <p className="animate-pulse text-lg font-medium tracking-widest text-amber-400/80">
        {t.loading}
      </p>
      <div className="mt-3 flex gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber-500/60"
            style={{ animationDelay: `${i * 200}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
