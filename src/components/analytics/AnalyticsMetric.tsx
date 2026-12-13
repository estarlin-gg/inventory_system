import type { ReactNode } from "react";

type Tone = "blue" | "green" | "red" | "neutral";

const dotClasses: Record<Tone, string> = {
  blue: "bg-blue-500",
  green: "bg-emerald-500",
  red: "bg-rose-500",
  neutral: "bg-gray-300 dark:bg-gray-600",
};

interface AnalyticsMetricProps {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: Tone;
}

export const AnalyticsMetric = ({
  label,
  value,
  hint,
  tone = "neutral",
}: AnalyticsMetricProps) => (
  <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
    <div className="flex items-center gap-2">
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClasses[tone]}`}
        aria-hidden="true"
      />
      <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </p>
    </div>

    <p className="mt-2 break-words text-xl font-semibold leading-tight text-gray-900 sm:text-2xl dark:text-white">
      {value}
    </p>

    {hint && (
      <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">{hint}</p>
    )}
  </div>
);
