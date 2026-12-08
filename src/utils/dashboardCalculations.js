import {
    calculateBalance,
    calculateExpense,
    calculateIncome
} from "./calculations.js";
import {
    calculateMonthBudgetSummary,
    EMPTY_BUDGETS_STATE,
    roundCurrency
} from "./budgetCalculations.js";
import { getTransactionsByCategory } from "./dataTransformations.js";
import {
    formatShortMonthLabel,
    getMonthKeyFromDate,
    isValidMonthKey,
    parseLocalDate,
    shiftMonthKey
} from "./date.js";

/**
 * Returns all transactions whose local YYYY-MM matches monthKey.
 */
export function getTransactionsForMonth(transactions = [], monthKey) {
    if (!Array.isArray(transactions) || !isValidMonthKey(monthKey)) {
        return [];
    }
    return transactions.filter((tx) => tx && getMonthKeyFromDate(tx.date) === monthKey);
}

/**
 * Computes monthly income, expenses, available balance, budget remaining,
 * budget allocation percentage, and budget breakdown for a selected month.
 */
export function getDashboardMonthSummary(
    monthKey,
    transactions = [],
    categories = [],
    budgetsState = EMPTY_BUDGETS_STATE
) {
    const monthTransactions = getTransactionsForMonth(transactions, monthKey);
    const totalIncome = roundCurrency(calculateIncome(monthTransactions));
    const totalExpenses = roundCurrency(calculateExpense(monthTransactions));
    const availableBalance = roundCurrency(calculateBalance(monthTransactions));

    const budgetSummary = calculateMonthBudgetSummary(
        monthKey,
        transactions,
        categories,
        budgetsState
    );

    const totalPlannedBudget = budgetSummary.totalBudget;
    const budgetRemaining = budgetSummary.remainingBudget;

    const budgetAllocationPercentage = totalIncome > 0
        ? Math.round((totalPlannedBudget / totalIncome) * 1000) / 10
        : null;

    const budgetsExceedIncome =
        totalPlannedBudget > 0 &&
        (totalIncome <= 0 || totalPlannedBudget > totalIncome);

    const expenseBreakdown = getTransactionsByCategory(
        monthTransactions,
        "expense",
        categories
    ).sort((a, b) => b.amount - a.amount);

    return {
        monthKey,
        monthTransactions,
        totalIncome,
        totalExpenses,
        availableBalance,
        totalPlannedBudget,
        budgetRemaining,
        budgetAllocationPercentage,
        budgetsExceedIncome,
        budgetSummary,
        expenseBreakdown
    };
}

function buildMetricComparison(currentAmount, previousAmount, hasAnyPreviousTransactions) {
    const current = roundCurrency(currentAmount);
    const previous = roundCurrency(previousAmount);
    const delta = roundCurrency(current - previous);

    if (!hasAnyPreviousTransactions || previous <= 0) {
        return {
            current,
            previous,
            delta,
            percentageChange: null,
            hasPreviousData: false,
            message: "No previous-month data."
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
 * Compares the selected month's income and expenses against the immediately preceding month.
 */
export function getPreviousMonthComparison(monthKey, transactions = []) {
    const previousMonthKey = shiftMonthKey(monthKey, -1);
    const currentTransactions = getTransactionsForMonth(transactions, monthKey);
    const previousTransactions = getTransactionsForMonth(transactions, previousMonthKey);

    const currentIncome = calculateIncome(currentTransactions);
    const currentExpense = calculateExpense(currentTransactions);
    const previousIncome = calculateIncome(previousTransactions);
    const previousExpense = calculateExpense(previousTransactions);

    const hasPreviousTransactions = previousTransactions.length > 0;

    return {
        monthKey,
        previousMonthKey,
        hasPreviousTransactions,
        income: buildMetricComparison(
            currentIncome,
            previousIncome,
            hasPreviousTransactions
        ),
        expense: buildMetricComparison(
            currentExpense,
            previousExpense,
            hasPreviousTransactions
        )
    };
}

/**
 * Builds a rolling six-month income/expense series ending at selectedMonthKey.
 * Uses YYYY-MM keys so months from different years are never combined.
 */
export function getRollingSixMonthTrend(selectedMonthKey, transactions = []) {
    if (!isValidMonthKey(selectedMonthKey)) {
        return [];
    }

    const monthKeys = [-5, -4, -3, -2, -1, 0].map((offset) =>
        shiftMonthKey(selectedMonthKey, offset)
    );
    const allowedSet = new Set(monthKeys);
    const totalsByMonth = {};

    if (Array.isArray(transactions)) {
        for (const tx of transactions) {
            if (!tx) {
                continue;
            }
            const txMonth = getMonthKeyFromDate(tx.date);
            if (!txMonth || !allowedSet.has(txMonth)) {
                continue;
            }
            if (!totalsByMonth[txMonth]) {
                totalsByMonth[txMonth] = { income: 0, expense: 0 };
            }
            const amount = roundCurrency(tx.amount);
            if (tx.type === "income") {
                totalsByMonth[txMonth].income = roundCurrency(
                    totalsByMonth[txMonth].income + amount
                );
            } else if (tx.type === "expense") {
                totalsByMonth[txMonth].expense = roundCurrency(
                    totalsByMonth[txMonth].expense + amount
                );
            }
        }
    }

    return monthKeys.map((monthKey) => ({
        monthKey,
        month: formatShortMonthLabel(monthKey),
        income: totalsByMonth[monthKey]?.income ?? 0,
        expense: totalsByMonth[monthKey]?.expense ?? 0
    }));
}

/**
 * Returns the most recent transactions belonging to monthKey, sorted newest first.
 */
export function getRecentMonthTransactions(monthKey, transactions = [], limit = 5) {
    return getTransactionsForMonth(transactions, monthKey)
        .slice()
        .sort((a, b) => {
            const diff = parseLocalDate(b.date).getTime() - parseLocalDate(a.date).getTime();
            if (!isNaN(diff) && diff !== 0) {
                return diff;
            }
            return Number(b.id ?? 0) - Number(a.id ?? 0);
        })
        .slice(0, limit);
}
