import { Link } from "react-router-dom";
import { useContext, useEffect, useMemo, useState } from "react";
import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    Info,
    PiggyBank,
    TrendingDown,
    TrendingUp,
    Wallet
} from "lucide-react";

import { DataContext } from "../context/DataContext";
import { useBudgets } from "../hooks/useBudgets";
import { useCategories } from "../hooks/useCategories";
import { useFormatters } from "../hooks/useFormatters";

import {
    getDashboardMonthSummary,
    getPreviousMonthComparison,
    getRecentMonthTransactions,
    getRollingSixMonthTrend
} from "../utils/dashboardCalculations";
import {
    formatMonthLabel,
    getCurrentMonthKey,
    isValidMonthKey,
    shiftMonthKey
} from "../utils/date";

import CategoryBudgetRow from "../components/budgets/CategoryBudgetRow";
import IncomeExpenseChart from "../components/charts/IncomeExpenseBarChart";
import DashboardStatCard from "../components/dashboard/DashboardStatCard";
import EmptyState from "../components/transactions/EmptyState";
import RecentTransactionsRow from "../components/transactions/RecentTransactionsRow";

const Dashboard = () => {
    const { transactionArr } = useContext(DataContext);
    const { categories } = useCategories();
    const { budgetsState, ensureMonthInitialized } = useBudgets();
    const { formatCurrency, formatDate } = useFormatters();

    const [currentDate] = useState(() => Date.now());
    const currentMonth = getCurrentMonthKey();
    const [selectedMonth, setSelectedMonth] = useState(currentMonth);

    useEffect(() => {
        ensureMonthInitialized(selectedMonth);
    }, [selectedMonth, ensureMonthInitialized]);

    const summary = useMemo(
        () =>
            getDashboardMonthSummary(
                selectedMonth,
                transactionArr,
                categories,
                budgetsState
            ),
        [selectedMonth, transactionArr, categories, budgetsState]
    );

    const comparison = useMemo(
        () => getPreviousMonthComparison(selectedMonth, transactionArr),
        [selectedMonth, transactionArr]
    );

    const sixMonthTrend = useMemo(
        () => getRollingSixMonthTrend(selectedMonth, transactionArr),
        [selectedMonth, transactionArr]
    );

    const recentTransactions = useMemo(
        () => getRecentMonthTransactions(selectedMonth, transactionArr, 5),
        [selectedMonth, transactionArr]
    );

    const displayedBudgetItems = useMemo(() => {
        const items = [...summary.budgetSummary.budgetedItems];
        items.sort((a, b) => {
            const aOver = a.status === "over" ? 1 : 0;
            const bOver = b.status === "over" ? 1 : 0;
            if (aOver !== bOver) {
                return bOver - aOver;
            }
            if (b.usagePercentage !== a.usagePercentage) {
                return b.usagePercentage - a.usagePercentage;
            }
            return a.remaining - b.remaining;
        });
        return items.slice(0, 5);
    }, [summary.budgetSummary.budgetedItems]);

    const unbudgetedWithSpending = useMemo(
        () => summary.budgetSummary.unbudgetedItems.filter((item) => item.spent > 0),
        [summary.budgetSummary.unbudgetedItems]
    );

    const allocationBarWidth = summary.budgetAllocationPercentage !== null
        ? Math.min(Math.max(summary.budgetAllocationPercentage, 0), 100)
        : summary.totalPlannedBudget > 0
          ? 100
          : 0;

    const formatComparisonSummary = (metric) => {
        if (!metric.hasPreviousData) {
            return metric.message;
        }
        const sign = metric.percentageChange > 0 ? "+" : "";
        return `${sign}${metric.percentageChange.toFixed(1)}% vs last month`;
    };

    return (
        <div className="space-y-8">
            <section className="flex flex-wrap justify-between items-start gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-ink">
                        Welcome to FinTrack!
                    </h1>
                    <p className="text-muted">
                        Monthly overview for {formatMonthLabel(selectedMonth)}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1 bg-surface border border-line rounded-lg p-1 shadow-sm">
                        <button
                            type="button"
                            onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
                            aria-label="Previous month"
                            className="p-2 rounded-md text-muted hover:bg-elevated cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        >
                            <ChevronLeft size={18} />
                        </button>
                        <input
                            type="month"
                            aria-label="Select dashboard month"
                            value={selectedMonth}
                            onChange={(e) => {
                                if (isValidMonthKey(e.target.value)) {
                                    setSelectedMonth(e.target.value);
                                }
                            }}
                            className="px-2 py-1 text-sm font-semibold text-ink bg-transparent rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        />
                        <button
                            type="button"
                            onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
                            aria-label="Next month"
                            className="p-2 rounded-md text-muted hover:bg-elevated cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>

                    {selectedMonth !== currentMonth && (
                        <button
                            type="button"
                            onClick={() => setSelectedMonth(currentMonth)}
                            className="px-3 py-2 rounded-lg text-sm font-semibold border border-line bg-surface text-ink hover:bg-elevated cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        >
                            Current Month
                        </button>
                    )}

                    <div className="bg-surface px-3 py-2 border border-line shadow-sm rounded-lg">
                        <p className="text-sm font-semibold text-ink">
                            {formatDate(currentDate)}
                        </p>
                    </div>
                </div>
            </section>

            <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                <DashboardStatCard
                    icon={TrendingUp}
                    title="Total Income"
                    value={formatCurrency(summary.totalIncome)}
                    description={formatComparisonSummary(comparison.income)}
                    iconbg="bg-mint"
                    iconColor="text-forest dark:text-emerald-brand"
                />
                <DashboardStatCard
                    icon={TrendingDown}
                    title="Total Expenses"
                    value={formatCurrency(summary.totalExpenses)}
                    description={formatComparisonSummary(comparison.expense)}
                    iconbg="bg-red-100 dark:bg-red-950/50"
                    iconColor="text-red-600 dark:text-red-400"
                />
                <DashboardStatCard
                    icon={Wallet}
                    title="Available Balance"
                    value={formatCurrency(summary.availableBalance)}
                    description="Income minus all actual expenses"
                    iconbg={summary.availableBalance < 0 ? "bg-red-100 dark:bg-red-950/50" : "bg-mint"}
                    iconColor={
                        summary.availableBalance < 0
                            ? "text-red-600 dark:text-red-400"
                            : "text-forest dark:text-emerald-brand"
                    }
                />
                <DashboardStatCard
                    icon={PiggyBank}
                    title="Budget Remaining"
                    value={formatCurrency(summary.budgetRemaining)}
                    description={
                        summary.budgetSummary.budgetedItems.length > 0
                            ? "Planned budgets minus budgeted spend"
                            : "No budgets set for this month"
                    }
                    iconbg={summary.budgetRemaining < 0 ? "bg-red-100 dark:bg-red-950/50" : "bg-mint"}
                    iconColor={
                        summary.budgetRemaining < 0
                            ? "text-red-600 dark:text-red-400"
                            : "text-forest dark:text-emerald-brand"
                    }
                />
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-surface p-6 rounded-xl border border-line shadow-sm space-y-4 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold text-ink">
                                Budget Allocation
                            </h2>
                            <p className="text-sm text-muted">
                                Share of monthly income allocated to planned expense budgets
                            </p>
                        </div>
                        <span
                            className={`text-xl font-bold ${
                                summary.budgetsExceedIncome
                                    ? "text-amber-600 dark:text-amber-400"
                                    : "text-forest dark:text-emerald-brand"
                            }`}
                        >
                            {summary.budgetAllocationPercentage !== null
                                ? `${summary.budgetAllocationPercentage.toFixed(1)}%`
                                : "No income"}
                        </span>
                    </div>

                    <div className="h-3 bg-[#E7F2EC] dark:bg-elevated rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all ${
                                summary.budgetsExceedIncome ? "bg-amber-500" : "bg-emerald-brand"
                            }`}
                            style={{ width: `${allocationBarWidth}%` }}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-muted">Planned Budgets</p>
                            <p className="font-semibold text-ink">
                                {formatCurrency(summary.totalPlannedBudget)}
                            </p>
                        </div>
                        <div>
                            <p className="text-muted">Monthly Income</p>
                            <p className="font-semibold text-ink">
                                {formatCurrency(summary.totalIncome)}
                            </p>
                        </div>
                    </div>

                    {summary.budgetsExceedIncome && (
                        <div className="p-3 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 flex items-start gap-2.5 text-sm text-amber-800 dark:text-amber-200">
                            <Info size={18} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                            <span>
                                Your planned budgets exceed your monthly income.
                            </span>
                        </div>
                    )}
                </div>

                <div className="bg-surface p-6 rounded-xl border border-line shadow-sm space-y-4 min-w-0">
                    <div>
                        <h2 className="text-lg font-semibold text-ink">
                            Previous-Month Comparison
                        </h2>
                        <p className="text-sm text-muted">
                            {formatMonthLabel(selectedMonth)} compared to{" "}
                            {formatMonthLabel(comparison.previousMonthKey)}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl border border-line bg-elevated/50 space-y-1">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                                Income Change
                            </p>
                            {comparison.income.hasPreviousData ? (
                                <>
                                    <div className="flex items-center gap-1.5">
                                        {comparison.income.delta >= 0 ? (
                                            <ArrowUpRight className="text-forest dark:text-emerald-brand" size={18} />
                                        ) : (
                                            <ArrowDownRight className="text-red-600 dark:text-red-400" size={18} />
                                        )}
                                        <span
                                            className={`text-lg font-bold ${
                                                comparison.income.delta >= 0
                                                    ? "text-forest dark:text-emerald-brand"
                                                    : "text-red-600 dark:text-red-400"
                                            }`}
                                        >
                                            {comparison.income.percentageChange > 0 ? "+" : ""}
                                            {comparison.income.percentageChange.toFixed(1)}%
                                        </span>
                                    </div>
                                    <p className="text-xs text-muted">
                                        {comparison.income.delta >= 0 ? "+" : "-"}
                                        {formatCurrency(Math.abs(comparison.income.delta))} vs{" "}
                                        {formatCurrency(comparison.income.previous)}
                                    </p>
                                </>
                            ) : (
                                <p className="text-sm text-muted pt-1">
                                    {comparison.income.message}
                                </p>
                            )}
                        </div>

                        <div className="p-4 rounded-xl border border-line bg-elevated/50 space-y-1">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                                Expense Change
                            </p>
                            {comparison.expense.hasPreviousData ? (
                                <>
                                    <div className="flex items-center gap-1.5">
                                        {comparison.expense.delta <= 0 ? (
                                            <ArrowDownRight className="text-forest dark:text-emerald-brand" size={18} />
                                        ) : (
                                            <ArrowUpRight className="text-red-600 dark:text-red-400" size={18} />
                                        )}
                                        <span
                                            className={`text-lg font-bold ${
                                                comparison.expense.delta <= 0
                                                    ? "text-forest dark:text-emerald-brand"
                                                    : "text-red-600 dark:text-red-400"
                                            }`}
                                        >
                                            {comparison.expense.percentageChange > 0 ? "+" : ""}
                                            {comparison.expense.percentageChange.toFixed(1)}%
                                        </span>
                                    </div>
                                    <p className="text-xs text-muted">
                                        {comparison.expense.delta >= 0 ? "+" : "-"}
                                        {formatCurrency(Math.abs(comparison.expense.delta))} vs{" "}
                                        {formatCurrency(comparison.expense.previous)}
                                    </p>
                                </>
                            ) : (
                                <p className="text-sm text-muted pt-1">
                                    {comparison.expense.message}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-surface p-6 rounded-xl border border-line shadow-sm space-y-4 min-w-0">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-semibold text-ink">
                            Budget Progress
                        </h2>
                        <p className="text-sm text-muted">
                            Planned limits vs actual spending in {formatMonthLabel(selectedMonth)}
                        </p>
                    </div>
                    <Link
                        to="/budgets"
                        className="text-sm font-semibold text-forest dark:text-emerald-brand hover:underline shrink-0"
                    >
                        View All Budgets →
                    </Link>
                </div>

                {(summary.budgetSummary.overBudgetItems.length > 0 ||
                    summary.budgetSummary.nearLimitItems.length > 0) && (
                    <div className="p-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
                        <AlertTriangle size={16} className="shrink-0" />
                        <span>
                            {summary.budgetSummary.overBudgetItems.length} over budget •{" "}
                            {summary.budgetSummary.nearLimitItems.length} near limit
                        </span>
                    </div>
                )}

                {summary.budgetSummary.budgetedItems.length === 0 ? (
                    <EmptyState
                        message={`No category budgets set for ${formatMonthLabel(selectedMonth)}.`}
                    />
                ) : (
                    <div className="space-y-3">
                        {displayedBudgetItems.map((item) => (
                            <CategoryBudgetRow key={item.categoryId} item={item} />
                        ))}
                        {summary.budgetSummary.budgetedItems.length > 5 && (
                            <p className="text-xs text-muted pt-1">
                                Showing top 5 priority categories of {summary.budgetSummary.budgetedItems.length} —{" "}
                                <Link
                                    to="/budgets"
                                    className="text-forest dark:text-emerald-brand hover:underline font-semibold"
                                >
                                    View All Budgets
                                </Link>
                                .
                            </p>
                        )}
                    </div>
                )}

                <div className="p-4 rounded-xl border border-dashed border-line bg-elevated space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-ink">
                            Unbudgeted Expenses (Tracked Separately)
                        </p>
                        <span className="text-sm font-bold text-ink">
                            {formatCurrency(summary.budgetSummary.unbudgetedSpending)}
                        </span>
                    </div>
                    {unbudgetedWithSpending.length === 0 ? (
                        <p className="text-xs text-muted">
                            No unbudgeted spending in {formatMonthLabel(selectedMonth)}.
                        </p>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {unbudgetedWithSpending.map((item) => (
                                <span
                                    key={item.categoryId}
                                    className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-surface border border-line text-ink"
                                >
                                    <span
                                        className="w-2 h-2 rounded-full"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <span>
                                        {item.categoryName}
                                        {item.isArchived ? " (Archived)" : ""}
                                    </span>
                                    <span className="font-semibold">
                                        {formatCurrency(item.spent)}
                                    </span>
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section className="bg-surface p-6 rounded-xl border border-line shadow-sm space-y-3 min-w-0">
                <div>
                    <h2 className="text-xl font-semibold text-ink">
                        Six-Month Financial Trend
                    </h2>
                    <p className="text-sm text-muted">
                        Monthly income and expenses ending {formatMonthLabel(selectedMonth)}
                    </p>
                </div>
                <div className="bg-surface p-4 rounded-xl border border-line">
                    <IncomeExpenseChart data={sixMonthTrend} />
                </div>
            </section>

            <section className="bg-surface p-6 border border-line rounded-xl shadow-sm space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-semibold text-ink">
                        Recent Transactions — {formatMonthLabel(selectedMonth)}
                    </h2>
                    <Link
                        to="/transactions"
                        className="text-sm font-semibold text-forest dark:text-emerald-brand hover:underline"
                    >
                        View All Transactions →
                    </Link>
                </div>

                {recentTransactions.length === 0 ? (
                    <EmptyState
                        message={`No transactions recorded in ${formatMonthLabel(selectedMonth)}.`}
                    />
                ) : (
                    <div className="bg-elevated/40 rounded-xl py-4 px-4 sm:px-6 border border-line">
                        <div className="flex justify-between text-ink font-semibold pb-2 text-sm">
                            <p>Description</p>
                            <p>Category</p>
                            <p>Amount</p>
                        </div>
                        {recentTransactions.map((transaction) => (
                            <RecentTransactionsRow
                                key={transaction.id}
                                transaction={transaction}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Dashboard;
