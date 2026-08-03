import{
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

const IncomeExpenseLineChart= ({data})=>{
    const {formatCurrency} = useFormatters();
    const {preferenceData} = usePreferences();

    const isDark = preferenceData.theme === "dark";
    return(
    
        <ResponsiveContainer width="100%" height={320} className="dark:bg-gray-900">

            <LineChart data={data}>

               <XAxis dataKey="month"
                stroke={isDark ? "#d5deee" :"#374151"}
               ></XAxis>

               <YAxis 
               stroke={isDark ? "#d5deee" :"#374151"}
               tickFormatter={(value)=>`${formatCurrency(value/1000)}k`} />

               <Line 
               dataKey="income" 
               type="monotone"
               name="Income"
               stroke="#16a34a"
               strokeWidth={3}
               dot={false}

               />
               <Line 
               dataKey="expense"
               type="monotone"
               name="Expense"
               stroke="#dc2626"
               strokeWidth={3}
               dot={false}
                />

               <Tooltip content={<CustomTooltip formatter = "toNumber"/>}/>

               <CartesianGrid 
               stroke={isDark ? "#374151" : "#e5e7eb"}
               strokeDasharray="3 3"/>

               <Legend />

            </LineChart>

        </ResponsiveContainer>
    
    )
}
export default IncomeExpenseLineChart;