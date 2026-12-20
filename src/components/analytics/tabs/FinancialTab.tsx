import { useState, useMemo } from "react";
import { BiSearch } from "react-icons/bi";
import { MdAttachMoney } from "react-icons/md";
import { useFinancialAnalytics } from "../../../hooks/useFinancialAnalytics";
import { useHistoryQuery } from "../../../queries/useHistoryQuery";
import { AnalyticsFilters } from "../../../models/analytic";
import { Loading } from "../../ui/Loading";
import { formatCurrency } from "../../../helpers/formatCurrency";
import { TextInput } from "../../ui/FormControls";
import { AnalyticsMetric } from "../AnalyticsMetric";
import { AnalyticsPanel } from "../AnalyticsPanel";
import {
  DataTable,
  EmptyState,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
} from "../../ui/DataTable";

interface FinancialTabProps {
  filters: AnalyticsFilters;
}

export const FinancialTab = ({ filters }: FinancialTabProps) => {
  const [search, setSearch] = useState("");

  const { historyQuery } = useHistoryQuery();
  const { productFinancials, totalInvestment, totalRevenue, totalProfit } =
    useFinancialAnalytics(filters.period, filters.mode, {
      month: filters.month,
      year: filters.year,
      range: filters.range,
    });

  const filteredProducts = useMemo(() => {
    return productFinancials.filter((p) =>
      p.product_name.toLowerCase().includes(search.toLowerCase())
    );
  }, [productFinancials, search]);

  if (historyQuery.isLoading) return <Loading />;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AnalyticsMetric
          label="Inversión total"
          value={formatCurrency(totalInvestment)}
          hint="Costo de los productos vendidos"
        />
        <AnalyticsMetric
          label="Ingresos totales"
          value={formatCurrency(totalRevenue)}
          hint="Monto vendido en el período"
          tone="blue"
        />
        <AnalyticsMetric
          label="Ganancia"
          value={formatCurrency(totalProfit)}
          hint="Ingresos menos inversión"
          tone={totalProfit >= 0 ? "green" : "red"}
        />
      </div>

      <AnalyticsPanel
        title="Rentabilidad por producto"
        description="Detalle de costos, ingresos y ganancia de cada producto"
        bodyClassName="p-0"
        actions={
          <TextInput
            type="search"
            placeholder="Buscar producto..."
            icon={<BiSearch />}
            aria-label="Buscar productos"
            onChange={(e) => setSearch(e.target.value)}
            containerClassName="w-full sm:w-64"
          />
        }
      >
        {filteredProducts.length === 0 ? (
          <EmptyState
            icon={<MdAttachMoney size={26} />}
            title="No hay datos financieros"
            description="Registra ventas para ver la rentabilidad de tus productos."
          />
        ) : (
          <DataTable>
            <TableHead>
              <TableRow>
                <TableHeadCell>Producto</TableHeadCell>
                <TableHeadCell className="hidden sm:table-cell">
                  Costo unit.
                </TableHeadCell>
                <TableHeadCell>Precio</TableHeadCell>
                <TableHeadCell className="hidden md:table-cell">
                  Desc.
                </TableHeadCell>
                <TableHeadCell>Unidades</TableHeadCell>
                <TableHeadCell className="hidden lg:table-cell">
                  Inversión
                </TableHeadCell>
                <TableHeadCell>Ingresos</TableHeadCell>
                <TableHeadCell>Ganancia</TableHeadCell>
                <TableHeadCell>Margen</TableHeadCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredProducts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="whitespace-nowrap font-semibold text-gray-900 dark:text-gray-100">
                    {p.product_name}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {formatCurrency(p.cost)}
                  </TableCell>
                  <TableCell>{formatCurrency(p.price)}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {p.discount > 0 ? `${p.discount}%` : "—"}
                  </TableCell>
                  <TableCell>{p.units}</TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {formatCurrency(p.totalCost)}
                  </TableCell>
                  <TableCell>{formatCurrency(p.totalRevenue)}</TableCell>
                  <TableCell
                    className={`font-semibold ${
                      p.profit >= 0
                        ? "text-emerald-600 dark:text-emerald-300"
                        : "text-rose-600 dark:text-rose-300"
                    }`}
                  >
                    {formatCurrency(p.profit)}
                  </TableCell>
                  <TableCell
                    className={`font-semibold ${
                      p.profitMargin >= 0
                        ? "text-emerald-600 dark:text-emerald-300"
                        : "text-rose-600 dark:text-rose-300"
                    }`}
                  >
                    {p.profitMargin.toFixed(1)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </DataTable>
        )}
      </AnalyticsPanel>
    </div>
  );
};
