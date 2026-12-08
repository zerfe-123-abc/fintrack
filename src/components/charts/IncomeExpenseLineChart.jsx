import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend
} from "recharts";
import CustomTooltip from "./CustomTooltip";
import { useFormatters } from "../../hooks/useFormatters";
import { usePreferences } from "../../hooks/usePreferences";

const IncomeExpenseLineChart = ({ data }) => {
    const { formatCurrency } = useFormatters();
    const { preferenceData } = usePreferences();

    const isDark = preferenceData.theme === "dark";
    const axisStroke = isDark ? "#A3BDB2" : "#647C73";
    const gridStroke = isDark ? "#285047" : "#DCEAE3";
    const legendColor = isDark ? "#E5F4EE" : "#183B35";

    return (
        <ResponsiveContainer width="100%" height={320}>
            <LineChart data={data}>
                <XAxis dataKey="month" stroke={axisStroke} />
                <YAxis
                    stroke={axisStroke}
                    tickFormatter={(value) =>
                        Math.abs(value) >= 1000
                            ? `${formatCurrency(value / 1000)}k`
                            : formatCurrency(value)
                    }
                />
                <Line
                    dataKey="income"
                    type="monotone"
                    name="Income"
                    stroke={isDark ? "#24C77A" : "#08765C"}
                    strokeWidth={3}
                    dot={false}
                />
                <Line
                    dataKey="expense"
                    type="monotone"
                    name="Expense"
                    stroke={isDark ? "#F87171" : "#DC2626"}
                    strokeWidth={3}
                    dot={false}
                />
                <Line
                    dataKey="netCashFlow"
                    type="monotone"
                    name="Net Cash Flow"
                    stroke={isDark ? "#5EEAD4" : "#064E49"}
                    strokeWidth={2.5}
                    dot={false}
                />
                <Tooltip content={<CustomTooltip formatter="toNumber" />} />
                <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" />
                <Legend wrapperStyle={{ color: legendColor }} />
            </LineChart>
        </ResponsiveContainer>
    );
};

export default IncomeExpenseLineChart;
