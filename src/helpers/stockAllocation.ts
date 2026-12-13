/**
 * Reparte una cantidad entera entre varias "porciones" según sus pesos.
 * Se usa para descontar stock de proveedores cuando un producto está
 * vinculado a más de uno, sin descontar dos veces la misma venta.
 */
export const allocateIntegerQuantity = (
  quantity: number,
  weights: number[]
): number[] => {
  const total = Math.max(0, Math.floor(quantity));

  if (weights.length === 0) return [];
  if (total === 0) return weights.map(() => 0);

  const sanitized = weights.map((weight) =>
    Number.isFinite(weight) && weight > 0 ? weight : 0
  );
  const sum = sanitized.reduce((acc, weight) => acc + weight, 0);

  const effectiveWeights =
    sum > 0 ? sanitized : sanitized.map(() => 1);
  const effectiveSum = sum > 0 ? sum : effectiveWeights.length;

  const rawShares = effectiveWeights.map(
    (weight) => (weight / effectiveSum) * total
  );
  const allocations = rawShares.map(Math.floor);

  const remainder =
    total - allocations.reduce((acc, value) => acc + value, 0);

  const byRemainder = rawShares
    .map((share, index) => ({
      index,
      fraction: share - Math.floor(share),
    }))
    .sort(
      (a, b) =>
        b.fraction - a.fraction || a.index - b.index
    );

  for (let i = 0; i < remainder; i += 1) {
    allocations[byRemainder[i % byRemainder.length].index] += 1;
  }

  return allocations;
};
