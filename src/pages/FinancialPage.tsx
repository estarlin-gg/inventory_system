import { useState, useMemo } from "react";
import { BiSearch } from "react-icons/bi";
import { MdAttachMoney, MdInventory, MdTrendingUp } from "react-icons/md";
import { AnalyticsSelect } from "../components/analytics/AnalyticsSelect";
import { Stat } from "../components/chart/Stat";
import { useFinancialAnalytics } from "../hooks/useFinancialAnalytics";
import { useHistoryQuery } from "../queries/useHistoryQuery";
import { Loading } from "../components/ui/Loading";
import { PageHeader } from "../components/ui/PageHeader";
import { formatCurrency } from "../helpers/formatCurrency";
import { Mode, Period } from "../models/analytic";
import { TextInput } from "../components/ui/FormControls";
import {
  DataTable,
  EmptyState,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
} from "../components/ui/DataTable";

export const FinancialPage = () => {
  const [period, setPeriod] = useState<Period>("year");
  const [mode, setMode] = useState<Mode>("period");
  const [month, setMonth] = useState<number>(new Date().getMonth());
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [range, setRange] = useState<{ startDate: Date; endDate: Date }>();
  const [search, setSearch] = useState("");

  const { historyQuery } = useHistoryQuery();
  const {
    productFinancials,
    totalInvestment,
    totalRevenue,
    totalProfit,
  } = useFinancialAnalytics(period, mode, { month, year, range });

  const filteredProducts = useMemo(() => {
    return productFinancials.filter((p) =>
      p.product_name.toLowerCase().includes(search.toLowerCase())
    );
  }, [productFinancials, search]);

  if (historyQuery.isLoading) return <Loading />;

  return (
    <section className="space-y-6">
      <PageHeader title="Análisis financiero" />

      <AnalyticsSelect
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Stat
          title="Inversión total"
          data={formatCurrency(totalInvestment)}
          icon={MdAttachMoney}
        />
        <Stat
          title="Ingresos totales"
          data={formatCurrency(totalRevenue)}
          icon={MdInventory}
        />
        <Stat
          title="Ganancia"
          data={formatCurrency(totalProfit)}
          icon={MdTrendingUp}
        />
      </div>

      <div className="max-w-xl">
        <TextInput
          type="search"
          placeholder="Buscar producto..."
          icon={<BiSearch />}
          aria-label="Buscar productos"
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div>
        {filteredProducts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
            <EmptyState
              icon={<MdAttachMoney size={26} />}
              title="No hay datos financieros"
              description="Registra ventas para ver la rentabilidad de tus productos."
            />
          </div>
        ) : (
          <DataTable>
            <TableHead>
              <TableRow>
                <TableHeadCell>Producto</TableHeadCell>
                <TableHeadCell className="hidden sm:table-cell">
                  Costo unit.
                </TableHeadCell>
                <TableHeadCell>Precio venta</TableHeadCell>
                <TableHeadCell>Unidades</TableHeadCell>
                <TableHeadCell className="hidden lg:table-cell">
                  Inversión
                </TableHeadCell>
                <TableHeadCell>Ingresos</TableHeadCell>
                <TableHeadCell>Ganancia</TableHeadCell>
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
                </TableRow>
              ))}
            </TableBody>
          </DataTable>
        )}
      </div>
    </section>
  );
};
