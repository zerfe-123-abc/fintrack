import { calculateMonthlyAverageIncomeExpense, calculateSavingsRate, getHighestCategory } from "../utils/calculations";
import { DataContext } from "../context/DataContext";
import { useFormatters } from "../hooks/useFormatters";
import { useContext } from "react";
import {
    DollarSign,
    Wallet,
    TrendingUp,
    PieChart,
    TrendingDown,
    PiggyBank,
    Calendar,
    Layers
} from "lucide-react";

import ChartEmptyState from "../components/charts/ChartEmptyState";

import { getMonthlyIncomeExpense } from "../utils/dataTransformations";
import { getTransactionsByCategory } from "../utils/dataTransformations";
import { getLargestTransaction, getExpensiveMonth, getBestSavingMonth } from "../utils/calculations";

import InsightCard from "../components/analytics/InsightCard";
import AnalyticsCard from "../components/analytics/AnalyticsCard";
import IncomeExpenseLineChart from "../components/charts/IncomeExpenseLineChart";
import ExpenseByCategoryChart from "../components/charts/ExpenseByCategoryChart";
import ExpenseCategoryList from "../components/analytics/ExpenseCategoryList";




const Analysis = () => {
    const { formatCurrency } = useFormatters()

    const { transactionArr } = useContext(DataContext);
    const averageIncome = calculateMonthlyAverageIncomeExpense(transactionArr, "income");
    const averageExpense = calculateMonthlyAverageIncomeExpense(transactionArr, "expense")

    const savingRate = calculateSavingsRate(transactionArr)
    const highestExpense = getHighestCategory(transactionArr, "expense");

    const lineChartdata = getMonthlyIncomeExpense(transactionArr);
    const expensePieChartData = getTransactionsByCategory(transactionArr, "expense");

    const largestExpense = getLargestTransaction(transactionArr, "expense");
    const largestIncome = getLargestTransaction(transactionArr, "income");
    const expensiveMonth = getExpensiveMonth(transactionArr);
    const bestSavingMonth = getBestSavingMonth(transactionArr)
    return (
        <div className="space-y-8">
            <section>
                <h1 className="text-3xl font-semibold dark:text-gray-100">Analytics</h1>
                <p className=" dark:text-gray-400 text-gray-500">Track your spending habits</p>
            </section>
            <section className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-sm border dark:border-gray-700 border-gray-100">
                <h2 className="font-bold text-gray-900 dark:text-gray-100 mb-4">Over View</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6
           ">

                    <AnalyticsCard
                        icon={DollarSign}
                        title="Average Income"
                        value={formatCurrency(averageIncome)}
                        description="Per month"
                        bgcolor="bg-green-100"
                        color="text-green-600"
                    />

                    <AnalyticsCard
                        icon={Wallet}
                        title="Average Expense"
                        value={formatCurrency(averageExpense)}
                        description="Per month"
                        bgcolor="bg-red-100"
                        color="text-red-600"
                    />

                    <AnalyticsCard
                        icon={TrendingUp}
                        title="Saving Rate"
                        value={`${savingRate.toFixed(1)}%`}
                        description="Income kept after expenses"
                        bgcolor="bg-blue-100"
                        color="text-blue-600"
                    />

                    <AnalyticsCard
                        icon={PieChart}
                        title="Top Category"
                        value={highestExpense?.category ?? "No data"}
                        description={highestExpense ? formatCurrency(highestExpense.amount) : ""}
                        bgcolor="bg-orange-100"
                        color="text-orange-600"
                    />
                </div>

            </section>
            <section className="space-y-4 bg-white dark:bg-gray-900 p-4 border dark:border-gray-700 border-gray-100 shadow-sm rounded-lg">
                <h2 className="font-bold text-gray-900 dark:text-gray-100 mb-4">
                    Finantial Insights
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Discover important patterns in your finances
                </p>
                <div className="
        grid 
        grid-cols-1 
        md:grid-cols-2 
        gap-6
    ">
                    <InsightCard
                        icon={TrendingDown}
                        title="Largest Expense"
                        label={largestExpense?.title ?? "No data"}
                        value={
                            largestExpense
                                ? formatCurrency(largestExpense.amount)
                                : "$0"
                        }
                        description="Your biggest single expense"
                        iconBg="bg-red-100"
                        iconColor="text-red-600"
                    />
                    <InsightCard
                        icon={DollarSign}
                        title="Largest Income"
                        label={largestIncome?.title ?? "No data"}
                        value={
                            largestIncome
                                ? formatCurrency(largestIncome.amount)
                                : "$0"
                        }
                        description="Your biggest income source"
                        iconBg="bg-green-100"
                        iconColor="text-green-600"
                    />
                    <InsightCard
                        icon={Calendar}
                        title="Most Expensive Month"
                        label={expensiveMonth?.month ?? "No data"}
                        value={
                            expensiveMonth
                                ? formatCurrency(expensiveMonth.expense)
                                : "$0"
                        }
                        description="Highest spending month"
                        iconBg="bg-orange-100"
                        iconColor="text-orange-600"
                    />
                    <InsightCard
                        icon={PiggyBank}
                        title="Best Saving Month"
                        label={bestSavingMonth?.month ?? "No data"}
                        value={
                            bestSavingMonth
                                ? formatCurrency(bestSavingMonth.saving)
                                : "$0"
                        }
                        description="Month with highest savings"
                        iconBg="bg-blue-100"
                        iconColor="text-blue-600"
                    />
                </div>
            </section>
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                <div className="lg:col-span-2
                    bg-white
                    dark:bg-gray-900
                    rounded-xl
                    border 
                    border-gray-100
                    dark:border-gray-700
                    shadow-sm
                    p-6">
                    <h2 className="text-lg font-semibold dark:text-gray-100 mb-4">
                        Income vs Expense Trend
                    </h2>
                    <p className="
                    text-sm 
                    text-gray-500
                    dark:text-gray-400
                    mb-3
                    ">
                        Track how your money changes over time.
                    </p>
                    {lineChartdata.length === 0 ? (
                        <ChartEmptyState
                            title="No financial trends yet"

                            message="Add transactions over time to see your income and expense trends."
                            icon={TrendingUp}
                        />
                    ) : (
                        <IncomeExpenseLineChart data={lineChartdata} />
                    )}
                </div>


                <div className="
                    bg-white
                    dark:bg-gray-900
                    rounded-xl
                    border border-gray-100
                    dark:border-gray-700
                    shadow-sm
                    p-6
                    ">

                    <h2 className="text-lg font-semibold dark:text-gray-100 mb-4">
                        Expense Distribution
                    </h2>
                    <p className="
                    text-sm 
                    text-gray-500
                    dark:text-gray-400
                    mb-2">
                        See where most of your money goes
                    </p>
                    {expensePieChartData.length === 0 ? (
                        <ChartEmptyState
                            title="No spending breakdown available"

                            message="Add expense transactions to see your spending distribution."
                            icon={PieChart}
                        />
                    ) : (
                        <ExpenseByCategoryChart
                            data={expensePieChartData}
                        />
                    )}

                </div>
            </section>
            <section className="bg-white
                dark:bg-gray-900
                p-4 border
                border-gray-100 
                dark:border-gray-700
                shadow-sm 
                rounded-lg">
                <h2 className="text-lg font-semibold dark:text-gray-100 mb-4">Expense Breakdown</h2>
                <p className="
                    text-sm 
                    text-gray-500
                    dark:text-gray-400
                    mb-2">See how your spending is distributed</p>
                <div className="
                    bg-white
                    dark:bg-gray-900
                    rounded-xl
                    border border-gray-100
                    dark:border-gray-700
                    shadow-sm
                    p-6">
                    {expensePieChartData.length === 0 ? (
                        <ChartEmptyState
                            title="No category data available"
                            message="Add expense transactions to see your spending by category."
                            icon={Layers}
                        />
                    ) : (
                        <ExpenseCategoryList data={expensePieChartData} />
                    )}
                </div>

            </section>
        </div>
    )
}
export default Analysis;