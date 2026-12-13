import type { ReactNode } from "react";
import { HiOutlineMoon, HiOutlineSun } from "react-icons/hi";
import { useAppTheme } from "../../context/AppThemeContext";

interface AuthLayoutProps {
  title: string;
  children: ReactNode;
  footer: ReactNode;
}

export const AuthLayout = ({
  title,
  children,
  footer,
}: AuthLayoutProps) => {
  const { isDark, toggleMode } = useAppTheme();

  return (
    <section className="flex min-h-dvh items-center justify-center bg-gray-50 p-4 dark:bg-gray-900">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              MimaApp
            </p>
            <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500">
              Inventory
            </p>
          </div>
          <button
            type="button"
            onClick={toggleMode}
            aria-label="Cambiar tema"
            className="rounded-lg border border-gray-300 p-2 text-gray-500 transition hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            {isDark ? <HiOutlineSun size={18} /> : <HiOutlineMoon size={18} />}
          </button>
        </div>

        <div className="mb-6">
          <h1 className="text-2xl font-medium text-gray-900 dark:text-white">
            {title}
          </h1>
        </div>

        {children}

        <div className="mt-6 border-t border-gray-200 pt-4 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          {footer}
        </div>
      </div>
    </section>
  );
};
