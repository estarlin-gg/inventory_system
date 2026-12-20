import { Investment } from "../models/investment";

export interface SupplierCost {
  unitCost: number;
  totalCost: number;
  quantity: number;
}

export type SupplierCostMap = Map<string, SupplierCost>;

export const supplierCostKey = (productId: number, supplierId: number): string =>
  `${productId}:${supplierId}`;

/**
 * Investments hold the actual price paid per supplier. A product can be
 * supplied by several providers at different costs, so a single
 * `products.cost` is not enough to calculate real margins.
 */
export const buildSupplierCostMap = (
  investments: Investment[]
): SupplierCostMap => {
  const map: SupplierCostMap = new Map();

  investments.forEach((investment) => {
    const key = supplierCostKey(investment.product_id, investment.supplier_id);
    const quantity = Number(investment.quantity) || 0;
    const totalCost =
      Number(investment.total_cost) ||
      quantity * (Number(investment.unit_cost) || 0);
    const current = map.get(key) ?? { unitCost: 0, totalCost: 0, quantity: 0 };

    current.quantity += quantity;
    current.totalCost += totalCost;
    map.set(key, current);
  });

  map.forEach((value, key) => {
    map.set(key, {
      ...value,
      unitCost: value.quantity > 0 ? value.totalCost / value.quantity : 0,
    });
  });

  return map;
};

export const getSupplierUnitCost = (
  map: SupplierCostMap,
  productId: number,
  supplierId: number,
  fallback = 0
): number => map.get(supplierCostKey(productId, supplierId))?.unitCost ?? fallback;

/** Weighted average cost of a product across all its suppliers. */
export const getProductUnitCost = (
  map: SupplierCostMap,
  productId: number,
  fallback = 0
): number => {
  const prefix = `${productId}:`;
  let totalCost = 0;
  let quantity = 0;

  map.forEach((value, key) => {
    if (!key.startsWith(prefix)) return;
    totalCost += value.totalCost;
    quantity += value.quantity;
  });

  return quantity > 0 ? totalCost / quantity : fallback;
};
