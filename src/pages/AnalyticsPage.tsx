import { useState, type KeyboardEvent } from "react";
import { GeneralAnalyticsTab } from "../components/analytics/tabs/GeneralAnalyticsTab";
import { ProductAnalyticsTab } from "../components/analytics/tabs/ProductAnalyticsTab";
import { SupplierAnalyticsTab } from "../components/analytics/tabs/SupplierAnalyticsTab";
import { FinancialTab } from "../components/analytics/tabs/FinancialTab";
import { NoSupplierAnalyticsTab } from "../components/analytics/tabs/NoSupplierAnalyticsTab";
import { AnalyticsFilterBar } from "../components/analytics/AnalyticsFilterBar";
import { useProductQuery } from "../queries/useProductQuery";
import { useHistoryQuery } from "../queries/useHistoryQuery";
import { useSupplierQuery } from "../queries/useSupplierQuery";
import { Loading } from "../components/ui/Loading";
import { PageHeader } from "../components/ui/PageHeader";
import {
  AnalyticsFilters,
  Mode,
  Period,
  Range,
} from "../models/analytic";

const tabs = [
  { value: "general", label: "General", component: GeneralAnalyticsTab },
  { value: "products", label: "Productos", component: ProductAnalyticsTab },
  { value: "suppliers", label: "Proveedores", component: SupplierAnalyticsTab },
  {
    value: "no-supplier",
    label: "Sin proveedor",
    component: NoSupplierAnalyticsTab,
  },
  { value: "financial", label: "Finanzas", component: FinancialTab },
];

const tabsWithFilters = new Set(["general", "products", "suppliers", "financial"]);

export const AnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState("general");
  const [period, setPeriod] = useState<Period>("month");
  const [mode, setMode] = useState<Mode>("period");
  const [month, setMonth] = useState<number>(new Date().getMonth());
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [range, setRange] = useState<Range>();

  const { productsQuery } = useProductQuery();
  const { historyQuery } = useHistoryQuery();
  const { suppliersQuery } = useSupplierQuery();

  const isLoading =
    productsQuery.isLoading ||
    historyQuery.isLoading ||
    suppliersQuery.isLoading;

  if (isLoading) return <Loading />;

  const filters: AnalyticsFilters = { period, mode, month, year, range };
  const ActiveTab =
    tabs.find((tab) => tab.value === activeTab)?.component ??
    GeneralAnalyticsTab;

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex = index;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextTab = tabs[nextIndex];
    setActiveTab(nextTab.value);
    document.getElementById(`analytics-tab-${nextTab.value}`)?.focus();
  };

  return (
    <section className="space-y-5">
      <PageHeader title="Análisis" />

      <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div
            role="tablist"
            aria-label="Secciones de análisis"
            aria-orientation="horizontal"
            className="flex w-full gap-1 overflow-x-auto rounded-lg bg-gray-100 p-1 xl:w-auto dark:bg-gray-900/60"
          >
            {tabs.map((tab, index) => {
              const isActive = activeTab === tab.value;

              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  id={`analytics-tab-${tab.value}`}
                  aria-selected={isActive}
                  aria-controls={`analytics-panel-${tab.value}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTab(tab.value)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-white text-blue-700 shadow-sm dark:bg-gray-700 dark:text-white"
                      : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {tabsWithFilters.has(activeTab) && (
            <div className="min-w-0 xl:max-w-3xl">
              <AnalyticsFilterBar
                period={period}
                onPeriodChange={setPeriod}
                mode={mode}
                onModeChange={setMode}
                month={month}
                year={year}
                onMonthChange={setMonth}
                onYearChange={setYear}
                onRangeChange={setRange}
              />
            </div>
          )}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`analytics-panel-${activeTab}`}
        aria-labelledby={`analytics-tab-${activeTab}`}
        className="focus:outline-none"
      >
        <ActiveTab filters={filters} />
      </div>
    </section>
  );
};
