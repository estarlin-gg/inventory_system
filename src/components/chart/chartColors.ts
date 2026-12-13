// Paleta categórica para gráficos: colores distintos y fáciles de diferenciar.
export const categoricalColors = [
  "#3b82f6", // azul
  "#10b981", // esmeralda
  "#f59e0b", // ámbar
  "#f43f5e", // rosa
  "#8b5cf6", // violeta
  "#06b6d4", // cian
  "#f97316", // naranja
  "#ec4899", // fucsia
  "#84cc16", // lima
  "#14b8a6", // turquesa
  "#6366f1", // índigo
  "#64748b", // gris azulado
];

export const getChartColor = (index: number) =>
  categoricalColors[index % categoricalColors.length];
