import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatCurrency } from "../../helpers/formatCurrency";
import { useAppTheme } from "../../context/AppThemeContext";

interface BarProps {
  data: { name: string; total: number }[];
}

export default function AnalyticsBarChart({ data }: BarProps) {
  const { isDark } = useAppTheme();
  const axisColor = isDark ? "#64748b" : "#94a3b8";
  const gridColor = isDark ? "#1e293b" : "#e2e8f0";

  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 10,
            right: 10,
            left: 0,
            bottom: 5,
          }}
        >
          <CartesianGrid
            strokeDasharray="4 4"
            stroke={gridColor}
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            dy={8}
          />
          <YAxis
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={70}
            tickFormatter={(value) => formatCurrency(Number(value))}
          />
          <Tooltip
            cursor={{ fill: isDark ? "rgba(255,255,255,0.04)" : "#f1f5f9" }}
            contentStyle={{
              background: isDark ? "#1f2937" : "#ffffff",
              border: `1px solid ${gridColor}`,
              borderRadius: 8,
              fontSize: 12,
              color: isDark ? "#e5e7eb" : "#111827",
            }}
            formatter={(value) => [formatCurrency(Number(value)), "Ingresos"]}
          />
          <Bar dataKey="total" fill="#2563eb" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
