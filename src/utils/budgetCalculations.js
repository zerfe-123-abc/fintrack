import { resolveTransactionCategory } from "./categoryHelpers.js";
import { getMonthKeyFromDate, isValidMonthKey } from "./date.js";
import { isPlainObject } from "./storage.js";

export const EMPTY_BUDGETS_STATE = {
    monthly: {},
    initializedMonths: []
};

export function roundCurrency(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) {
        return 0;
    }
    return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function validateBudgetAmount(value) {
    const str = String(value ?? "").trim();
    if (str === "") {
        return "Budget amount is required";
    }
    const num = Number(str);
    if (!Number.isFinite(num)) {
        return "Budget amount must be a valid number";
    }
    if (num < 0) {
        return "Budget amount cannot be negative";
    }
    return null;
}

export function isValidBudgetsState(value) {
    if (!isPlainObject(value)) {
        return false;
    }
    if (!isPlainObject(value.monthly) || !Array.isArray(value.initializedMonths)) {
        return false;
    }
    return true;
}

export function sanitizeBudgetsState(raw) {
    if (!isValidBudgetsState(raw)) {
        return {
            monthly: {},
            initializedMonths: []
        };
    }

    const monthly = {};
    for (const [monthKey, monthMap] of Object.entries(raw.monthly)) {
        if (!isValidMonthKey(monthKey) || !isPlainObject(monthMap)) {
            continue;
        }
        const cleanedMap = {};
        for (const [categoryId, amount] of Object.entries(monthMap)) {
            const num = Number(amount);
            if (typeof categoryId === "string" && categoryId.trim() !== "" && Number.isFinite(num) && num >= 0) {
                cleanedMap[categoryId] = roundCurrency(num);
            }
        }
        monthly[monthKey] = cleanedMap;
    }

    const initializedSet = new Set(
        raw.initializedMonths.filter((m) => isValidMonthKey(m))
    );

    return {
        monthly,
        initializedMonths: Array.from(initializedSet).sort()
    };
}

/**
 * Resolves carried-forward budget limits for targetMonth from the latest earlier initialized month.
 * Returns null if already initialized or if no earlier initialized month exists (no backfilling).
 */
export function computeCarriedForwardMonth(budgetsState, targetMonth, categories = []) {
    if (!isValidMonthKey(targetMonth)) {
        return null;
    }

    const initialized = Array.isArray(budgetsState?.initializedMonths)
        ? budgetsState.initializedMonths
        : [];

    if (initialized.includes(targetMonth)) {
        return null;
    }

    const earlierInitialized = initialized
        .filter((m) => isValidMonthKey(m) && m < targetMonth)
        .sort();

    if (earlierInitialized.length === 0) {
        return null;
    }

    const sourceMonth = earlierInitialized[earlierInitialized.length - 1];
    const sourceMap = budgetsState?.monthly?.[sourceMonth] ?? {};
    const categoryById = new Map(categories.map((c) => [c.id, c]));

    const carriedMap = {};
    for (const [categoryId, amount] of Object.entries(sourceMap)) {
        const category = categoryById.get(categoryId);
        if (
            category &&
            category.type === "expense" &&
            !category.isArchived &&
            Number.isFinite(Number(amount)) &&
            Number(amount) >= 0
        ) {
            carriedMap[categoryId] = roundCurrency(amount);
        }
    }

    return carriedMap;
}

/**
 * Returns the most recent remembered budget entry { amount, month } for a category, or null.
 */
export function getLastRememberedBudget(budgetsState, categoryId) {
    if (!categoryId || !isPlainObject(budgetsState?.monthly)) {
        return null;
    }

    const monthsDesc = Object.keys(budgetsState.monthly)
        .filter((m) => isValidMonthKey(m))
        .sort()
        .reverse();

    for (const month of monthsDesc) {
        const monthMap = budgetsState.monthly[month];
        if (
            isPlainObject(monthMap) &&
            Object.prototype.hasOwnProperty.call(monthMap, categoryId)
        ) {
            const amount = Number(monthMap[categoryId]);
            if (Number.isFinite(amount) && amount >= 0) {
                return { amount: roundCurrency(amount), month };
            }
        }
    }

    return null;
}

/**
 * Derives full monthly budget monitoring data strictly from actual transactions.
 * Distinguishes totalExpenses, budgetedSpending, unbudgetedSpending, and remainingBudget
 * (calculated from budgeted categories only).
 */
export function calculateMonthBudgetSummary(
    monthKey,
    transactions = [],
    categories = [],
    budgetsState = EMPTY_BUDGETS_STATE
) {
    const categoryById = new Map(categories.map((c) => [c.id, c]));
    const spentByCategoryId = {};
    let orphanedSpending = 0;

    if (isValidMonthKey(monthKey) && Array.isArray(transactions)) {
        for (const tx of transactions) {
            if (!tx || tx.type !== "expense") {
                continue;
            }
            if (getMonthKeyFromDate(tx.date) !== monthKey) {
                continue;
            }

            const amount = roundCurrency(tx.amount);
            if (amount <= 0) {
                continue;
            }

            const resolved = resolveTransactionCategory(tx, categories);
            if (resolved) {
                spentByCategoryId[resolved.id] = roundCurrency(
                    (spentByCategoryId[resolved.id] ?? 0) + amount
                );
            } else {
                orphanedSpending = roundCurrency(orphanedSpending + amount);
            }
        }
    }

    const monthBudgets = isPlainObject(budgetsState?.monthly?.[monthKey])
        ? budgetsState.monthly[monthKey]
        : {};

    const budgetedItems = [];
    const budgetedCategoryIds = new Set();

    for (const [categoryId, rawLimit] of Object.entries(monthBudgets)) {
        const limit = roundCurrency(rawLimit);
        const category = categoryById.get(categoryId);
        const spent = spentByCategoryId[categoryId] ?? 0;
        const remaining = roundCurrency(limit - spent);

        const usagePercentage = limit > 0
            ? Math.round((spent / limit) * 1000) / 10
            : spent > 0
              ? 100
              : 0;

        let status = "under";
        if (spent > limit) {
            status = "over";
        } else if (limit > 0 && usagePercentage >= 80) {
            status = "near";
        }

        budgetedCategoryIds.add(categoryId);
        budgetedItems.push({
            categoryId,
            categoryName: category?.name ?? "Unknown Category",
            color: category?.color ?? "#647C73",
            isArchived: Boolean(category?.isArchived),
            isMissingCategory: !category,
            limit,
            spent,
            remaining,
            usagePercentage,
            status
        });
    }

    budgetedItems.sort((a, b) => {
        const rank = { over: 0, near: 1, under: 2 };
        if (rank[a.status] !== rank[b.status]) {
            return rank[a.status] - rank[b.status];
        }
        return b.usagePercentage - a.usagePercentage;
    });

    const unbudgetedItems = [];
    for (const cat of categories) {
        if (cat.type !== "expense" || budgetedCategoryIds.has(cat.id)) {
            continue;
        }
        const spent = spentByCategoryId[cat.id] ?? 0;
        if (!cat.isArchived || spent > 0) {
            unbudgetedItems.push({
                categoryId: cat.id,
                categoryName: cat.name,
                color: cat.color,
                isArchived: Boolean(cat.isArchived),
                spent
            });
        }
    }

    unbudgetedItems.sort((a, b) => b.spent - a.spent);

    const totalBudget = roundCurrency(
        budgetedItems.reduce((sum, item) => sum + item.limit, 0)
    );
    const budgetedSpending = roundCurrency(
        budgetedItems.reduce((sum, item) => sum + item.spent, 0)
    );
    const unbudgetedSpending = roundCurrency(
        unbudgetedItems.reduce((sum, item) => sum + item.spent, 0) + orphanedSpending
    );
    const totalExpenses = roundCurrency(budgetedSpending + unbudgetedSpending);

    // Remaining budget reflects budgeted categories ONLY (unbudgeted spending is tracked separately).
    const remainingBudget = roundCurrency(totalBudget - budgetedSpending);

    const overallPercentage = totalBudget > 0
        ? Math.round((budgetedSpending / totalBudget) * 1000) / 10
        : budgetedSpending > 0
          ? 100
          : 0;

    return {
        monthKey,
        totalBudget,
        budgetedSpending,
        unbudgetedSpending,
        totalExpenses,
        remainingBudget,
        overallPercentage,
        budgetedItems,
        unbudgetedItems,
        overBudgetItems: budgetedItems.filter((item) => item.status === "over"),
        nearLimitItems: budgetedItems.filter((item) => item.status === "near")
    };
}
