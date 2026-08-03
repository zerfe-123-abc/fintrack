import {
    Bar,
    BarChart,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from "recharts"
import { usePreferences } from "../../hooks/usePreferences";
import CustomTooltip from "./CustomTooltip";
import { useFormatters } from "../../hooks/useFormatters";

const IncomeExpenseChart = ({ data }) => {
    const {formatCurrency} = useFormatters();
    const {preferenceData} = usePreferences();

    const isDark = preferenceData.theme === "dark";
    return (


            <ResponsiveContainer className="dark:bg-gray-900" width="100%" height={350}>
                <BarChart data={data}
                barCategoryGap="30%"
                
                >
                    <XAxis dataKey="month" 
                       stroke={isDark ? "#d5deee" :"#374151"}
                    />
                    <YAxis 
                    tickFormatter={(value)=>`${formatCurrency(value/1000)}k`}
                     stroke={isDark ? "#d5deee" :"#374151"}/>
                    <Bar dataKey="income"
                         fill="#0ea947" 
                         radius={[4,4,0,0]}
                         maxBarSize={40}/>
                    <Bar dataKey="expense"
                    fill="#b21010"
                    radius={[4,4,0,0]} 
                    barSize={30}
                    maxBarSize={40}/>
                    <Tooltip 
                    cursor={false}
                    content={<CustomTooltip formatter="toNumber"/>}/>
                    <CartesianGrid
                    
                    strokeDasharray="3 3" 
                    stroke={isDark ? "#374151" : "#e5e7eb"}
                    
                    />
                    <Legend wrapperStyle={{
                        color : isDark ? "#f3f4f6" :"#111827"
                    }}/>
                </BarChart>
            </ResponsiveContainer>

   
    )
}
export default IncomeExpenseChart;