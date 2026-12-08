import {
    calculateBalance,
    calculateExpense,
    calculateIncome,
    getLargestTransaction
} from "./calculations.js";
import {
    calculateMonthBudgetSummary,
    EMPTY_BUDGETS_STATE,
    roundCurrency
} from "./budgetCalculations.js";
import { getTransactionsByCategory } from "./dataTransformations.js";
import {
    formatMonthLabel,
    formatShortMonthLabel,
    getCurrentMonthKey,
    getMonthKeyFromDate,
    isValidMonthKey,
    parseLocalDate,
    shiftMonthKey
} from "./date.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const ANALYTICS_PERIOD_OPTIONS = [
    { value: "last3", label: "Last 3 months" },
    { value: "last6", label: "Last 6 months" },
    { value: "last12", label: "Last 12 months" },
    { value: "thisYear", label: "This year" },
    { value: "allTime", label: "All time" },
    { value: "custom", label: "Custom date range" }
];

function toUtcDayNumber(date) {
    return Math.floor(
        Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY
    );
}

function formatDayKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function enumerateMonthKeys(startMonthKey, endMonthKey) {
    if (!isValidMonthKey(startMonthKey) || !isValidMonthKey(endMonthKey)) {
        return [];
    }
    if (startMonthKey > endMonthKey) {
        return [];
    }
    const result = [];
    let cursor = startMonthKey;
    while (cursor <= endMonthKey) {
        result.push(cursor);
        cursor = shiftMonthKey(cursor, 1);
    }
    return result;
}

/**
 * Resolves the active period and its equivalent previous comparison period.
 */
export function resolveAnalyticsPeriod(
    periodType = "last6",
    { customStart = "", customEnd = "", now = new Date(), transactions = [] } = {}
) {
    const currentMonth = getCurrentMonthKey(now);

    if (periodType === "last3" || periodType === "last6" || periodType === "last12") {
        const count = periodType === "last3" ? 3 : periodType === "last6" ? 6 : 12;
        const startMonth = shiftMonthKey(currentMonth, -(count - 1));
        const endMonth = currentMonth;
        const prevEndMonth = shiftMonthKey(startMonth, -1);
        const prevStartMonth = shiftMonthKey(prevEndMonth, -(count - 1));

        return {
            isValid: true,
            error: null,
            periodType,
            mode: "months",
            months: enumerateMonthKeys(startMonth, endMonth),
            startMonth,
            endMonth,
            label: `${formatMonthLabel(startMonth)} – ${formatMonthLabel(endMonth)}`,
            previous: {
                mode: "months",
                months: enumerateMonthKeys(prevStartMonth, prevEndMonth),
                startMonth: prevStartMonth,
                endMonth: prevEndMonth,
                label: `${formatMonthLabel(prevStartMonth)} – ${formatMonthLabel(prevEndMonth)}`
            }
        };
    }

    if (periodType === "thisYear") {
        const yearStr = currentMonth.slice(0, 4);
        const prevYearStr = String(Number(yearStr) - 1);
        const startMonth = `${yearStr}-01`;
        const endMonth = currentMonth;
        const prevStartMonth = `${prevYearStr}-01`;
        const prevEndMonth = `${prevYearStr}-12`;

        return {
            isValid: true,
            error: null,
            periodType,
            mode: "months",
            months: enumerateMonthKeys(startMonth, endMonth),
            startMonth,
            endMonth,
            label: `Jan – ${formatShortMonthLabel(endMonth)}`,
            previous: {
                mode: "months",
                months: enumerateMonthKeys(prevStartMonth, prevEndMonth),
                startMonth: prevStartMonth,
                endMonth: prevEndMonth,
                label: prevYearStr
            }
        };
    }

    if (periodType === "allTime") {
        const monthKeys = (Array.isArray(transactions) ? transactions : [])
            .map((tx) => getMonthKeyFromDate(tx?.date))
            .filter(Boolean)
            .sort();

        if (monthKeys.length === 0) {
            return {
                isValid: true,
                error: null,
                periodType,
                mode: "months",
                months: [],
                startMonth: null,
                endMonth: null,
                label: "All time",
                previous: null
            };
        }

        const startMonth = monthKeys[0];
        const endMonth = monthKeys[monthKeys.length - 1];

        return {
            isValid: true,
            error: null,
            periodType,
            mode: "months",
            months: enumerateMonthKeys(startMonth, endMonth),
            startMonth,
            endMonth,
            label: `${formatShortMonthLabel(startMonth)} – ${formatShortMonthLabel(endMonth)}`,
            previous: null
        };
    }

    if (periodType === "custom") {
        if (!customStart || !customEnd) {
            return {
                isValid: false,
                error: "Please select both a start date and an end date.",
                periodType,
                mode: "days",
                months: [],
                previous: null
            };
        }

        const startDate = parseLocalDate(customStart);
        const endDate = parseLocalDate(customEnd);
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            return {
                isValid: false,
                error: "Please enter valid start and end dates.",
                periodType,
                mode: "days",
                months: [],
                previous: null
            };
        }

        const startDayNum = toUtcDayNumber(startDate);
        const endDayNum = toUtcDayNumber(endDate);
        if (startDayNum > endDayNum) {
            return {
                isValid: false,
                error: "Start date cannot be after end date.",
                periodType,
                mode: "days",
                months: [],
                previous: null
            };
        }

        const durationDays = endDayNum - startDayNum + 1;
        const prevEndDate = new Date(
            startDate.getFullYear(),
            startDate.getMonth(),
            startDate.getDate() - 1
        );
        const prevStartDate = new Date(
            startDate.getFullYear(),
            startDate.getMonth(),
            startDate.getDate() - durationDays
        );

        const startMonth = getCurrentMonthKey(startDate);
        const endMonth = getCurrentMonthKey(endDate);
        const prevStartMonth = getCurrentMonthKey(prevStartDate);
        const prevEndMonth = getCurrentMonthKey(prevEndDate);

        return {
            isValid: true,
            error: null,
            periodType,
            mode: "days",
            startDate: formatDayKey(startDate),
            endDate: formatDayKey(endDate),
            startDayNum,
            endDayNum,
            months: enumerateMonthKeys(startMonth, endMonth),
            label: `${formatDayKey(startDate)} to ${formatDayKey(endDate)}`,
            previous: {
                mode: "days",
                startDate: formatDayKey(prevStartDate),
                endDate: formatDayKey(prevEndDate),
                startDayNum: toUtcDayNumber(prevStartDate),
                endDayNum: toUtcDayNumber(prevEndDate),
                months: enumerateMonthKeys(prevStartMonth, prevEndMonth),
                label: `${formatDayKey(prevStartDate)} to ${formatDayKey(prevEndDate)}`
            }
        };
    }

    return resolveAnalyticsPeriod("last6", { now, transactions });
}

export function filterTransactionsByPeriod(transactions = [], period) {
    if (!Array.isArray(transactions) || !period) {
        return [];
    }

    if (period.mode === "days") {
        return transactions.filter((tx) => {
            if (!tx?.date) {
                return false;
            }
            const parsed = parseLocalDate(tx.date);
            if (isNaN(parsed.getTime())) {
                return false;
            }
            const dayNum = toUtcDayNumber(parsed);
            return dayNum >= period.startDayNum && dayNum <= period.endDayNum;
        });
    }

    if (!Array.isArray(period.months) || period.months.length === 0) {
        return [];
    }

    const monthSet = new Set(period.months);
    return transactions.filter((tx) => {
        if (!tx?.date) {
            return false;
        }
        const monthKey = getMonthKeyFromDate(tx.date);
        return Boolean(monthKey && monthSet.has(monthKey));
    });
}

function buildPeriodMetricComparison(currentVal, prevVal, hasPrevTransactions) {
    const current = roundCurrency(currentVal);
    const previous = roundCurrency(prevVal);

    if (!hasPrevTransactions) {
        return {
            current,
            previous: 0,
            delta: null,
            percentageChange: null,
            hasPreviousData: false,
            message: "No previous-period data."
        };
    }

    const delta = roundCurrency(current - previous);
    if (previous <= 0) {
        return {
            current,
            previous,
            delta,
            percentageChange: null,
            hasPreviousData: true,
            message: previous === 0 ? "Zero baseline in previous period." : "Negative baseline in previous period."
        };
    }

    const percentageChange = Math.round(((current - previous) / previous) * 1000) / 10;
    return {
        current,
        previous,
        delta,
        percentageChange,
        hasPreviousData: true,
        message: null
    };
}

/**
 * Computes complete Analytics state for the selected period without duplicating core formulas.
 */
export function calculateAnalyticsReport(
    period,
    transactions = [],
    categories = [],
    budgetsState = EMPTY_BUDGETS_STATE
) {
    if (!period || !period.isValid) {
        return null;
    }

    const periodTransactions = filterTransactionsByPeriod(transactions, period);
    const totalIncome = roundCurrency(calculateIncome(periodTransactions));
    const totalExpenses = roundCurrency(calculateExpense(periodTransactions));
    const netCashFlow = roundCurrency(calculateBalance(periodTransactions));

    const monthCount = period.months.length;
    const averageMonthlyIncome = monthCount > 0 ? roundCurrency(totalIncome / monthCount) : 0;
    const averageMonthlyExpenses = monthCount > 0 ? roundCurrency(totalExpenses / monthCount) : 0;

    // Group transactions by YYYY-MM across every calendar month in the period
    const groupedByMonth = {};
    for (const tx of periodTransactions) {
        const monthKey = getMonthKeyFromDate(tx.date);
        if (!monthKey) {
            continue;
        }
        if (!groupedByMonth[monthKey]) {
            groupedByMonth[monthKey] = { income: 0, expense: 0 };
        }
        const amount = roundCurrency(tx.amount);
        if (tx.type === "income") {
            groupedByMonth[monthKey].income = roundCurrency(
                groupedByMonth[monthKey].income + amount
            );
        } else if (tx.type === "expense") {
            groupedByMonth[monthKey].expense = roundCurrency(
                groupedByMonth[monthKey].expense + amount
            );
        }
    }

    const trendSeries = period.months.map((monthKey) => {
        const income = groupedByMonth[monthKey]?.income ?? 0;
        const expense = groupedByMonth[monthKey]?.expense ?? 0;
        return {
            monthKey,
            month: formatShortMonthLabel(monthKey),
            income,
            expense,
            netCashFlow: roundCurrency(income - expense)
        };
    });

    const positiveMonthsCount = trendSeries.filter((m) => m.netCashFlow > 0).length;
    const negativeMonthsCount = trendSeries.filter((m) => m.netCashFlow < 0).length;
    const zeroMonthsCount = trendSeries.filter((m) => m.netCashFlow === 0).length;

    const expenseBreakdown = getTransactionsByCategory(
        periodTransactions,
        "expense",
        categories
    ).sort((a, b) => b.amount - a.amount);

    const incomeBreakdown = getTransactionsByCategory(
        periodTransactions,
        "income",
        categories
    ).sort((a, b) => b.amount - a.amount);

    // Aggregate monthly budget vs actual for the selected period using calculateMonthBudgetSummary
    const budgetedMap = new Map();
    const unbudgetedMap = new Map();
    let totalPlannedBudget = 0;
    let totalBudgetedSpending = 0;
    let totalUnbudgetedSpending = 0;

    for (const monthKey of period.months) {
        const monthTransactions = periodTransactions.filter(
            (tx) => getMonthKeyFromDate(tx.date) === monthKey
        );
        const monthSummary = calculateMonthBudgetSummary(
            monthKey,
            monthTransactions,
            categories,
            budgetsState
        );

        totalPlannedBudget = roundCurrency(totalPlannedBudget + monthSummary.totalBudget);
        totalBudgetedSpending = roundCurrency(
            totalBudgetedSpending + monthSummary.budgetedSpending
        );
        totalUnbudgetedSpending = roundCurrency(
            totalUnbudgetedSpending + monthSummary.unbudgetedSpending
        );

        for (const item of monthSummary.budgetedItems) {
            const existing = budgetedMap.get(item.categoryId) ?? {
                categoryId: item.categoryId,
                categoryName: item.categoryName,
                color: item.color,
                isArchived: item.isArchived,
                plannedBudget: 0,
                actualSpending: 0
            };
            existing.plannedBudget = roundCurrency(existing.plannedBudget + item.limit);
            existing.actualSpending = roundCurrency(existing.actualSpending + item.spent);
            budgetedMap.set(item.categoryId, existing);
        }

        for (const item of monthSummary.unbudgetedItems) {
            if (item.spent <= 0) {
                continue;
            }
            const existing = unbudgetedMap.get(item.categoryId) ?? {
                categoryId: item.categoryId,
                categoryName: item.categoryName,
                color: item.color,
                isArchived: item.isArchived,
                spent: 0
            };
            existing.spent = roundCurrency(existing.spent + item.spent);
            unbudgetedMap.set(item.categoryId, existing);
        }
    }

    const budgetVsActualItems = Array.from(budgetedMap.values())
        .map((item) => {
            const remaining = roundCurrency(item.plannedBudget - item.actualSpending);
            const usagePercentage = item.plannedBudget > 0
                ? Math.round((item.actualSpending / item.plannedBudget) * 1000) / 10
                : item.actualSpending > 0
                  ? 100
                  : 0;
            let status = "under";
            if (item.actualSpending > item.plannedBudget) {
                status = "over";
            } else if (item.plannedBudget > 0 && usagePercentage >= 80) {
                status = "near";
            }
            return {
                ...item,
                remaining,
                usagePercentage,
                status
            };
        })
        .sort((a, b) => b.usagePercentage - a.usagePercentage);

    const unbudgetedExpenseItems = Array.from(unbudgetedMap.values()).sort(
        (a, b) => b.spent - a.spent
    );

    // Period comparison
    let periodComparison = null;
    if (period.previous) {
        const previousTransactions = filterTransactionsByPeriod(transactions, period.previous);
        const prevIncome = roundCurrency(calculateIncome(previousTransactions));
        const prevExpenses = roundCurrency(calculateExpense(previousTransactions));
        const prevNetCashFlow = roundCurrency(calculateBalance(previousTransactions));
        const hasPrevTransactions = previousTransactions.length > 0;

        periodComparison = {
            previousLabel: period.previous.label,
            hasPrevTransactions,
            income: buildPeriodMetricComparison(totalIncome, prevIncome, hasPrevTransactions),
            expenses: buildPeriodMetricComparison(totalExpenses, prevExpenses, hasPrevTransactions),
            netCashFlow: buildPeriodMetricComparison(netCashFlow, prevNetCashFlow, hasPrevTransactions)
        };
    }

    const largestExpense = getLargestTransaction(periodTransactions, "expense");
    const largestIncome = getLargestTransaction(periodTransactions, "income");
    const highestExpenseCategory = expenseBreakdown[0] ?? null;
    const highestIncomeCategory = incomeBreakdown[0] ?? null;

    const mostExpensiveMonth = trendSeries.some((m) => m.expense > 0)
        ? trendSeries.reduce((best, curr) => (curr.expense > best.expense ? curr : best))
        : null;

    const bestCashFlowMonth = trendSeries.some((m) => m.income > 0 || m.expense > 0)
        ? trendSeries.reduce((best, curr) => (curr.netCashFlow > best.netCashFlow ? curr : best))
        : null;

    return {
        period,
        periodTransactions,
        monthCount,
        totalIncome,
        totalExpenses,
        netCashFlow,
        averageMonthlyIncome,
        averageMonthlyExpenses,
        positiveMonthsCount,
        negativeMonthsCount,
        zeroMonthsCount,
        trendSeries,
        expenseBreakdown,
        incomeBreakdown,
        budgetVsActual: {
            totalPlannedBudget,
            totalBudgetedSpending,
            totalUnbudgetedSpending,
            items: budgetVsActualItems,
            unbudgetedItems: unbudgetedExpenseItems
        },
        periodComparison,
        highlights: {
            largestExpense,
            largestIncome,
            highestExpenseCategory,
            highestIncomeCategory,
            mostExpensiveMonth,
            bestCashFlowMonth
        }
    };
}
