import { resolveTransactionCategory } from "./categoryHelpers.js";
import { getCategoryColor } from "../components/analytics/categoryColors.js";

function parseMonthSortValue(dateStr) {
  if (typeof dateStr === "string") {
    const match = /^(\d{4})-(\d{2})/.exec(dateStr.trim());
    if (match) {
      return Number(match[1]) * 12 + Number(match[2]);
    }
  }
  const date = new Date(dateStr);
  if (!isNaN(date.getTime())) {
    return date.getFullYear() * 12 + (date.getMonth() + 1);
  }
  return 0;
}

export function getMonthlyIncomeExpense(transactions) {
  const grouped = transactions.reduce((acc, transaction) => {
    const month = new Date(transaction.date)
      .toLocaleString("default", {
        month: "short",
        year: "numeric"
      });

    if (!acc[month]) {
      acc[month] = {
        income: 0,
        expense: 0,
        sortKey: parseMonthSortValue(transaction.date)
      };
    }
    if (transaction.type === "income") {
      acc[month].income += Number(transaction.amount);
    }
    if (transaction.type === "expense") {
      acc[month].expense += Number(transaction.amount);
    }

    return acc;
  }, {});

  return Object.entries(grouped)
    .sort(([, a], [, b]) => a.sortKey - b.sortKey)
    .map(([month, values]) => ({
      month,
      income: values.income,
      expense: values.expense
    }));
}

export function getTransactionsByCategory(transactions, type, categories = []) {
  const filtered = transactions.filter((t) => t.type === type);
  const total = filtered.reduce(
    (sum, transaction) => sum + Number(transaction.amount),
    0
  );

  const grouped = filtered.reduce((acc, transaction) => {
    const resolved = categories.length > 0
      ? resolveTransactionCategory(transaction, categories)
      : null;

    const key = resolved?.id || transaction.categoryId || transaction.category || "uncategorized";
    const name = resolved?.name || transaction.category || "Uncategorized";
    const color = resolved?.color || getCategoryColor(name, categories);
    const isArchived = Boolean(resolved?.isArchived);

    if (!acc[key]) {
      acc[key] = {
        categoryId: resolved?.id || transaction.categoryId || null,
        category: name,
        amount: 0,
        color,
        isArchived
      };
    }
    acc[key].amount += Number(transaction.amount);
    return acc;
  }, {});

  return Object.values(grouped).map((entry) => ({
    ...entry,
    percentage: total === 0 ? 0 : (entry.amount / total) * 100
  }));
}

export function getExpenseMonthly(transactions) {
  const expenses = transactions.filter((t) => t.type === "expense");
  const grouped = expenses.reduce((acc, transaction) => {
    const month = new Date(transaction.date).toLocaleString("default", {
      month: "short",
      year: "numeric"
    });
    if (!acc[month]) {
      acc[month] = {
        expense: 0,
        sortKey: parseMonthSortValue(transaction.date)
      };
    }

    acc[month].expense += Number(transaction.amount);
    return acc;
  }, {});

  return Object.entries(grouped)
    .sort(([, a], [, b]) => a.sortKey - b.sortKey)
    .map(([month, values]) => ({
      month,
      expense: values.expense
    }));
}

export function getMonthlySaving(transaction) {
  const monthlyIncomeExpense = getMonthlyIncomeExpense(transaction);

  return monthlyIncomeExpense.map(({ month, income, expense }) => ({
    month,
    saving: income - expense
  }));
}
