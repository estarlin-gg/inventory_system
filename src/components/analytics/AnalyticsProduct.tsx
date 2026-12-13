import { formatCurrency } from "../../helpers/formatCurrency";
import { ProductAnalytics } from "../../models/analytic";
import AnalyticsPieChart from "../chart/PieChart";
import { getChartColor } from "../chart/chartColors";
import { HiOutlineChartPie } from "react-icons/hi";
import { EmptyState } from "../ui/DataTable";
import { AnalyticsPanel } from "./AnalyticsPanel";

interface Props {
  products: ProductAnalytics[];
}

export const AnalyticsProduct = ({ products = [] }: Props) => {
  const maxUnits = products[0]?.units ?? 1;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      <AnalyticsPanel
        title="Top productos más vendidos"
        description="Ordenados por unidades vendidas"
        className="lg:col-span-2"
      >
        {products.length === 0 ? (
          <EmptyState
            title="No hay datos disponibles"
            description="Aún no hay ventas para este período."
          />
        ) : (
          <ol className="space-y-3">
            {products.map((p, index) => {
              const color = getChartColor(index);

              return (
                <li
                  key={p.id}
                  className="rounded-lg border border-gray-100 p-3 dark:border-gray-700"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-xs font-semibold"
                        style={{ backgroundColor: `${color}1a`, color }}
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                          {p.product_name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {p.units} unidades
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 text-sm font-semibold text-gray-800 dark:text-gray-200">
                      {formatCurrency(p.total)}
                    </span>
                  </div>

                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(4, (p.units / maxUnits) * 100)}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </AnalyticsPanel>

      <AnalyticsPanel
        title="Distribución de ventas"
        description="Participación por producto"
        className="lg:col-span-3"
        bodyClassName="flex items-center justify-center p-4"
        actions={
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300">
            <HiOutlineChartPie size={18} />
          </span>
        }
      >
        {products.length === 0 ? (
          <EmptyState
            title="No hay datos disponibles"
            description="Aún no hay ventas para este período."
          />
        ) : (
          <AnalyticsPieChart
            data={products.map((p) => ({
              name: p.product_name,
              value: p.units,
            }))}
          />
        )}
      </AnalyticsPanel>
    </div>
  );
};
