export interface PricedProduct {
  price: number;
  discount?: number | null;
  final_price?: number | null;
}

const clampDiscount = (discount: unknown): number => {
  const value = Number(discount ?? 0);
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(value, 0), 100);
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

  return Math.max(0, finalPrice);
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
    return Number.isFinite(fallback) ? Math.max(0, fallback) : 0;
  }

  return computeFinalPrice(price, product.discount);
};
