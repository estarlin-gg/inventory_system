import { useNavigate } from "react-router-dom";
import { HiOutlineTruck } from "react-icons/hi";
import { useSupplierAnalytics } from "../../../hooks/useSupplierAnalytics";
import { AnalyticsFilters } from "../../../models/analytic";
import { formatCurrency } from "../../../helpers/formatCurrency";
import { Button } from "../../ui/Button";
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

interface SupplierAnalyticsTabProps {
  filters: AnalyticsFilters;
}

export const SupplierAnalyticsTab = ({
  filters,
}: SupplierAnalyticsTabProps) => {
  const navigate = useNavigate();

  const {
    supplierAnalytics,
    totalInventoryInvestment,
    totalRevenue,
    totalProfit,
  } = useSupplierAnalytics(filters.period, filters.mode, {
    month: filters.month,
    year: filters.year,
    range: filters.range,
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AnalyticsMetric
          label="Inversión en inventario"
          value={formatCurrency(totalInventoryInvestment)}
          hint="Costo del stock actual"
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
        title="Rendimiento por proveedor"
        description="Compras, ventas y rentabilidad de cada proveedor"
        bodyClassName="p-0"
      >
        {supplierAnalytics.length === 0 ? (
          <EmptyState
            icon={<HiOutlineTruck size={26} />}
            title="No hay datos de proveedores"
            description="Registra compras a proveedores para ver su rendimiento."
          />
        ) : (
          <DataTable>
            <TableHead>
              <TableRow>
                <TableHeadCell>Proveedor</TableHeadCell>
                <TableHeadCell className="hidden sm:table-cell">
                  Productos
                </TableHeadCell>
                <TableHeadCell className="hidden md:table-cell">
                  Stock total
                </TableHeadCell>
                <TableHeadCell className="hidden lg:table-cell">
                  Inversión inventario
                </TableHeadCell>
                <TableHeadCell>Unidades vendidas</TableHeadCell>
                <TableHeadCell className="hidden sm:table-cell">
                  Ingresos
                </TableHeadCell>
                <TableHeadCell>Ganancia</TableHeadCell>
                <TableHeadCell className="hidden lg:table-cell">
                  Margen
                </TableHeadCell>
                <TableHeadCell className="text-right">
                  <span className="sr-only">Acciones</span>
                </TableHeadCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {supplierAnalytics.map((s) => (
                <TableRow key={s.supplier_id}>
                  <TableCell className="whitespace-nowrap font-semibold text-gray-900 dark:text-gray-100">
                    {s.supplier_name}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {s.productsBought}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {s.totalStock}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {formatCurrency(s.inventoryInvestment)}
                  </TableCell>
                  <TableCell>{s.totalUnits}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {formatCurrency(s.totalRevenue)}
                  </TableCell>
                  <TableCell
                    className={`font-semibold ${
                      s.profit >= 0
                        ? "text-emerald-600 dark:text-emerald-300"
                        : "text-rose-600 dark:text-rose-300"
                    }`}
                  >
                    {formatCurrency(s.profit)}
                  </TableCell>
                  <TableCell
                    className={`hidden font-semibold lg:table-cell ${
                      s.profitMargin >= 0
                        ? "text-emerald-600 dark:text-emerald-300"
                        : "text-rose-600 dark:text-rose-300"
                    }`}
                  >
                    {s.profitMargin.toFixed(1)}%
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/suppliers/${s.supplier_id}`)}
                    >
                      Ver análisis
                    </Button>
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
