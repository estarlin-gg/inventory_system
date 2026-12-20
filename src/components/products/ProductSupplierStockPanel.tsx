import { useMemo, useState } from "react";
import { HiOutlineClipboardList } from "react-icons/hi";
import { Product } from "../../models/product";
import { Button } from "../ui/Button";
import {
  DataTable,
  EmptyState,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
} from "../ui/DataTable";
import { formatCurrency } from "../../helpers/formatCurrency";
import { getPriceBreakdown } from "../../helpers/productPricing";
import {
  buildSupplierCostMap,
  getSupplierUnitCost,
} from "../../helpers/supplierCost";
import { useProductSupplierPairsQuery } from "../../queries/useProductSupplierPairsQuery";
import { useSupplierQuery } from "../../queries/useSupplierQuery";
import { useInvestmentQuery } from "../../queries/useInvestmentQuery";

interface ProductSupplierStockPanelProps {
  products: Product[];
}

interface SupplierStockRow {
  key: string;
  product_name: string;
  supplier_name: string;
  stock: number;
  unitCost: number;
  salePrice: number;
  margin: number;
  marginPct: number;
}

export const ProductSupplierStockPanel = ({
  products,
}: ProductSupplierStockPanelProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { data: pairs = [] } = useProductSupplierPairsQuery();
  const { suppliersQuery } = useSupplierQuery();
  const { investmentsQuery } = useInvestmentQuery();

  const supplierNames = useMemo(() => {
    const map = new Map<number, string>();
    (suppliersQuery.data ?? []).forEach((supplier) => {
      map.set(supplier.supplier_id, supplier.name);
    });
    return map;
  }, [suppliersQuery.data]);

  const productsById = useMemo(() => {
    const map = new Map<number, Product>();
    products.forEach((product) => map.set(product.product_id, product));
    return map;
  }, [products]);

  const supplierCosts = useMemo(
    () => buildSupplierCostMap(investmentsQuery.data ?? []),
    [investmentsQuery.data]
  );

  const rows = useMemo<SupplierStockRow[]>(() => {
    return pairs
      .map((pair) => {
        const product = productsById.get(pair.product_id);
        if (!product) return null;

        const fallbackCost = Number(product.cost) || 0;
        const unitCost = getSupplierUnitCost(
          supplierCosts,
          pair.product_id,
          pair.supplier_id,
          fallbackCost
        );
        const breakdown = getPriceBreakdown(product, unitCost);

        return {
          key: `${pair.product_id}:${pair.supplier_id}`,
          product_name: product.product_name,
          supplier_name:
            supplierNames.get(pair.supplier_id) ?? `Supplier #${pair.supplier_id}`,
          stock: Math.max(0, Number(pair.stock) || 0),
          unitCost: breakdown.unitCost,
          salePrice: breakdown.unitPrice,
          margin: breakdown.margin,
          marginPct: breakdown.marginPct,
        };
      })
      .filter((row): row is SupplierStockRow => row !== null)
      .sort(
        (a, b) =>
          a.product_name.localeCompare(b.product_name) ||
          a.supplier_name.localeCompare(b.supplier_name)
      );
  }, [pairs, productsById, supplierNames, supplierCosts]);

  return (
    <section className="space-y-3">
      <Button variant="outline" size="sm" onClick={() => setIsOpen((open) => !open)}>
        <HiOutlineClipboardList size={16} />
        {isOpen ? "Hide supplier stock" : "Show supplier stock"}
      </Button>

      {isOpen && (
        <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
          {rows.length === 0 ? (
            <EmptyState
              icon={<HiOutlineClipboardList size={26} />}
              title="No supplier stock data"
              description="Link products to suppliers and register investments to see remaining stock per supplier."
            />
          ) : (
            <DataTable>
              <TableHead>
                <TableRow>
                  <TableHeadCell>Product</TableHeadCell>
                  <TableHeadCell>Supplier</TableHeadCell>
                  <TableHeadCell>Remaining stock</TableHeadCell>
                  <TableHeadCell>Unit cost</TableHeadCell>
                  <TableHeadCell>Discounted price</TableHeadCell>
                  <TableHeadCell>Margin / unit</TableHeadCell>
                  <TableHeadCell>Stock value</TableHeadCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.key}>
                    <TableCell className="font-semibold text-gray-900 dark:text-gray-100">
                      {row.product_name}
                    </TableCell>
                    <TableCell>{row.supplier_name}</TableCell>
                    <TableCell>{row.stock}</TableCell>
                    <TableCell>{formatCurrency(row.unitCost)}</TableCell>
                    <TableCell>{formatCurrency(row.salePrice)}</TableCell>
                    <TableCell
                      className={`font-semibold ${
                        row.margin >= 0
                          ? "text-emerald-600 dark:text-emerald-300"
                          : "text-rose-600 dark:text-rose-300"
                      }`}
                    >
                      {formatCurrency(row.margin)}
                      <span className="ml-1 text-xs font-normal">
                        ({row.marginPct.toFixed(1)}%)
                      </span>
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(row.stock * row.unitCost)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </DataTable>
          )}
        </div>
      )}
    </section>
  );
};
