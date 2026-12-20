import { useMemo } from "react";
import { HiExclamationCircle } from "react-icons/hi";
import { getPriceBreakdown } from "../../helpers/productPricing";
import {
  buildSupplierCostMap,
  getProductUnitCost,
  getSupplierUnitCost,
} from "../../helpers/supplierCost";
import { formatCurrency } from "../../helpers/formatCurrency";
import { useInvestmentQuery } from "../../queries/useInvestmentQuery";
import { useProductSupplierPairsQuery } from "../../queries/useProductSupplierPairsQuery";
import { useSupplierQuery } from "../../queries/useSupplierQuery";

interface ProductPricingPreviewProps {
  price: number;
  discount: number;
  fallbackCost: number;
  productId?: number;
}

const formatMargin = (value: number) =>
  `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;

export const ProductPricingPreview = ({
  price,
  discount,
  fallbackCost,
  productId,
}: ProductPricingPreviewProps) => {
  const { data: pairs = [] } = useProductSupplierPairsQuery();
  const { suppliersQuery } = useSupplierQuery();
  const { investmentsQuery } = useInvestmentQuery();

  const supplierCosts = useMemo(
    () => buildSupplierCostMap(investmentsQuery.data ?? []),
    [investmentsQuery.data]
  );

  const supplierNames = useMemo(() => {
    const map = new Map<number, string>();
    (suppliersQuery.data ?? []).forEach((supplier) => {
      map.set(supplier.supplier_id, supplier.name);
    });
    return map;
  }, [suppliersQuery.data]);

  const linkedSupplierIds = useMemo(
    () =>
      pairs
        .filter((pair) => pair.product_id === productId)
        .map((pair) => pair.supplier_id),
    [pairs, productId]
  );

  const hasSupplierCosts =
    productId !== undefined &&
    linkedSupplierIds.some((supplierId) =>
      supplierCosts.has(`${productId}:${supplierId}`)
    );

  const unitCost = hasSupplierCosts
    ? getProductUnitCost(supplierCosts, productId as number, fallbackCost)
    : fallbackCost;
  const breakdown = getPriceBreakdown({ price, discount }, unitCost);

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/40">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        Pricing summary
      </p>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-gray-500 dark:text-gray-400">List price</dt>
          <dd className="font-semibold text-gray-900 dark:text-white">
            {formatCurrency(breakdown.listPrice)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500 dark:text-gray-400">Discount</dt>
          <dd className="font-semibold text-gray-900 dark:text-white">
            {breakdown.discountPct}%
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500 dark:text-gray-400">Charged price</dt>
          <dd className="font-semibold text-gray-900 dark:text-white">
            {formatCurrency(breakdown.unitPrice)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500 dark:text-gray-400">
            {hasSupplierCosts ? "Supplier cost (avg)" : "Product cost"}
          </dt>
          <dd className="font-semibold text-gray-900 dark:text-white">
            {formatCurrency(breakdown.unitCost)}
          </dd>
        </div>
      </dl>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-200 pt-3 dark:border-gray-700">
        <span className="text-sm text-gray-600 dark:text-gray-300">Margin</span>
        <span
          className={`text-sm font-bold ${
            breakdown.margin >= 0
              ? "text-emerald-600 dark:text-emerald-300"
              : "text-rose-600 dark:text-rose-300"
          }`}
        >
          {formatCurrency(breakdown.margin)} ({formatMargin(breakdown.marginPct)})
        </span>
        {breakdown.isBelowCost && (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
            <HiExclamationCircle size={12} />
            Selling below cost
          </span>
        )}
      </div>

      {hasSupplierCosts && linkedSupplierIds.length > 0 && (
        <div className="mt-3 space-y-1 border-t border-gray-200 pt-3 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Per supplier margin at this discount
          </p>
          {linkedSupplierIds.map((supplierId) => {
            const cost = getSupplierUnitCost(
              supplierCosts,
              productId as number,
              supplierId,
              fallbackCost
            );
            const supplierBreakdown = getPriceBreakdown(
              { price, discount },
              cost
            );
            return (
              <div
                key={supplierId}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <span className="truncate text-gray-600 dark:text-gray-300">
                  {supplierNames.get(supplierId) ?? `Supplier #${supplierId}`}
                </span>
                <span
                  className={`shrink-0 font-semibold ${
                    supplierBreakdown.margin >= 0
                      ? "text-emerald-600 dark:text-emerald-300"
                      : "text-rose-600 dark:text-rose-300"
                  }`}
                >
                  {formatCurrency(supplierBreakdown.margin)} (
                  {formatMargin(supplierBreakdown.marginPct)})
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
