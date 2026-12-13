import { useState, useMemo } from "react";
import { BiSearch } from "react-icons/bi";
import { MdInventory } from "react-icons/md";
import { useNoSupplierAnalytics } from "../../../hooks/useNoSupplierAnalytics";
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

export const NoSupplierAnalyticsTab = () => {
  const { noSupplierProducts, totalInvestment, totalStock, count } =
    useNoSupplierAnalytics();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return noSupplierProducts;
    return noSupplierProducts.filter((p) =>
      p.product_name.toLowerCase().includes(q)
    );
  }, [noSupplierProducts, search]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AnalyticsMetric
          label="Productos sin proveedor"
          value={count}
          hint="Pendientes de asignación"
          tone="blue"
        />
        <AnalyticsMetric
          label="Inversión total"
          value={formatCurrency(totalInvestment)}
          hint="Costo del stock sin proveedor"
        />
        <AnalyticsMetric
          label="Stock total"
          value={totalStock}
          hint="Unidades disponibles"
        />
      </div>

      <AnalyticsPanel
        title="Productos sin proveedor"
        description="Inventario que aún no está asociado a un proveedor"
        bodyClassName="p-0"
        actions={
          <TextInput
            type="search"
            placeholder="Buscar producto..."
            icon={<BiSearch />}
            aria-label="Buscar productos sin proveedor"
            onChange={(e) => setSearch(e.target.value)}
            containerClassName="w-full sm:w-64"
          />
        }
      >
        {filtered.length === 0 ? (
          <EmptyState
            icon={<MdInventory size={26} />}
            title={
              noSupplierProducts.length === 0
                ? "Todos los productos tienen proveedor"
                : "No se encontraron productos"
            }
            description={
              noSupplierProducts.length === 0
                ? "No hay productos pendientes de asignación."
                : "Prueba con otro término de búsqueda."
            }
          />
        ) : (
          <DataTable>
            <TableHead>
              <TableRow>
                <TableHeadCell>Producto</TableHeadCell>
                <TableHeadCell className="hidden sm:table-cell">
                  Costo unit.
                </TableHeadCell>
                <TableHeadCell>Precio venta</TableHeadCell>
                <TableHeadCell className="hidden md:table-cell">
                  Stock
                </TableHeadCell>
                <TableHeadCell>Inversión</TableHeadCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.product_id}>
                  <TableCell className="whitespace-nowrap font-semibold text-gray-900 dark:text-gray-100">
                    {p.product_name}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {formatCurrency(p.cost)}
                  </TableCell>
                  <TableCell>{formatCurrency(p.price)}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {p.stock}
                  </TableCell>
                  <TableCell className="font-semibold text-gray-800 dark:text-gray-100">
                    {formatCurrency(p.totalInvestment)}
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
