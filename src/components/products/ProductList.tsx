import { useMemo } from "react";
import { Product } from "../../models/product";
import { HiOutlineShoppingBag } from "react-icons/hi";
import { EmptyState } from "../ui/DataTable";
import { ProductCard, ProductSupplierBreakdown } from "./ProductCard";
import { useProductSupplierPairsQuery } from "../../queries/useProductSupplierPairsQuery";
import { useSupplierQuery } from "../../queries/useSupplierQuery";

interface ProductListProps {
  type: "sale" | "edit";
  data: Product[];
  emptyMessage?: string;
}

export const ProductList = ({ type, data, emptyMessage }: ProductListProps) => {
  const { data: pairs = [] } = useProductSupplierPairsQuery();
  const { suppliersQuery } = useSupplierQuery();
  const suppliers = suppliersQuery.data ?? [];

  const supplierNames = useMemo(() => {
    const map = new Map<number, string>();
    suppliers.forEach((s) => map.set(s.supplier_id, s.name));
    return map;
  }, [suppliers]);

  const breakdownByProduct = useMemo(() => {
    const map = new Map<number, ProductSupplierBreakdown[]>();
    pairs.forEach((pair) => {
      if (!pair.stock || pair.stock <= 0) return;
      const entries = map.get(pair.product_id) ?? [];
      entries.push({
        supplier_id: pair.supplier_id,
        supplier_name: supplierNames.get(pair.supplier_id) ?? `Supplier #${pair.supplier_id}`,
        stock: pair.stock,
      });
      map.set(pair.product_id, entries);
    });
    map.forEach((entries) => entries.sort((a, b) => b.stock - a.stock));
    return map;
  }, [pairs, supplierNames]);

  if (data.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
        <EmptyState
          icon={<HiOutlineShoppingBag size={26} />}
          title={emptyMessage ?? "No products to show"}
          description={
            type === "edit"
              ? "Create a product to start filling your inventory."
              : "No products match your search."
          }
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 min-[1920px]:grid-cols-4">
      {data.map((p) => (
        <ProductCard
          key={p.product_id}
          product={p}
          type={type}
          supplierBreakdown={breakdownByProduct.get(p.product_id)}
        />
      ))}
    </div>
  );
};
