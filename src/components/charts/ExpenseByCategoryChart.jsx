import {
  PieChart,
  Pie,
  Tooltip,
  Cell,
  Legend,
  ResponsiveContainer
} from "recharts";
import CustomTooltip from "./CustomTooltip";
import { categoryColors } from "../analytics/CategoryColors";
import { usePreferences } from "../../hooks/usePreferences";

function ExpenseByCategoryChart({ data }) {
  const COLORS = categoryColors;
  const {preferenceData} = usePreferences();
  const isDark = preferenceData.theme === "dark";
  return (
    <ResponsiveContainer width="100%" height={300} className="dark:bg-gray-900">
      <PieChart >
        <Pie data={data}
          dataKey="percentage"
          nameKey="category"
          cx="50%"
          cy="50%"
          outerRadius={100}
          stroke={isDark ? "#4b5e7d" : "#e5e7eb"}
        >
          {data.map((portion, index) =>
            <Cell
              key={portion.category}
              fill={COLORS[portion.category]} />
          )}

        </Pie>
        <Legend />
        <Tooltip content={CustomTooltip} />
      </PieChart>
    </ResponsiveContainer>
  )
}
export default ExpenseByCategoryChart;