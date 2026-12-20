import { useMemo } from "react";
import { useStore } from "../store/store";
import { Mode, Period, Range } from "../models/analytic";
import { useSupplierQuery } from "../queries/useSupplierQuery";
import { useInvestmentQuery } from "../queries/useInvestmentQuery";
import { productService } from "../services/productService";
import {
  buildSupplierCostMap,
  getSupplierUnitCost,
} from "../helpers/supplierCost";
import { useQuery } from "@tanstack/react-query";
import {
  isSameDay,
  isSameWeek,
  isSameMonth,
  isSameYear,
} from "date-fns";
import { allocateIntegerQuantity } from "../helpers/stockAllocation";

export interface SupplierAnalytics {
  supplier_id: number;
  supplier_name: string;
  totalInvestment: number;
  totalRevenue: number;
  profit: number;
  productsBought: number;
  totalUnits: number;
  inventoryInvestment: number;
  totalStock: number;
  profitMargin: number;
}

export const useSupplierAnalytics = (
  period: Period,
  mode?: Mode,
  options?: {
    month?: number;
    year?: number;
    range?: Range;
  }
) => {
  const sales = useStore((s) => s.sales);
  const products = useStore((s) => s.products);
  const { suppliersQuery } = useSupplierQuery();
  const { investmentsQuery } = useInvestmentQuery();
  const suppliers = useMemo(() => suppliersQuery.data ?? [], [suppliersQuery.data]);
  const supplierCosts = useMemo(
    () => buildSupplierCostMap(investmentsQuery.data ?? []),
    [investmentsQuery.data]
  );

  const pairsQuery = useQuery({
    queryKey: ["productSupplierPairs"],
    queryFn: () => productService.getAllProductSupplierPairs(),
    staleTime: 0,
  });
  const pairs = useMemo(() => pairsQuery.data ?? [], [pairsQuery.data]);

  const productToSuppliers = useMemo(() => {
    const map = new Map<
      number,
      { supplier_id: number; stock: number }[]
    >();
    pairs.forEach((p) => {
      const links = map.get(p.product_id) ?? [];
      links.push({
        supplier_id: p.supplier_id,
        stock: Math.max(0, Number(p.stock) || 0),
      });
      map.set(p.product_id, links);
    });
    return map;
  }, [pairs]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const today = new Date();

  const filteredSales = useMemo(() => {
    switch (mode) {
      case "period":
        switch (period) {
          case "day":
            return sales.filter((s) =>
              isSameDay(new Date(s.created_at), today)
            );
          case "week":
            return sales.filter((s) =>
              isSameWeek(new Date(s.created_at), today)
            );
          case "month":
            return sales.filter((s) =>
              isSameMonth(new Date(s.created_at), today)
            );
          case "year":
            return sales.filter((s) =>
              isSameYear(new Date(s.created_at), today)
            );
        }
        return sales;

      case "monthly":
        if (options?.month != null && options?.year != null) {
          return sales.filter((s) => {
            const d = new Date(s.created_at);
            return (
              d.getMonth() === options.month && d.getFullYear() === options.year
            );
          });
        }
        return [];

      case "yearly":
        if (options?.year != null) {
          return sales.filter(
            (s) => new Date(s.created_at).getFullYear() === options.year
          );
        }
        return [];

      case "range":
        if (options?.range) {
          const { startDate, endDate } = options.range;
          return sales.filter((s) => {
            const d = new Date(s.created_at);
            return d >= startDate && d <= endDate;
          });
        }
        return [];

      default:
        return sales;
    }
  }, [mode, period, sales, options, today]);

  const supplierAnalytics: SupplierAnalytics[] = useMemo(() => {
    const productCostMap = new Map<number, number>();
    products.forEach((p) => productCostMap.set(p.product_id, p.cost ?? 0));

    const supplierNameMap = new Map<number, string>();
    suppliers.forEach((s) => supplierNameMap.set(s.supplier_id, s.name));

    const map: Record<
      number,
      {
        totalInvestment: number;
        totalRevenue: number;
        productsSet: Set<number>;
        totalUnits: number;
        inventoryInvestment: number;
        totalStock: number;
      }
    > = {};

    const ensureSupplier = (supplierId: number) => {
      if (!map[supplierId]) {
        map[supplierId] = {
          totalInvestment: 0,
          totalRevenue: 0,
          productsSet: new Set(),
          totalUnits: 0,
          inventoryInvestment: 0,
          totalStock: 0,
        };
      }
      return map[supplierId];
    };

    // El stock del producto se reparte entre sus proveedores según el stock
    // de cada vínculo. Antes se sumaba el stock completo a cada proveedor y
    // con varios proveedores el inventario se multiplicaba.
    products.forEach((p) => {
      const links = productToSuppliers.get(p.product_id);
      if (!links || links.length === 0) return;

      const stockedShares = allocateIntegerQuantity(
        p.stock,
        links.map((link) => link.stock)
      );

      links.forEach((link, index) => {
        const entry = ensureSupplier(link.supplier_id);
        const stock = stockedShares[index] ?? 0;
        const unitCost = getSupplierUnitCost(
          supplierCosts,
          p.product_id,
          link.supplier_id,
          p.cost ?? 0
        );
        entry.inventoryInvestment += unitCost * stock;
        entry.totalStock += stock;
        entry.productsSet.add(p.product_id);
      });
    });

    // Las ventas también se reparten: cada unidad vendida se atribuye a un
    // solo proveedor, nunca a todos a la vez.
    filteredSales.forEach((sale) => {
      sale.sale_products.forEach((sp) => {
        const links = productToSuppliers.get(sp.product_id);
        if (!links || links.length === 0) return;

        const soldShares = allocateIntegerQuantity(
          sp.quantity,
          links.map((link) => link.stock)
        );

        const saleCost = Number(sp.cost ?? 0);
        const currentCost = productCostMap.get(sp.product_id) ?? 0;
        const fallbackCost = saleCost > 0 ? saleCost : currentCost;
        // Sale prices already include the discount applied in the cart.
        const unitRevenue = Number(sp.price) || 0;

        links.forEach((link, index) => {
          const quantity = soldShares[index] ?? 0;
          if (quantity <= 0) return;

          const entry = ensureSupplier(link.supplier_id);
          const unitCost = getSupplierUnitCost(
            supplierCosts,
            sp.product_id,
            link.supplier_id,
            fallbackCost
          );
          entry.totalInvestment += unitCost * quantity;
          entry.totalRevenue += unitRevenue * quantity;
          entry.productsSet.add(sp.product_id);
          entry.totalUnits += quantity;
        });
      });
    });

    return Object.entries(map)
      .map(([id, data]) => ({
        supplier_id: Number(id),
        supplier_name: supplierNameMap.get(Number(id)) ?? "Desconocido",
        totalInvestment: data.totalInvestment,
        totalRevenue: data.totalRevenue,
        profit: data.totalRevenue - data.totalInvestment,
        profitMargin:
          data.totalRevenue > 0
            ? ((data.totalRevenue - data.totalInvestment) / data.totalRevenue) * 100
            : 0,
        productsBought: data.productsSet.size,
        totalUnits: data.totalUnits,
        inventoryInvestment: data.inventoryInvestment,
        totalStock: data.totalStock,
      }))
      .sort((a, b) => b.inventoryInvestment - a.inventoryInvestment);
  }, [filteredSales, products, suppliers, productToSuppliers, supplierCosts]);

  const totalInvestment = supplierAnalytics.reduce(
    (sum, s) => sum + s.totalInvestment,
    0
  );
  const totalRevenue = supplierAnalytics.reduce(
    (sum, s) => sum + s.totalRevenue,
    0
  );
  const totalProfit = totalRevenue - totalInvestment;
  const totalInventoryInvestment = supplierAnalytics.reduce(
    (sum, s) => sum + s.inventoryInvestment,
    0
  );

  return {
    filteredSales,
    supplierAnalytics,
    totalInvestment,
    totalRevenue,
    totalProfit,
    totalInventoryInvestment,
  };
};
