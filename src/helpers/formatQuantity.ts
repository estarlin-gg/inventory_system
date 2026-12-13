export const formatQuantity = (value: number): string => {
  if (!Number.isFinite(value)) return "0";

  const rounded = Math.round(value * 100) / 100;

  return Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toLocaleString("es-DO", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
};
