import { useCallback, useEffect, useMemo, useState } from "react";
import { BudgetContext } from "./BudgetContext";
import { useCategories } from "../hooks/useCategories";
import {
    computeCarriedForwardMonth,
    EMPTY_BUDGETS_STATE,
    getLastRememberedBudget,
    isValidBudgetsState,
    roundCurrency,
    sanitizeBudgetsState,
    validateBudgetAmount
} from "../utils/budgetCalculations";
import { isValidMonthKey } from "../utils/date";
import { readStorageJSON, writeStorageJSON } from "../utils/storage";

const BUDGETS_STORAGE_KEY = "budgets";

function loadInitialBudgets() {
    const stored = readStorageJSON(
        BUDGETS_STORAGE_KEY,
        EMPTY_BUDGETS_STATE,
        isValidBudgetsState
    );
    return sanitizeBudgetsState(stored);
}

export default function BudgetProvider({ children }) {
    const { categories } = useCategories();
    const [budgetsState, setBudgetsState] = useState(loadInitialBudgets);

    useEffect(() => {
        writeStorageJSON(BUDGETS_STORAGE_KEY, budgetsState);
    }, [budgetsState]);

    /**
     * Initializes targetMonth from the latest earlier initialized month if not yet initialized.
     */
    const ensureMonthInitialized = useCallback(
        (targetMonth) => {
            if (!isValidMonthKey(targetMonth)) {
                return;
            }
            setBudgetsState((prev) => {
                const carriedMap = computeCarriedForwardMonth(prev, targetMonth, categories);
                if (carriedMap === null) {
                    return prev;
                }
                return {
                    monthly: {
                        ...prev.monthly,
                        [targetMonth]: carriedMap
                    },
                    initializedMonths: [...prev.initializedMonths, targetMonth].sort()
                };
            });
        },
        [categories]
    );

    const setCategoryBudget = useCallback(
        (monthKey, categoryId, amount) => {
            if (!isValidMonthKey(monthKey)) {
                return { ok: false, error: "Invalid month" };
            }
            if (!categoryId) {
                return { ok: false, error: "Category is required" };
            }

            const validationError = validateBudgetAmount(amount);
            if (validationError) {
                return { ok: false, error: validationError };
            }

            const normalizedAmount = roundCurrency(amount);

            setBudgetsState((prev) => {
                let baseMonthly = prev.monthly;
                let baseInitialized = prev.initializedMonths;

                if (!baseInitialized.includes(monthKey)) {
                    const carriedMap = computeCarriedForwardMonth(prev, monthKey, categories);
                    baseMonthly = {
                        ...baseMonthly,
                        [monthKey]: carriedMap ?? (baseMonthly[monthKey] ?? {})
                    };
                    baseInitialized = [...baseInitialized, monthKey].sort();
                }

                return {
                    monthly: {
                        ...baseMonthly,
                        [monthKey]: {
                            ...(baseMonthly[monthKey] ?? {}),
                            [categoryId]: normalizedAmount
                        }
                    },
                    initializedMonths: baseInitialized
                };
            });

            return { ok: true };
        },
        [categories]
    );

    const removeCategoryBudget = useCallback(
        (monthKey, categoryId) => {
            if (!isValidMonthKey(monthKey) || !categoryId) {
                return;
            }

            setBudgetsState((prev) => {
                let baseMonthly = prev.monthly;
                let baseInitialized = prev.initializedMonths;

                if (!baseInitialized.includes(monthKey)) {
                    const carriedMap = computeCarriedForwardMonth(prev, monthKey, categories);
                    baseMonthly = {
                        ...baseMonthly,
                        [monthKey]: carriedMap ?? (baseMonthly[monthKey] ?? {})
                    };
                    baseInitialized = [...baseInitialized, monthKey].sort();
                }

                const existingMonth = { ...(baseMonthly[monthKey] ?? {}) };
                delete existingMonth[categoryId];

                return {
                    monthly: {
                        ...baseMonthly,
                        [monthKey]: existingMonth
                    },
                    initializedMonths: baseInitialized
                };
            });
        },
        [categories]
    );

    const getRememberedBudget = useCallback(
        (categoryId) => getLastRememberedBudget(budgetsState, categoryId),
        [budgetsState]
    );

    const importBudgets = useCallback((nextBudgets) => {
        if (!isValidBudgetsState(nextBudgets)) {
            return false;
        }
        setBudgetsState(sanitizeBudgetsState(nextBudgets));
        return true;
    }, []);

    const clearBudgets = useCallback(() => {
        setBudgetsState(EMPTY_BUDGETS_STATE);
    }, []);

    const value = useMemo(
        () => ({
            budgetsState,
            ensureMonthInitialized,
            setCategoryBudget,
            removeCategoryBudget,
            getRememberedBudget,
            importBudgets,
            clearBudgets
        }),
        [
            budgetsState,
            ensureMonthInitialized,
            setCategoryBudget,
            removeCategoryBudget,
            getRememberedBudget,
            importBudgets,
            clearBudgets
        ]
    );

    return (
        <BudgetContext.Provider value={value}>
            {children}
        </BudgetContext.Provider>
    );
}
