import { useAnalytics } from "../../../hooks/useAnalytics";
import { formatCurrency } from "../../../helpers/formatCurrency";
import AnalyticsBarChart from "../../chart/BarChart";
import { EmptyState } from "../../ui/DataTable";
import { HiOutlineChartBar } from "react-icons/hi";
import { AnalyticsFilters } from "../../../models/analytic";
import { AnalyticsMetric } from "../AnalyticsMetric";
import { AnalyticsPanel } from "../AnalyticsPanel";

interface GeneralAnalyticsTabProps {
  filters: AnalyticsFilters;
}

export const GeneralAnalyticsTab = ({ filters }: GeneralAnalyticsTabProps) => {
  const { totalIncome, totalStock, totalSales, groupedData } = useAnalytics(
    filters.period,
    filters.mode,
    { month: filters.month, year: filters.year, range: filters.range }
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AnalyticsMetric
          label="Ingresos totales"
          value={formatCurrency(totalIncome)}
          hint="Monto vendido en el período"
          tone="blue"
        />
        <AnalyticsMetric
          label="Stock vendido"
          value={totalStock}
          hint="Unidades vendidas"
        />
        <AnalyticsMetric
          label="Total de ventas"
          value={totalSales}
          hint="Transacciones registradas"
        />
      </div>

      <AnalyticsPanel
        title="Ingresos por período"
        description="Comparativa de ingresos según el filtro aplicado"
      >
        {groupedData.length === 0 ? (
          <EmptyState
            icon={<HiOutlineChartBar size={26} />}
            title="Sin datos para el período"
            description="No hay ventas registradas en el rango seleccionado."
          />
        ) : (
          <div className="h-72 sm:h-80">
            <AnalyticsBarChart data={groupedData} />
          </div>
        )}
      </AnalyticsPanel>
    </div>
  );
};
