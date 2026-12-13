import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { isSameDay, subDays } from "date-fns";
import {
  MdAttachMoney,
  MdInventory,
  MdPointOfSale,
  MdTrendingUp,
} from "react-icons/md";
import { HiPlus } from "react-icons/hi";
import { Stat } from "../components/chart/Stat";
import { SalesTable } from "../components/sales/SaleTable";
import { Loading } from "../components/ui/Loading";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { formatCurrency } from "../helpers/formatCurrency";
import { useAnalytics } from "../hooks/useAnalytics";
import { useHistoryQuery } from "../queries/useHistoryQuery";
import { useStore } from "../store/store";

const calculateTrend = (current: number, previous: number) => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

export const HomePage = () => {
  const navigate = useNavigate();
  const sales = useStore((s) => s.sales);

  const {
    incomeToday,
    salesToday,
    stocksToday,
    salesOfTheDay,
    totalProfit,
  } = useAnalytics("day", "period");

  const { historyQuery } = useHistoryQuery();

  const today = useMemo(() => new Date(), []);
  const yesterday = useMemo(() => subDays(today, 1), [today]);

  const yesterdaySales = useMemo(
    () =>
      sales.filter((sale) =>
        isSameDay(new Date(sale.created_at), yesterday)
      ),
    [sales, yesterday]
  );

  const yesterdayIncome = yesterdaySales.reduce(
    (total, sale) => total + sale.total_pay,
    0
  );
  const yesterdayUnits = yesterdaySales.reduce(
    (total, sale) =>
      total + sale.sale_products.reduce((acc, p) => acc + p.quantity, 0),
    0
  );

  const sortedSalesOfTheDay = useMemo(
    () =>
      [...salesOfTheDay].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
    [salesOfTheDay]
  );

  if (historyQuery.isLoading) {
    return <Loading />;
  }

  return (
    <section className="space-y-4">
      <PageHeader
        title="Dashboard de negocio"
        actions={
          <Button
            onClick={() => navigate("/sales")}
            size="sm"
          >
            <HiPlus size={16} />
            Nueva venta
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          title="Ingresos del día"
          data={formatCurrency(incomeToday)}
          icon={MdAttachMoney}
          trend={calculateTrend(incomeToday, yesterdayIncome)}
          hint="vs. ayer"
        />
        <Stat
          title="Ventas del día"
          data={salesToday}
          icon={MdPointOfSale}
          trend={calculateTrend(salesToday, yesterdaySales.length)}
          hint="vs. ayer"
        />
        <Stat
          title="Productos vendidos"
          data={stocksToday}
          icon={MdInventory}
          trend={calculateTrend(stocksToday, yesterdayUnits)}
          hint="vs. ayer"
        />
        <Stat
          title="Ganancia estimada"
          data={formatCurrency(totalProfit)}
          icon={MdTrendingUp}
          hint="después de costos"
        />
      </div>

      <div>
        <div className="flex items-center justify-between py-2">
          <h2 className="text-xl font-medium text-gray-900 dark:text-gray-100">
            Ventas recientes
          </h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/history")}
          >
            Ver todas
          </Button>
        </div>
        <SalesTable sales={sortedSalesOfTheDay} />
      </div>
    </section>
  );
};
