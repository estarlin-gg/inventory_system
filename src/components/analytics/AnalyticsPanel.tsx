import type { ReactNode } from "react";

interface AnalyticsPanelProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  bodyClassName?: string;
  className?: string;
}

export const AnalyticsPanel = ({
  title,
  description,
  actions,
  children,
  bodyClassName = "p-4",
  className = "",
}: AnalyticsPanelProps) => (
  <section
    className={`rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 ${className}`}
  >
    <header className="flex flex-col gap-3 border-b border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-gray-700">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
          {title}
        </h2>
        {description && (
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {description}
          </p>
        )}
      </div>

      {actions && <div className="shrink-0">{actions}</div>}
    </header>

    <div className={bodyClassName}>{children}</div>
  </section>
);
