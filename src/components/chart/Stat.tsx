import { ElementType } from "react";
import { HiArrowDown, HiArrowUp } from "react-icons/hi";

interface StatProps {
  title: string;
  subtitle?: string;
  icon: ElementType;
  data: string | number;
  trend?: number;
  hint?: string;
}

export const Stat = ({
  title,
  subtitle,
  icon: Icon,
  data,
  trend,
  hint,
}: StatProps) => {
  const hasTrend = typeof trend === "number" && Number.isFinite(trend);
  const isPositive = hasTrend && trend >= 0;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="text-xs font-medium capitalize text-gray-600 sm:text-sm dark:text-gray-300">
          {title}
        </h2>
        <span className="break-words text-xl font-bold leading-tight text-gray-900 sm:text-2xl dark:text-gray-100">
          {data}
        </span>

        {hasTrend && (
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium ${
              isPositive
                ? "text-emerald-600 dark:text-emerald-300"
                : "text-rose-600 dark:text-rose-300"
            }`}
          >
            {isPositive ? <HiArrowUp /> : <HiArrowDown />}
            {Math.abs(trend).toFixed(1)}%
            {hint && (
              <span className="font-normal text-gray-500 dark:text-gray-400">
                {hint}
              </span>
            )}
          </span>
        )}

        {!hasTrend && hint && (
          <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>
        )}

        {subtitle && !hasTrend && !hint && (
          <p className="text-sm font-medium capitalize text-gray-600 dark:text-gray-300">
            {subtitle}
          </p>
        )}
      </div>

      <div className="shrink-0 pl-2 text-emerald-600 dark:text-emerald-300">
        <Icon size={34} />
      </div>
    </div>
  );
};
