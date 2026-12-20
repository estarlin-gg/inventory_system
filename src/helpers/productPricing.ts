export interface PricedProduct {
  price: number;
  discount?: number | null;
  final_price?: number | null;
}

export const clampDiscount = (discount: unknown): number => {
  const value = Number(discount ?? 0);
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(value, 0), 100);
};

/** Currency values are stored and displayed with cent precision. */
export const roundMoney = (value: number): number => {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

/**
 * Precio final de un producto a partir de su precio de lista y descuento.
 * Es la única fórmula usada por la UI, los servicios y el modo offline para
 * evitar que cada capa calcule un precio distinto.
 */
export const computeFinalPrice = (
  price: number,
  discount?: number | null
): number => {
  const safePrice = Number(price);
  if (!Number.isFinite(safePrice)) return 0;

  const discountPct = clampDiscount(discount);
  const finalPrice =
    discountPct > 0
      ? safePrice - safePrice * (discountPct / 100)
      : safePrice;

  return Math.max(0, roundMoney(finalPrice));
};

/**
 * Precio unitario real de venta: aplica el descuento porcentual sobre `price`.
 * Se calcula en cliente para no depender de que `final_price` venga correcto
 * desde la base de datos.
 */
export const getEffectiveUnitPrice = (product: PricedProduct): number => {
  const price = Number(product.price);

  if (!Number.isFinite(price)) {
    const fallback = Number(product.final_price);
    return Number.isFinite(fallback) ? Math.max(0, roundMoney(fallback)) : 0;
  }

  return computeFinalPrice(price, product.discount);
};

export interface PriceBreakdown {
  listPrice: number;
  discountPct: number;
  unitPrice: number;
  unitCost: number;
  margin: number;
  marginPct: number;
  isBelowCost: boolean;
}

/**
 * Discounted sale price compared with the real acquisition cost.
 * `unitCost` should come from supplier investments when available.
 */
export const getPriceBreakdown = (
  product: PricedProduct,
  unitCost?: number | null
): PriceBreakdown => {
  const price = Number(product.price);
  const unitPrice = getEffectiveUnitPrice(product);
  const cost = Number(unitCost ?? 0);
  const safeCost = Number.isFinite(cost) ? Math.max(0, cost) : 0;
  const margin = roundMoney(unitPrice - safeCost);

  return {
    listPrice: Number.isFinite(price) ? Math.max(0, price) : 0,
    discountPct: clampDiscount(product.discount),
    unitPrice,
    unitCost: roundMoney(safeCost),
    margin,
    marginPct: unitPrice > 0 ? (margin / unitPrice) * 100 : 0,
    isBelowCost: safeCost > 0 && margin < 0,
  };
};
