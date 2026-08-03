import { Link } from "react-router-dom";
import { DataContext } from "../context/DataContext";
import { useFormatters } from "../hooks/useFormatters";
import { useContext } from "react";

import {
    Wallet,
    TrendingDown,
    TrendingUp,
    Receipt,

    BarChart3,
    

} from "lucide-react";

import ChartEmptyState from "../components/charts/ChartEmptyState";
import EmptyState from "../components/transactions/EmptyState";
import RecentTransactionsRow from "../components/transactions/RecentTransactionsRow";



import { calculateIncome } from "../utils/calculations";
import { calculateExpense } from "../utils/calculations";
import { calculateBalance } from "../utils/calculations";

import { getMonthlyIncomeExpense } from "../utils/dataTransformations";

import IncomeExpenseChart from "../components/charts/IncomeExpenseBarChart";
import DashboardStatCard from "../components/dashboard/DashboardStatCard";


const Dashboard = () => {
    const { transactionArr } = useContext(DataContext);

    const { formatCurrency, formatDate } = useFormatters();


    const income = formatCurrency(calculateIncome(transactionArr))
    const expense = formatCurrency(calculateExpense(transactionArr));
    const balance = formatCurrency(calculateBalance(transactionArr));
    const totalTransactions = transactionArr.length;

    const chartData = getMonthlyIncomeExpense(transactionArr)

    const recentTransactions = [...transactionArr].
        sort((a, b) =>
            new Date(b.date) - new Date(a.date)
        ).slice(0, 5);


    return (
        <div className="space-y-8">
            <section className="flex justify-between items-start">
                <div >
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Welcome to FinTrack!</h1>
                    <p className="text-gray-500 dark:text-gray-400">Here's a quick overview of your finances. </p>
                </div>
                <div className="bg-white dark:bg-gray-900 p-2 border border-gray-100 dark:border-gray-700 shadow-lg rounded-lg">
                    <p className="font-semibold dark:text-gray-100">{formatDate(Date.now())}</p>
                </div>

            </section>
            <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                <DashboardStatCard
                    icon={Wallet}
                    title='Current Balance'
                    value={balance}
                    description="Your net balance"
                    iconbg="bg-green-100"
                    iconColor="text-green-600"
                />
                <DashboardStatCard
                    icon={TrendingUp}
                    title="Total Income"
                    value={income}
                    description="Sum of all income"
                    iconbg="bg-blue-100"
                    iconColor="text-blue-600"
                />
                <DashboardStatCard
                    icon={TrendingDown}
                    title="Total Expense"
                    value={expense}
                    description="Sum of all expense"
                    iconbg="bg-red-100"
                    iconColor="text-red-600"
                />
                <DashboardStatCard
                    icon={Receipt}
                    title="Transactions"
                    value={totalTransactions}
                    description="Total transactions"
                    iconbg="bg-orange-100"
                    iconColor="text-orange-600"
                />
            </section>
            <section className="bg-white dark:bg-gray-900 p-6 rounded-lg border border-gray-100 dark:border-gray-700">
                <h2 className="text-xl font-semibold mb-3 dark:text-gray-100">Quick Income Vs Expense Summary</h2>
                <p className="text-gray-400 mb-3 dark:text-gray-300">Monthly comparison of earnings and spending</p>
                <div className="bg-white dark:bg-gray-900 p-4 rounded-lg border border-gray-100 dark:border-gray-700 shadow">
                    {chartData.length === 0 ? (
                        <ChartEmptyState
                            title="No monthly financial data yet"

                            message="Add transactions to compare your income and expenses across months."
                            icon={BarChart3}
                        />
                    ) : (
                        <IncomeExpenseChart data={chartData} />
                    )}
                </div>
            </section>
            <section className="bg-white dark:bg-gray-900 p-6 border border-gray-100 dark:border-gray-700 rounded-lg">
                <div className="flex justify-between ">
                    <h2 className="text-xl font-semibold mb-4 dark:text-gray-100">Recent Transactions</h2>
                    <Link to="/transactions" className="text-blue-500 dark:text-blue-400">View All Transcations →</Link>
                </div>

                {
                    transactionArr.length === 0 ? (
                        <EmptyState message="No transactions yet." />
                    ) : (
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow py-4 px-6">
                            <div className="flex justify-between text-gray-900 dark:text-gray-100 font-semibold pb-2">
                                <p>Description</p>
                                <p>Category</p>
                                <p>Amount</p>
                            </div>
                            {recentTransactions.map(transaction => (
                                <RecentTransactionsRow
                                    key={transaction.id}
                                    transaction={transaction}
                                />
                            ))}
                        </div>
                    )
                }
            </section>

        </div>
    )
}
export default Dashboard;