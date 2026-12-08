import { getTransactionsByCategory } from "./dataTransformations.js";
import { getExpenseMonthly } from "./dataTransformations.js";
import { getMonthlySaving } from "./dataTransformations.js";
import { getMonthKeyFromDate } from "./date.js";

export function calculateIncome(transactions) {
    return transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => {
            return total + Number(transaction.amount);
        }, 0);
}

export function calculateExpense(transactions) {
    return transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => {
            return total + Number(transaction.amount);
        }, 0);
}

export function calculateBalance(transactions) {
    const income = calculateIncome(transactions);
    const expense = calculateExpense(transactions);

    return income - expense
}
export function calculateMonthlyAverageIncomeExpense(transactions, type) {
    const filtered = transactions.filter(t => t.type === type);

    const grouped = filtered.reduce((acc, transaction) => {
        const monthKey = getMonthKeyFromDate(transaction.date);
        if (!monthKey) {
            return acc;
        }

        if (!acc[monthKey]) {
            acc[monthKey] = 0;
        }

        acc[monthKey] += Number(transaction.amount);

        return acc;
    }, {});
    const monthlyTotals = Object.values(grouped);

    const sum = monthlyTotals.reduce((acc, value) => {
        acc += Number(value);
        return acc;
    }, 0)

    if (monthlyTotals.length === 0) {
        return 0;
    }
    return sum / monthlyTotals.length;

}
export function calculateSavingsRate(transactions) {
    const income = calculateIncome(transactions);
    const netBalance = calculateBalance(transactions);
    if (income === 0) {
        return 0;
    }
    return (netBalance / income) * 100

}

export function getHighestCategory(transactons, type, categories = []) {
    const categoryData = getTransactionsByCategory(transactons, type, categories);

    if (categoryData.length === 0) {
        return null;
    }

    return categoryData.reduce((highest, current) =>
        current.amount > highest.amount ? current : highest
    )
}

export function getLargestTransaction(transactions, type) {
    const filtered = transactions.filter(t => t.type === type);
    if (filtered.length === 0) {
        return null;
    }

    return filtered.reduce((largest, current) =>
        Number(current.amount) > Number(largest.amount) ? current : largest
    );
}
export function getExpensiveMonth(transactions) {
    const monthlyData = getExpenseMonthly(transactions);

    if (monthlyData.length === 0) {
        return null;
    }
    return monthlyData.reduce((expensive, current) =>
        Number(current.expense) > Number(expensive.expense) ? current : expensive
    );
}
export function getBestSavingMonth(transactions) {
    const monthlySaving = getMonthlySaving(transactions);

    if (monthlySaving.length === 0) {
        return null;
    }

    return monthlySaving.reduce((best, current) =>
        Number(current.saving) > Number(best.saving) ? current : best
    )
}
