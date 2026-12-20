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

  // Average unit cost actually paid to each supplier for each product.
  const unitCosts = useMemo(() => {
    const totals = new Map<string, { cost: number; quantity: number }>();
    (investmentsQuery.data ?? []).forEach((investment) => {
      const key = `${investment.product_id}:${investment.supplier_id}`;
      const current = totals.get(key) ?? { cost: 0, quantity: 0 };
      current.cost += Number(investment.total_cost) || 0;
      current.quantity += Number(investment.quantity) || 0;
      totals.set(key, current);
    });
    const result = new Map<string, number>();
    totals.forEach((value, key) => {
      if (value.quantity > 0) result.set(key, value.cost / value.quantity);
    });
    return result;
  }, [investmentsQuery.data]);

  const rows = useMemo<SupplierStockRow[]>(() => {
    return pairs
      .map((pair) => {
        const product = productsById.get(pair.product_id);
        if (!product) return null;

        const fallbackCost = Number(product.cost) || 0;
        const costKey = `${pair.product_id}:${pair.supplier_id}`;

        return {
          key: costKey,
          product_name: product.product_name,
          supplier_name:
            supplierNames.get(pair.supplier_id) ?? `Supplier #${pair.supplier_id}`,
          stock: Math.max(0, Number(pair.stock) || 0),
          unitCost: unitCosts.get(costKey) ?? fallbackCost,
          salePrice: Number(product.final_price) || 0,
        };
      })
      .filter((row): row is SupplierStockRow => row !== null)
      .sort((a, b) => a.product_name.localeCompare(b.product_name) || a.supplier_name.localeCompare(b.supplier_name));
  }, [pairs, productsById, supplierNames, unitCosts]);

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
                  <TableHeadCell>Sale price</TableHeadCell>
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
