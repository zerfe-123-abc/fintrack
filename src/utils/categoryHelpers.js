import {
    CATEGORY_COLOR_PALETTE,
    DEFAULT_CATEGORY_DEFINITIONS
} from "../constants/defaultCategories.js";
import { generateId, isPlainObject } from "./storage.js";

const DEFAULT_ID_SET = new Set(DEFAULT_CATEGORY_DEFINITIONS.map((c) => c.id));

export function normalizeCategoryName(name) {
    return String(name ?? "").trim();
}

export function normalizeCategoryType(type) {
    return type === "income" ? "income" : "expense";
}

export function pickCategoryColor(index = 0) {
    const safeIndex = Math.abs(Number(index) || 0) % CATEGORY_COLOR_PALETTE.length;
    return CATEGORY_COLOR_PALETTE[safeIndex];
}

/**
 * Validates a category name for emptiness, length, and uniqueness within the same type.
 */
export function validateCategoryName(name, type, categories = [], excludeId = null) {
    const trimmed = normalizeCategoryName(name);
    if (!trimmed) {
        return "Category name is required";
    }
    if (trimmed.length < 2) {
        return "Category name must be at least 2 characters";
    }

    const normalizedType = normalizeCategoryType(type);
    const normalizedLower = trimmed.toLowerCase();

    const duplicate = categories.some(
        (cat) =>
            cat.id !== excludeId &&
            cat.type === normalizedType &&
            normalizeCategoryName(cat.name).toLowerCase() === normalizedLower
    );

    if (duplicate) {
        return "A category with this name already exists";
    }

    return null;
}

/**
 * Validates that a parsed localStorage value is a valid category array structure.
 */
export function isValidCategoryArray(value) {
    if (!Array.isArray(value)) {
        return false;
    }
    return value.every(
        (item) =>
            isPlainObject(item) &&
            typeof item.id === "string" &&
            item.id.trim() !== "" &&
            typeof item.name === "string" &&
            item.name.trim() !== "" &&
            (item.type === "income" || item.type === "expense")
    );
}

/**
 * Normalizes stored categories without resurrecting removed defaults or unarchiving items.
 */
export function sanitizeStoredCategories(list) {
    if (!Array.isArray(list)) {
        return [];
    }

    const seenIds = new Set();
    const now = new Date().toISOString();
    const result = [];

    for (let i = 0; i < list.length; i += 1) {
        const item = list[i];
        if (!isPlainObject(item)) {
            continue;
        }

        const id = typeof item.id === "string" && item.id.trim() !== ""
            ? item.id.trim()
            : generateId("cat");

        if (seenIds.has(id)) {
            continue;
        }
        seenIds.add(id);

        const name = normalizeCategoryName(item.name);
        if (!name) {
            continue;
        }

        const type = normalizeCategoryType(item.type);
        const isArchived = Boolean(item.isArchived);

        result.push({
            id,
            name,
            type,
            color: typeof item.color === "string" && item.color.trim() !== ""
                ? item.color
                : pickCategoryColor(result.length),
            isDefault: typeof item.isDefault === "boolean"
                ? item.isDefault
                : DEFAULT_ID_SET.has(id),
            isArchived,
            archivedAt: isArchived ? (item.archivedAt ?? now) : null,
            createdAt: item.createdAt ?? now,
            updatedAt: item.updatedAt ?? now
        });
    }

    return result;
}

export function findCategoryById(categories = [], id) {
    if (!id) {
        return null;
    }
    return categories.find((cat) => cat.id === id) ?? null;
}

export function findCategoryByNameAndType(categories = [], name, type) {
    const normalizedName = normalizeCategoryName(name).toLowerCase();
    if (!normalizedName) {
        return null;
    }

    const normalizedType = type === "income" || type === "expense" ? type : null;

    const exact = categories.find((cat) => {
        const matchesType = normalizedType ? cat.type === normalizedType : true;
        return matchesType && normalizeCategoryName(cat.name).toLowerCase() === normalizedName;
    });

    if (exact) {
        return exact;
    }

    // Legacy alias compatibility: categoryColors.js used "Other" while forms used "Other Expense"
    if (normalizedName === "other" && normalizedType !== "income") {
        return (
            categories.find(
                (cat) => cat.id === "cat_exp_other" ||
                    (cat.type === "expense" && normalizeCategoryName(cat.name).toLowerCase() === "other expense")
            ) ?? null
        );
    }

    return null;
}

/**
 * Resolves a transaction's category object using categoryId first, then type + name fallback.
 */
export function resolveTransactionCategory(transaction, categories = []) {
    if (!isPlainObject(transaction)) {
        return null;
    }
    const byId = findCategoryById(categories, transaction.categoryId);
    if (byId) {
        return byId;
    }
    return findCategoryByNameAndType(categories, transaction.category, transaction.type);
}

/**
 * Checks whether a category has zero transaction and zero budget history and may be deleted permanently.
 */
export function canDeleteCategory(categoryId, transactions = [], budgetsState = null) {
    if (!categoryId) {
        return false;
    }

    const usedInTransactions = transactions.some((tx) => tx?.categoryId === categoryId);
    if (usedInTransactions) {
        return false;
    }

    const monthlyBudgets = budgetsState?.monthly;
    if (isPlainObject(monthlyBudgets)) {
        const usedInBudgets = Object.values(monthlyBudgets).some(
            (monthMap) => isPlainObject(monthMap) && Object.prototype.hasOwnProperty.call(monthMap, categoryId)
        );
        if (usedInBudgets) {
            return false;
        }
    }

    return true;
}

/**
 * Idempotently migrates legacy name-based transactions to stable category IDs.
 * Preserves all existing transaction fields, IDs, amounts, dates, descriptions, and types.
 * Never discards transactions whose category cannot be matched; auto-creates a category if needed.
 */
export function migrateTransactionsWithCategories(transactions, categories = []) {
    if (!Array.isArray(transactions)) {
        return {
            migratedTransactions: [],
            newCategories: [],
            didChange: false
        };
    }

    const workingCategories = [...categories];
    const newCategories = [];
    const now = new Date().toISOString();
    let didChange = false;

    const migratedTransactions = transactions.map((tx) => {
        if (!isPlainObject(tx)) {
            return tx;
        }

        // 1. If categoryId already resolves to a known category, keep transaction intact
        const existingById = findCategoryById(workingCategories, tx.categoryId);
        if (existingById) {
            if (tx.category !== existingById.name) {
                didChange = true;
                return {
                    ...tx,
                    category: existingById.name
                };
            }
            return tx;
        }

        // 2. Try matching by existing category name + type
        const safeType = tx.type === "income" || tx.type === "expense"
            ? tx.type
            : normalizeCategoryType(tx.type);

        const matchedByName = findCategoryByNameAndType(workingCategories, tx.category, safeType);
        if (matchedByName) {
            didChange = true;
            return {
                ...tx,
                categoryId: matchedByName.id,
                category: matchedByName.name
            };
        }

        // 3. Unresolved category name (e.g., custom imported name or blank):
        //    Preserve the transaction by resolving to a real category record.
        const fallbackName = normalizeCategoryName(tx.category) ||
            (safeType === "income" ? "Other Income" : "Other Expense");

        let resolvedCategory = findCategoryByNameAndType(workingCategories, fallbackName, safeType);
        if (!resolvedCategory) {
            resolvedCategory = {
                id: generateId("cat"),
                name: fallbackName,
                type: safeType,
                color: pickCategoryColor(workingCategories.length),
                isDefault: false,
                isArchived: false,
                archivedAt: null,
                createdAt: now,
                updatedAt: now
            };
            workingCategories.push(resolvedCategory);
            newCategories.push(resolvedCategory);
        }

        didChange = true;
        return {
            ...tx,
            categoryId: resolvedCategory.id,
            category: resolvedCategory.name
        };
    });

    return {
        migratedTransactions,
        newCategories,
        didChange
    };
}
