import { useContext, useEffect, useMemo, useState } from "react";
import {
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    Layers,
    PiggyBank,
    Plus,
    TrendingDown,
    Wallet
} from "lucide-react";
import { DataContext } from "../context/DataContext";
import { useBudgets } from "../hooks/useBudgets";
import { useCategories } from "../hooks/useCategories";
import { useFormatters } from "../hooks/useFormatters";
import { calculateMonthBudgetSummary } from "../utils/budgetCalculations";
import {
    formatMonthLabel,
    getCurrentMonthKey,
    isValidMonthKey,
    shiftMonthKey
} from "../utils/date";
import DashboardStatCard from "../components/dashboard/DashboardStatCard";
import EmptyState from "../components/transactions/EmptyState";
import CategoryBudgetRow from "../components/budgets/CategoryBudgetRow";
import BudgetFormModal from "../components/budgets/BudgetFormModal";
import RemoveBudgetDialog from "../components/budgets/RemoveBudgetDialog";

const Budgets = () => {
    const { transactionArr } = useContext(DataContext);
    const { categories } = useCategories();
    const {
        budgetsState,
        ensureMonthInitialized,
        removeCategoryBudget
    } = useBudgets();
    const { formatCurrency } = useFormatters();

    const currentMonth = getCurrentMonthKey();
    const [selectedMonth, setSelectedMonth] = useState(currentMonth);
    const [modalState, setModalState] = useState(null);
    const [budgetToRemove, setBudgetToRemove] = useState(null);

    useEffect(() => {
        ensureMonthInitialized(selectedMonth);
    }, [selectedMonth, ensureMonthInitialized]);

    const summary = useMemo(
        () =>
            calculateMonthBudgetSummary(
                selectedMonth,
                transactionArr,
                categories,
                budgetsState
            ),
        [selectedMonth, transactionArr, categories, budgetsState]
    );

    const eligibleUnbudgetedActive = useMemo(() => {
        const budgetedIds = new Set(summary.budgetedItems.map((i) => i.categoryId));
        return categories.filter(
            (cat) => cat.type === "expense" && !cat.isArchived && !budgetedIds.has(cat.id)
        );
    }, [categories, summary.budgetedItems]);

    const historicalMonths = useMemo(() => {
        const keys = new Set([
            ...(budgetsState.initializedMonths ?? []),
            ...Object.keys(budgetsState.monthly ?? {})
        ]);
        return Array.from(keys).filter(isValidMonthKey).sort().reverse();
    }, [budgetsState]);

    return (
        <div className="space-y-8">
            <section className="flex flex-wrap justify-between items-start gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-ink">
                        Budgets
                    </h1>
                    <p className="text-muted">
                        Set monthly expense limits and track spending against your plan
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
                            aria-label="Select budget month"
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

                    <button
                        type="button"
                        disabled={eligibleUnbudgetedActive.length === 0}
                        onClick={() =>
                            setModalState({
                                isEditing: false,
                                categoryId: eligibleUnbudgetedActive[0]?.id ?? "",
                                categoryName: "",
                                amount: ""
                            })
                        }
                        className="bg-forest hover:bg-teal-deep text-white dark:bg-emerald-brand dark:hover:bg-[#1FB66F] dark:text-[#062923] disabled:opacity-50 font-semibold text-sm px-4 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                    >
                        <Plus size={18} />
                        Set Budget
                    </button>
                </div>
            </section>

            {historicalMonths.length > 0 && (
                <section className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                        Budget History:
                    </span>
                    {historicalMonths.slice(0, 6).map((monthKey) => (
                        <button
                            key={monthKey}
                            type="button"
                            onClick={() => setSelectedMonth(monthKey)}
                            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand ${
                                selectedMonth === monthKey
                                    ? "bg-forest text-white dark:bg-emerald-brand dark:text-[#062923]"
                                    : "bg-surface border border-line text-muted hover:bg-elevated hover:text-ink"
                            }`}
                        >
                            {formatMonthLabel(monthKey)}
                        </button>
                    ))}
                </section>
            )}

            <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                <DashboardStatCard
                    icon={PiggyBank}
                    title="Total Budget"
                    value={formatCurrency(summary.totalBudget)}
                    description={`${summary.budgetedItems.length} budgeted ${
                        summary.budgetedItems.length === 1 ? "category" : "categories"
                    }`}
                    iconbg="bg-mint"
                    iconColor="text-forest dark:text-emerald-brand"
                />
                <DashboardStatCard
                    icon={TrendingDown}
                    title="Budgeted Spending"
                    value={formatCurrency(summary.budgetedSpending)}
                    description={`${summary.overallPercentage.toFixed(1)}% of total budget`}
                    iconbg="bg-amber-100 dark:bg-amber-950/50"
                    iconColor="text-amber-700 dark:text-amber-300"
                />
                <DashboardStatCard
                    icon={Wallet}
                    title="Remaining Budget"
                    value={formatCurrency(summary.remainingBudget)}
                    description={
                        summary.remainingBudget < 0
                            ? "Budgeted categories exceeded"
                            : "From budgeted categories only"
                    }
                    iconbg={summary.remainingBudget < 0 ? "bg-red-100 dark:bg-red-950/50" : "bg-mint"}
                    iconColor={
                        summary.remainingBudget < 0
                            ? "text-red-600 dark:text-red-400"
                            : "text-forest dark:text-emerald-brand"
                    }
                />
                <DashboardStatCard
                    icon={Layers}
                    title="Unbudgeted Spending"
                    value={formatCurrency(summary.unbudgetedSpending)}
                    description={`Total expenses: ${formatCurrency(summary.totalExpenses)}`}
                    iconbg="bg-elevated"
                    iconColor="text-teal-deep dark:text-muted"
                />
            </section>

            {(summary.overBudgetItems.length > 0 || summary.nearLimitItems.length > 0) && (
                <section className="space-y-3">
                    {summary.overBudgetItems.length > 0 && (
                        <div className="p-4 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 flex items-start gap-3">
                            <AlertTriangle className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" size={20} />
                            <div className="text-sm text-red-800 dark:text-red-200">
                                <p className="font-semibold">
                                    Over-Budget Alert ({formatMonthLabel(selectedMonth)})
                                </p>
                                <p className="mt-0.5">
                                    {summary.overBudgetItems
                                        .map(
                                            (item) =>
                                                `${item.categoryName} exceeded by ${formatCurrency(
                                                    Math.abs(item.remaining)
                                                )}`
                                        )
                                        .join(" • ")}
                                </p>
                            </div>
                        </div>
                    )}

                    {summary.nearLimitItems.length > 0 && (
                        <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 flex items-start gap-3">
                            <AlertTriangle className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" size={20} />
                            <div className="text-sm text-amber-800 dark:text-amber-200">
                                <p className="font-semibold">Near Budget Limit</p>
                                <p className="mt-0.5">
                                    {summary.nearLimitItems
                                        .map(
                                            (item) =>
                                                `${item.categoryName} (${item.usagePercentage.toFixed(
                                                    1
                                                )}% used)`
                                        )
                                        .join(" • ")}
                                </p>
                            </div>
                        </div>
                    )}
                </section>
            )}

            <section className="bg-surface p-6 rounded-xl border border-line shadow-sm space-y-4">
                <div>
                    <h2 className="text-xl font-semibold text-ink">
                        Budgeted Categories — {formatMonthLabel(selectedMonth)}
                    </h2>
                    <p className="text-sm text-muted">
                        Category spending and remaining limits for the selected month
                    </p>
                </div>

                {summary.budgetedItems.length === 0 ? (
                    <EmptyState
                        message={`No budgets set for ${formatMonthLabel(
                            selectedMonth
                        )}. Set a budget on any expense category below.`}
                    />
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {summary.budgetedItems.map((item) => (
                            <CategoryBudgetRow
                                key={item.categoryId}
                                item={item}
                                onEdit={(target) =>
                                    setModalState({
                                        isEditing: true,
                                        categoryId: target.categoryId,
                                        categoryName: target.categoryName,
                                        amount: target.limit
                                    })
                                }
                                onRemove={(target) => setBudgetToRemove(target)}
                            />
                        ))}
                    </div>
                )}
            </section>

            <section className="bg-surface p-6 rounded-xl border border-line shadow-sm space-y-4">
                <div>
                    <h2 className="text-xl font-semibold text-ink">
                        Categories Without Budgets
                    </h2>
                    <p className="text-sm text-muted">
                        Spending in these categories is tracked under unbudgeted spending and
                        does not reduce budgeted remaining balance
                    </p>
                </div>

                {summary.unbudgetedItems.length === 0 ? (
                    <p className="text-sm text-muted">
                        All active expense categories have budgets assigned for this month.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {summary.unbudgetedItems.map((item) => (
                            <div
                                key={item.categoryId}
                                className="p-4 rounded-xl border border-line bg-elevated/40 flex items-center justify-between gap-3"
                            >
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="w-3 h-3 rounded-full shrink-0"
                                            style={{ backgroundColor: item.color }}
                                        />
                                        <p className="font-semibold text-ink truncate">
                                            {item.categoryName}
                                        </p>
                                        {item.isArchived && (
                                            <span className="text-xs px-1.5 py-0.5 rounded bg-elevated text-muted border border-line">
                                                Archived
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted mt-1">
                                        No budget set • Spent:{" "}
                                        <span className="font-semibold text-ink">
                                            {formatCurrency(item.spent)}
                                        </span>
                                    </p>
                                </div>

                                {!item.isArchived && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setModalState({
                                                isEditing: false,
                                                categoryId: item.categoryId,
                                                categoryName: item.categoryName,
                                                amount: ""
                                            })
                                        }
                                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-mint text-forest hover:bg-[#CBEBD9] dark:bg-elevated dark:text-emerald-brand dark:hover:bg-[#22584E] shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                                    >
                                        + Set Budget
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {modalState && (
                <BudgetFormModal
                    key={`${selectedMonth}-${modalState.categoryId}-${modalState.isEditing}`}
                    monthKey={selectedMonth}
                    eligibleCategories={eligibleUnbudgetedActive}
                    initialCategoryId={modalState.categoryId}
                    initialCategoryName={modalState.categoryName}
                    initialAmount={modalState.amount}
                    isEditing={modalState.isEditing}
                    onRequestRemove={(categoryId, categoryName) => {
                        setModalState(null);
                        setBudgetToRemove({ categoryId, categoryName });
                    }}
                    onClose={() => setModalState(null)}
                />
            )}

            {budgetToRemove && (
                <RemoveBudgetDialog
                    categoryName={budgetToRemove.categoryName}
                    monthKey={selectedMonth}
                    onCancel={() => setBudgetToRemove(null)}
                    onConfirm={() => {
                        removeCategoryBudget(selectedMonth, budgetToRemove.categoryId);
                        setBudgetToRemove(null);
                    }}
                />
            )}
        </div>
    );
};

export default Budgets;
