import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  actions?: ReactNode;
}

export const PageHeader = ({ title, actions }: PageHeaderProps) => (
  <header className="flex flex-col gap-3 border-b border-gray-300 py-2 sm:flex-row sm:items-center sm:justify-between dark:border-gray-700">
    <h1 className="text-2xl font-medium text-gray-900 sm:text-3xl dark:text-gray-100">
      {title}
    </h1>

    {actions && (
      <div className="flex flex-wrap items-center gap-2">{actions}</div>
    )}
  </header>
);
