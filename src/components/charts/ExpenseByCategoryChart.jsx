import {
  PieChart,
  Pie,
  Tooltip,
  Cell,
  Legend,
  ResponsiveContainer
} from "recharts";
import CustomTooltip from "./CustomTooltip";
import { getCategoryColor } from "../analytics/categoryColors";
import { usePreferences } from "../../hooks/usePreferences";
import { useCategories } from "../../hooks/useCategories";
import { useFormatters } from "../../hooks/useFormatters";

function ExpenseByCategoryChart({ data }) {
  const { preferenceData } = usePreferences();
  const { categories } = useCategories();
  const { formatCurrency } = useFormatters();
  const isDark = preferenceData.theme === "dark";

  return (
    <ResponsiveContainer width="100%" height={340}>
      <PieChart>
        <Pie
          data={data}
          dataKey="percentage"
          nameKey="category"
          cx="50%"
          cy="45%"
          outerRadius={95}
          stroke={isDark ? "#12332F" : "#FFFFFF"}
        >
          {data.map((portion) => (
            <Cell
              key={portion.categoryId || portion.category}
              fill={portion.color || getCategoryColor(portion.categoryId || portion.category, categories)}
            />
          ))}
        </Pie>
        <Legend
          iconType="circle"
          wrapperStyle={{
            color: isDark ? "#E5F4EE" : "#183B35",
            fontSize: "12px",
            paddingTop: "8px"
          }}
          formatter={(value, entry) =>
            entry?.payload?.amount != null
              ? `${value} (${formatCurrency(entry.payload.amount)})`
              : value
          }
        />
        <Tooltip content={CustomTooltip} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export default ExpenseByCategoryChart;
