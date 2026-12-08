import {
    Bar,
    BarChart,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from "recharts";
import { usePreferences } from "../../hooks/usePreferences";
import CustomTooltip from "./CustomTooltip";
import { useFormatters } from "../../hooks/useFormatters";

const IncomeExpenseChart = ({ data }) => {
    const { formatCurrency } = useFormatters();
    const { preferenceData } = usePreferences();

    const isDark = preferenceData.theme === "dark";
    const axisStroke = isDark ? "#A3BDB2" : "#647C73";
    const gridStroke = isDark ? "#285047" : "#DCEAE3";
    const legendColor = isDark ? "#E5F4EE" : "#183B35";

    return (
        <ResponsiveContainer width="100%" height={350}>
            <BarChart data={data} barCategoryGap="30%">
                <XAxis dataKey="month" stroke={axisStroke} />
                <YAxis
                    tickFormatter={(value) =>
                        Math.abs(value) >= 1000
                            ? `${formatCurrency(value / 1000)}k`
                            : formatCurrency(value)
                    }
                    stroke={axisStroke}
                />
                <Bar
                    dataKey="income"
                    name="Income"
                    fill={isDark ? "#24C77A" : "#08765C"}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                />
                <Bar
                    dataKey="expense"
                    name="Expense"
                    fill={isDark ? "#F87171" : "#DC2626"}
                    radius={[4, 4, 0, 0]}
                    barSize={30}
                    maxBarSize={40}
                />
                <Tooltip
                    cursor={false}
                    content={<CustomTooltip formatter="toNumber" />}
                />
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <Legend wrapperStyle={{ color: legendColor }} />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default IncomeExpenseChart;
