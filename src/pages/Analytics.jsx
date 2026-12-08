import { useContext, useMemo, useState } from "react";
import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    Calendar,
    DollarSign,
    Layers,
    PieChart,
    Scale,
    TrendingDown,
    TrendingUp,
    Wallet
} from "lucide-react";

import { DataContext } from "../context/DataContext";
import { useBudgets } from "../hooks/useBudgets";
import { useCategories } from "../hooks/useCategories";
import { useFormatters } from "../hooks/useFormatters";
import {
    ANALYTICS_PERIOD_OPTIONS,
    calculateAnalyticsReport,
    resolveAnalyticsPeriod
} from "../utils/analyticsCalculations";

import AnalyticsCard from "../components/analytics/AnalyticsCard";
import ExpenseCategoryList from "../components/analytics/ExpenseCategoryList";
import InsightCard from "../components/analytics/InsightCard";
import ChartEmptyState from "../components/charts/ChartEmptyState";
import ExpenseByCategoryChart from "../components/charts/ExpenseByCategoryChart";
import IncomeExpenseLineChart from "../components/charts/IncomeExpenseLineChart";

const STATUS_BADGES = {
    under: {
        label: "Under budget",
        classes: "bg-mint text-forest dark:text-emerald-brand"
    },
    near: {
        label: "Near limit",
        classes: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
    },
    over: {
        label: "Over budget",
        classes: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
    }
};

const Analysis = () => {
    const { transactionArr } = useContext(DataContext);
    const { categories } = useCategories();
    const { budgetsState } = useBudgets();
    const { formatCurrency } = useFormatters();

    const [periodType, setPeriodType] = useState("last6");
    const [customStart, setCustomStart] = useState("");
    const [customEnd, setCustomEnd] = useState("");

    const period = useMemo(
        () =>
            resolveAnalyticsPeriod(periodType, {
                customStart,
                customEnd,
                transactions: transactionArr
            }),
        [periodType, customStart, customEnd, transactionArr]
    );

    const report = useMemo(
        () =>
            calculateAnalyticsReport(
                period,
                transactionArr,
                categories,
                budgetsState
            ),
        [period, transactionArr, categories, budgetsState]
    );

    const renderComparisonCard = (title, metric, favorableWhenUp = true) => {
        if (!metric) {
            return null;
        }

        if (!metric.hasPreviousData) {
            return (
                <div className="p-4 rounded-xl border border-line bg-elevated/40 space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                        {title}
                    </p>
                    <p className="text-sm text-muted pt-1">
                        {metric.message}
                    </p>
                </div>
            );
        }

        const isPositiveDelta = metric.delta >= 0;
        const isFavorable = favorableWhenUp ? isPositiveDelta : metric.delta <= 0;
        const deltaPrefix = metric.delta >= 0 ? "+" : "-";

        return (
            <div className="p-4 rounded-xl border border-line bg-elevated/40 space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {title}
                </p>
                <div className="flex items-center gap-1.5">
                    {isPositiveDelta ? (
                        <ArrowUpRight
                            size={18}
                            className={
                                isFavorable
                                    ? "text-forest dark:text-emerald-brand"
                                    : "text-red-600 dark:text-red-400"
                            }
                        />
                    ) : (
                        <ArrowDownRight
                            size={18}
                            className={
                                isFavorable
                                    ? "text-forest dark:text-emerald-brand"
                                    : "text-red-600 dark:text-red-400"
                            }
                        />
                    )}
                    {metric.percentageChange !== null ? (
                        <span
                            className={`text-lg font-bold ${
                                isFavorable
                                    ? "text-forest dark:text-emerald-brand"
                                    : "text-red-600 dark:text-red-400"
                            }`}
                        >
                            {metric.percentageChange > 0 ? "+" : ""}
                            {metric.percentageChange.toFixed(1)}%
                        </span>
                    ) : (
                        <span className="text-sm font-semibold text-ink">
                            {deltaPrefix}
                            {formatCurrency(Math.abs(metric.delta))}
                        </span>
                    )}
                </div>
                <p className="text-xs text-muted">
                    {metric.percentageChange !== null
                        ? `${deltaPrefix}${formatCurrency(Math.abs(metric.delta))} vs ${formatCurrency(metric.previous)}`
                        : `${metric.message} (Previous: ${formatCurrency(metric.previous)})`}
                </p>
            </div>
        );
    };

    return (
        <div className="space-y-8">
            <section className="flex flex-wrap justify-between items-start gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-ink">Analytics</h1>
                    <p className="text-muted">
                        {period.isValid
                            ? `Financial breakdown for ${period.label}`
                            : "Select a valid date range to inspect analytics"}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <select
                        aria-label="Select analytics period"
                        value={periodType}
                        onChange={(e) => setPeriodType(e.target.value)}
                        className="border border-line bg-surface text-ink rounded-lg px-3 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest"
                    >
                        {ANALYTICS_PERIOD_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>

                    {periodType === "custom" && (
                        <div className="flex flex-wrap items-center gap-2">
                            <input
                                type="date"
                                aria-label="Start date"
                                value={customStart}
                                onChange={(e) => setCustomStart(e.target.value)}
                                className="border border-line bg-surface text-ink rounded-lg px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest"
                            />
                            <span className="text-sm text-muted">to</span>
                            <input
                                type="date"
                                aria-label="End date"
                                value={customEnd}
                                onChange={(e) => setCustomEnd(e.target.value)}
                                className="border border-line bg-surface text-ink rounded-lg px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest"
                            />
                        </div>
                    )}
                </div>
            </section>

            {!period.isValid || !report ? (
                <section className="p-6 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 flex items-center gap-3 text-amber-800 dark:text-amber-200">
                    <AlertTriangle size={20} className="shrink-0" />
                    <p className="text-sm font-medium">{period.error}</p>
                </section>
            ) : (
                <>
                    <section className="bg-surface p-6 rounded-xl shadow-sm border border-line">
                        <h2 className="text-lg font-semibold text-ink mb-4">
                            Financial Overview
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                            <AnalyticsCard
                                icon={TrendingUp}
                                title="Total Income"
                                value={formatCurrency(report.totalIncome)}
                                description={`${report.monthCount} ${
                                    report.monthCount === 1 ? "month" : "months"
                                } in period`}
                                bgcolor="bg-mint"
                                color="text-forest dark:text-emerald-brand"
                            />
                            <AnalyticsCard
                                icon={TrendingDown}
                                title="Total Expenses"
                                value={formatCurrency(report.totalExpenses)}
                                description="Includes all categories"
                                bgcolor="bg-red-100 dark:bg-red-950/50"
                                color="text-red-600 dark:text-red-400"
                            />
                            <AnalyticsCard
                                icon={Scale}
                                title="Net Cash Flow"
                                value={formatCurrency(report.netCashFlow)}
                                description="Total income minus expenses"
                                bgcolor={report.netCashFlow < 0 ? "bg-red-100 dark:bg-red-950/50" : "bg-mint"}
                                color={
                                    report.netCashFlow < 0
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-forest dark:text-emerald-brand"
                                }
                            />
                            <AnalyticsCard
                                icon={Wallet}
                                title="Avg Monthly Expenses"
                                value={formatCurrency(report.averageMonthlyExpenses)}
                                description={
                                    report.monthCount > 0
                                        ? `Across all ${report.monthCount} calendar ${
                                              report.monthCount === 1 ? "month" : "months"
                                          }`
                                        : "No months in range"
                                }
                                bgcolor="bg-amber-100 dark:bg-amber-950/50"
                                color="text-amber-700 dark:text-amber-300"
                            />
                        </div>
                    </section>

                    <section className="bg-surface p-6 rounded-xl border border-line shadow-sm space-y-4">
                        <div>
                            <h2 className="text-lg font-semibold text-ink">
                                Period Comparison
                            </h2>
                            <p className="text-sm text-muted">
                                {report.periodComparison
                                    ? `Comparing ${period.label} against ${report.periodComparison.previousLabel}`
                                    : "Comparison is unavailable for All time."}
                            </p>
                        </div>

                        {report.periodComparison && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {renderComparisonCard(
                                    "Income Change",
                                    report.periodComparison.income,
                                    true
                                )}
                                {renderComparisonCard(
                                    "Expense Change",
                                    report.periodComparison.expenses,
                                    false
                                )}
                                {renderComparisonCard(
                                    "Net Cash Flow Change",
                                    report.periodComparison.netCashFlow,
                                    true
                                )}
                            </div>
                        )}
                    </section>

                    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 bg-surface rounded-xl border border-line shadow-sm p-6 min-w-0">
                            <h2 className="text-lg font-semibold text-ink mb-1">
                                Financial Trends
                            </h2>
                            <p className="text-sm text-muted mb-4">
                                Monthly income, expenses, and net cash flow ({period.label})
                            </p>
                            {report.trendSeries.length === 0 ? (
                                <ChartEmptyState
                                    title="No financial trends yet"
                                    message="Add transactions to view monthly income, expenses, and net cash flow."
                                    icon={TrendingUp}
                                />
                            ) : (
                                <IncomeExpenseLineChart data={report.trendSeries} />
                            )}
                        </div>

                        <div className="bg-surface rounded-xl border border-line shadow-sm p-6 min-w-0">
                            <h2 className="text-lg font-semibold text-ink mb-1">
                                Expense Distribution
                            </h2>
                            <p className="text-sm text-muted mb-4">
                                Share of spending by category
                            </p>
                            {report.expenseBreakdown.length === 0 ? (
                                <ChartEmptyState
                                    title="No spending breakdown available"
                                    message="No expense transactions recorded in this period."
                                    icon={PieChart}
                                />
                            ) : (
                                <ExpenseByCategoryChart data={report.expenseBreakdown} />
                            )}
                        </div>
                    </section>

                    <section className="bg-surface p-6 border border-line shadow-sm rounded-xl space-y-5 min-w-0">
                        <div>
                            <h2 className="text-lg font-semibold text-ink">
                                Cash-Flow Analysis &amp; Highlights
                            </h2>
                            <p className="text-sm text-muted">
                                Monthly cash-flow distribution across {report.monthCount}{" "}
                                {report.monthCount === 1 ? "month" : "months"} (months with no
                                transactions count as zero cash flow)
                            </p>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            <div className="p-4 rounded-xl border border-line bg-elevated/40">
                                <p className="text-xs text-muted">
                                    Total Net Cash Flow
                                </p>
                                <p className="text-lg font-bold text-ink mt-1">
                                    {formatCurrency(report.netCashFlow)}
                                </p>
                            </div>
                            <div className="p-4 rounded-xl border border-line bg-elevated/40">
                                <p className="text-xs text-muted">
                                    Avg Monthly Income
                                </p>
                                <p className="text-lg font-bold text-ink mt-1">
                                    {formatCurrency(report.averageMonthlyIncome)}
                                </p>
                            </div>
                            <div className="p-4 rounded-xl border border-line bg-elevated/40">
                                <p className="text-xs text-muted">
                                    Avg Monthly Expenses
                                </p>
                                <p className="text-lg font-bold text-ink mt-1">
                                    {formatCurrency(report.averageMonthlyExpenses)}
                                </p>
                            </div>
                            <div className="p-4 rounded-xl border border-line bg-elevated/40">
                                <p className="text-xs text-muted">
                                    Positive Cash-Flow Months
                                </p>
                                <p className="text-lg font-bold text-forest dark:text-emerald-brand mt-1">
                                    {report.positiveMonthsCount}
                                </p>
                            </div>
                            <div className="p-4 rounded-xl border border-line bg-elevated/40">
                                <p className="text-xs text-muted">
                                    Negative Cash-Flow Months
                                </p>
                                <p className="text-lg font-bold text-red-600 dark:text-red-400 mt-1">
                                    {report.negativeMonthsCount}
                                </p>
                            </div>
                            <div className="p-4 rounded-xl border border-line bg-elevated/40">
                                <p className="text-xs text-muted">
                                    Zero Cash-Flow Months
                                </p>
                                <p className="text-lg font-bold text-muted mt-1">
                                    {report.zeroMonthsCount}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <InsightCard
                                icon={TrendingDown}
                                title="Largest Expense"
                                label={report.highlights.largestExpense?.title ?? "No expenses in period"}
                                value={
                                    report.highlights.largestExpense
                                        ? formatCurrency(report.highlights.largestExpense.amount)
                                        : "—"
                                }
                                description="Biggest single expense transaction"
                                iconBg="bg-red-100 dark:bg-red-950/50"
                                iconColor="text-red-600 dark:text-red-400"
                            />
                            <InsightCard
                                icon={DollarSign}
                                title="Largest Income"
                                label={report.highlights.largestIncome?.title ?? "No income in period"}
                                value={
                                    report.highlights.largestIncome
                                        ? formatCurrency(report.highlights.largestIncome.amount)
                                        : "—"
                                }
                                description="Biggest single income transaction"
                                iconBg="bg-mint"
                                iconColor="text-forest dark:text-emerald-brand"
                            />
                            <InsightCard
                                icon={Calendar}
                                title="Highest Spending Month"
                                label={
                                    report.highlights.mostExpensiveMonth?.month ?? "No expenses in period"
                                }
                                value={
                                    report.highlights.mostExpensiveMonth
                                        ? formatCurrency(report.highlights.mostExpensiveMonth.expense)
                                        : "—"
                                }
                                description="Month with highest total spending"
                                iconBg="bg-amber-100 dark:bg-amber-950/50"
                                iconColor="text-amber-700 dark:text-amber-300"
                            />
                            <InsightCard
                                icon={Scale}
                                title="Best Cash-Flow Month"
                                label={
                                    report.highlights.bestCashFlowMonth?.month ?? "No activity in period"
                                }
                                value={
                                    report.highlights.bestCashFlowMonth
                                        ? formatCurrency(report.highlights.bestCashFlowMonth.netCashFlow)
                                        : "—"
                                }
                                description="Month with highest net cash flow"
                                iconBg="bg-elevated"
                                iconColor="text-teal-deep dark:text-emerald-brand"
                            />
                        </div>
                    </section>

                    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-surface p-6 border border-line shadow-sm rounded-xl space-y-4 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <h2 className="text-lg font-semibold text-ink">
                                        Expense Analysis
                                    </h2>
                                    <p className="text-sm text-muted">
                                        Top category:{" "}
                                        <span className="font-semibold text-ink">
                                            {report.highlights.highestExpenseCategory
                                                ? `${report.highlights.highestExpenseCategory.category} (${formatCurrency(
                                                      report.highlights.highestExpenseCategory.amount
                                                  )})`
                                                : "No expenses in period"}
                                        </span>
                                    </p>
                                </div>
                            </div>

                            {report.expenseBreakdown.length === 0 ? (
                                <ChartEmptyState
                                    title="No expense category data"
                                    message="Add expense transactions in this period to view category totals."
                                    icon={Layers}
                                />
                            ) : (
                                <ExpenseCategoryList data={report.expenseBreakdown} />
                            )}
                        </div>

                        <div className="bg-surface p-6 border border-line shadow-sm rounded-xl space-y-4 min-w-0">
                            <div>
                                <h2 className="text-lg font-semibold text-ink">
                                    Income Analysis
                                </h2>
                                <p className="text-sm text-muted">
                                    Top source:{" "}
                                    <span className="font-semibold text-ink">
                                        {report.highlights.highestIncomeCategory
                                            ? `${report.highlights.highestIncomeCategory.category} (${formatCurrency(
                                                  report.highlights.highestIncomeCategory.amount
                                              )})`
                                            : "No income in period"}
                                    </span>
                                </p>
                            </div>

                            {report.incomeBreakdown.length === 0 ? (
                                <ChartEmptyState
                                    title="No income source data"
                                    message="Add income transactions in this period to see income distribution."
                                    icon={DollarSign}
                                />
                            ) : (
                                <ExpenseCategoryList data={report.incomeBreakdown} />
                            )}
                        </div>
                    </section>

                    <section className="bg-surface p-6 border border-line shadow-sm rounded-xl space-y-5 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-semibold text-ink">
                                    Budget vs Actual Spending
                                </h2>
                                <p className="text-sm text-muted">
                                    Aggregated across budgeted months in {period.label}; unbudgeted
                                    spending is tracked separately
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-4 text-sm">
                                <div>
                                    <span className="text-muted">Planned: </span>
                                    <span className="font-semibold text-ink">
                                        {formatCurrency(report.budgetVsActual.totalPlannedBudget)}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted">Budgeted Spend: </span>
                                    <span className="font-semibold text-ink">
                                        {formatCurrency(report.budgetVsActual.totalBudgetedSpending)}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted">Unbudgeted Spend: </span>
                                    <span className="font-semibold text-teal-deep dark:text-emerald-brand">
                                        {formatCurrency(
                                            report.budgetVsActual.totalUnbudgetedSpending
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {report.budgetVsActual.items.length === 0 ? (
                            <p className="text-sm text-muted">
                                No category budgets were set for the months in this period.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-elevated border-b border-line text-xs uppercase text-muted">
                                        <tr>
                                            <th className="px-4 py-3">Category</th>
                                            <th className="px-4 py-3">Planned Budget</th>
                                            <th className="px-4 py-3">Actual Spending</th>
                                            <th className="px-4 py-3">Remaining</th>
                                            <th className="px-4 py-3">Used</th>
                                            <th className="px-4 py-3">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {report.budgetVsActual.items.map((item) => {
                                            const badge =
                                                STATUS_BADGES[item.status] ?? STATUS_BADGES.under;
                                            return (
                                                <tr
                                                    key={item.categoryId}
                                                    className="border-b border-line hover:bg-elevated/60 transition-colors"
                                                >
                                                    <td className="px-4 py-3 font-medium text-ink">
                                                        <div className="flex items-center gap-2">
                                                            <span
                                                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                                                style={{
                                                                    backgroundColor: item.color
                                                                }}
                                                            />
                                                            <span>{item.categoryName}</span>
                                                            {item.isArchived && (
                                                                <span className="text-xs px-1.5 py-0.5 rounded bg-elevated text-muted border border-line shrink-0">
                                                                    Archived
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-ink whitespace-nowrap">
                                                        {formatCurrency(item.plannedBudget)}
                                                    </td>
                                                    <td className="px-4 py-3 text-ink whitespace-nowrap">
                                                        {formatCurrency(item.actualSpending)}
                                                    </td>
                                                    <td
                                                        className={`px-4 py-3 font-semibold whitespace-nowrap ${
                                                            item.remaining < 0
                                                                ? "text-red-600 dark:text-red-400"
                                                                : "text-forest dark:text-emerald-brand"
                                                        }`}
                                                    >
                                                        {formatCurrency(item.remaining)}
                                                    </td>
                                                    <td className="px-4 py-3 text-ink whitespace-nowrap">
                                                        {item.usagePercentage.toFixed(1)}%
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap">
                                                        <span
                                                            className={`text-xs px-2 py-0.5 rounded-full font-semibold ${badge.classes}`}
                                                        >
                                                            {badge.label}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {report.budgetVsActual.unbudgetedItems.length > 0 && (
                            <div className="p-4 rounded-xl border border-dashed border-line bg-elevated space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-sm font-semibold text-ink">
                                        Unbudgeted Expenses (No Budget Set)
                                    </p>
                                    <span className="text-sm font-bold text-ink">
                                        {formatCurrency(
                                            report.budgetVsActual.totalUnbudgetedSpending
                                        )}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {report.budgetVsActual.unbudgetedItems.map((item) => (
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
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
};

export default Analysis;
