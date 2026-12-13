import { useMemo } from "react";
import { useAnalytics } from "../../../hooks/useAnalytics";
import { AnalyticsFilters } from "../../../models/analytic";
import { formatCurrency } from "../../../helpers/formatCurrency";
import { AnalyticsMetric } from "../AnalyticsMetric";
import { AnalyticsProduct } from "../AnalyticsProduct";

interface ProductAnalyticsTabProps {
  filters: AnalyticsFilters;
}

export const ProductAnalyticsTab = ({ filters }: ProductAnalyticsTabProps) => {
  const { totalStock, productsAnalytics, totalIncome } = useAnalytics(
    filters.period,
    filters.mode,
    { month: filters.month, year: filters.year, range: filters.range }
  );

  const sortedProducts = useMemo(
    () => [...productsAnalytics].sort((a, b) => b.units - a.units),
    [productsAnalytics]
  );
  const topProduct = sortedProducts[0];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AnalyticsMetric
          label="Producto más vendido"
          value={topProduct?.product_name ?? "Sin datos"}
          hint={
            topProduct
              ? `${topProduct.units} unidades vendidas`
              : "Aún no hay ventas registradas"
          }
          tone="blue"
        />
        <AnalyticsMetric
          label="Total de unidades"
          value={totalStock}
          hint="Unidades vendidas en el período"
        />
        <AnalyticsMetric
          label="Ingresos totales"
          value={formatCurrency(totalIncome)}
          hint="Monto vendido en el período"
        />
      </div>

      <AnalyticsProduct products={sortedProducts} />
    </div>
  );
};
