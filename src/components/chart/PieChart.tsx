import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import { useAppTheme } from "../../context/AppThemeContext";
import { categoricalColors } from "./chartColors";

interface AnalyticsPieChartProps {
  data: { name: string; value: number }[];
  height?: number;
  colors?: string[];
}

export const AnalyticsPieChart = ({
  data,
  height = 340,
  colors = categoricalColors,
}: AnalyticsPieChartProps) => {
  const { isDark } = useAppTheme();
  const total = data.reduce((acc, d) => acc + d.value, 0);

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <PieChart>
          <Tooltip
            contentStyle={{
              background: isDark ? "#1f2937" : "#ffffff",
              border: `1px solid ${isDark ? "#1e293b" : "#e2e8f0"}`,
              borderRadius: 8,
              fontSize: 12,
              color: isDark ? "#e5e7eb" : "#111827",
            }}
            formatter={(value, _name, props) => {
              const percent = ((value as number) / total) * 100;
              return [
                `${value} unidades (${percent.toFixed(1)}%)`,
                props.payload.name,
              ];
            }}
          />

          <Pie
            data={data}
            dataKey="value"
            outerRadius="78%"
            innerRadius="48%"
            paddingAngle={2}
            stroke={isDark ? "#1f2937" : "#ffffff"}
            strokeWidth={2}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={colors[i % colors.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnalyticsPieChart;
