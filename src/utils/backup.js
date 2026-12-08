import { avatarColors } from "../components/settings/avatarColors.js";
import { currencies, dateFormats } from "../components/settings/formats.js";
import { isValidBudgetsState } from "./budgetCalculations.js";
import { normalizeCategoryName } from "./categoryHelpers.js";
import { isValidMonthKey, parseLocalDate } from "./date.js";
import { isPlainObject } from "./storage.js";

export const FINTRACK_BACKUP_APP = "FinTrack";
export const FINTRACK_BACKUP_VERSION = 1;

const SUPPORTED_CURRENCIES = new Set(currencies.map((c) => c.code));
const SUPPORTED_DATE_FORMATS = new Set(dateFormats.map((d) => d.value));
const SUPPORTED_THEMES = new Set(["light", "dark"]);
const SUPPORTED_AVATAR_COLORS = new Set(avatarColors.map((c) => c.name));

export function isValidPreferences(value) {
    if (!isPlainObject(value)) {
        return false;
    }
    return (
        SUPPORTED_CURRENCIES.has(value.currency) &&
        SUPPORTED_DATE_FORMATS.has(value.dateFormat) &&
        SUPPORTED_THEMES.has(value.theme)
    );
}

export function isValidProfile(value) {
    if (!isPlainObject(value)) {
        return false;
    }
    return (
        typeof value.name === "string" &&
        value.name.trim() !== "" &&
        typeof value.color === "string" &&
        SUPPORTED_AVATAR_COLORS.has(value.color)
    );
}

function cloneSection(value) {
    if (typeof structuredClone === "function") {
        return structuredClone(value);
    }
    return JSON.parse(JSON.stringify(value));
}

export function createBackupPayload({
    transactions,
    categories,
    budgets,
    preferences,
    profile
}) {
    return {
        app: FINTRACK_BACKUP_APP,
        backupVersion: FINTRACK_BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        data: {
            transactions: cloneSection(transactions ?? []),
            categories: cloneSection(categories ?? []),
            budgets: cloneSection(budgets ?? { monthly: {}, initializedMonths: [] }),
            preferences: cloneSection(preferences),
            profile: cloneSection(profile)
        }
    };
}

function validateCategoriesSection(categories) {
    if (!Array.isArray(categories)) {
        return { ok: false, error: "Invalid categories data: expected an array." };
    }

    const seenIds = new Set();
    const seenTypeNames = new Set();

    for (const cat of categories) {
        if (!isPlainObject(cat)) {
            return { ok: false, error: "Invalid category entry in backup." };
        }
        if (typeof cat.id !== "string" || cat.id.trim() === "") {
            return { ok: false, error: "Category is missing a valid ID." };
        }
        if (seenIds.has(cat.id)) {
            return { ok: false, error: `Duplicate category ID "${cat.id}" in backup.` };
        }
        seenIds.add(cat.id);

        if (typeof cat.name !== "string" || cat.name.trim() === "") {
            return { ok: false, error: `Category "${cat.id}" is missing a valid name.` };
        }
        if (cat.type !== "income" && cat.type !== "expense") {
            return { ok: false, error: `Category "${cat.name}" has an invalid type.` };
        }
        if (typeof cat.isArchived !== "boolean") {
            return { ok: false, error: `Category "${cat.name}" has an invalid archive state.` };
        }
        if (typeof cat.color !== "string" || cat.color.trim() === "") {
            return { ok: false, error: `Category "${cat.name}" is missing a valid color.` };
        }

        const typeNameKey = `${cat.type}:${normalizeCategoryName(cat.name).toLowerCase()}`;
        if (seenTypeNames.has(typeNameKey)) {
            return {
                ok: false,
                error: `Duplicate category name "${cat.name}" for ${cat.type} in backup.`
            };
        }
        seenTypeNames.add(typeNameKey);
    }

    return { ok: true };
}

function validateTransactionsSection(transactions, categories) {
    if (!Array.isArray(transactions)) {
        return { ok: false, error: "Invalid transactions data: expected an array." };
    }

    const categoryMap = new Map(categories.map((cat) => [cat.id, cat]));

    for (const tx of transactions) {
        if (!isPlainObject(tx)) {
            return { ok: false, error: "Invalid transaction entry in backup." };
        }

        const hasValidId =
            (typeof tx.id === "number" && Number.isFinite(tx.id)) ||
            (typeof tx.id === "string" && tx.id.trim() !== "");
        if (!hasValidId) {
            return { ok: false, error: "Transaction is missing a valid ID." };
        }

        if (typeof tx.title !== "string" || tx.title.trim() === "") {
            return { ok: false, error: `Transaction "${tx.id}" is missing a valid title.` };
        }

        if (tx.type !== "income" && tx.type !== "expense") {
            return { ok: false, error: `Transaction "${tx.title}" has an invalid type.` };
        }

        const hasValidAmountType =
            typeof tx.amount === "number" ||
            (typeof tx.amount === "string" && tx.amount.trim() !== "");
        const numericAmount = Number(tx.amount);
        if (!hasValidAmountType || !Number.isFinite(numericAmount) || numericAmount <= 0) {
            return { ok: false, error: `Transaction "${tx.title}" has an invalid amount.` };
        }

        if (typeof tx.date !== "string" || tx.date.trim() === "") {
            return { ok: false, error: `Transaction "${tx.title}" is missing a date.` };
        }
        const parsedDate = parseLocalDate(tx.date);
        if (isNaN(parsedDate.getTime())) {
            return { ok: false, error: `Transaction "${tx.title}" has an invalid date.` };
        }

        if (tx.description !== undefined && tx.description !== null && typeof tx.description !== "string") {
            return { ok: false, error: `Transaction "${tx.title}" has an invalid description.` };
        }

        if (typeof tx.categoryId !== "string" || tx.categoryId.trim() === "") {
            return { ok: false, error: `Transaction "${tx.title}" is missing a category reference.` };
        }

        const linkedCategory = categoryMap.get(tx.categoryId);
        if (!linkedCategory) {
            return {
                ok: false,
                error: `Transaction "${tx.title}" references an unknown category ID.`
            };
        }
        if (linkedCategory.type !== tx.type) {
            return {
                ok: false,
                error: `Transaction "${tx.title}" type does not match its category type.`
            };
        }

        if (tx.category !== undefined && tx.category !== null && typeof tx.category !== "string") {
            return { ok: false, error: `Transaction "${tx.title}" has an invalid category name.` };
        }
    }

    return { ok: true };
}

function validateBudgetsSection(budgets, categories) {
    if (!isValidBudgetsState(budgets)) {
        return { ok: false, error: "Invalid budgets structure in backup." };
    }

    const categoryMap = new Map(categories.map((cat) => [cat.id, cat]));

    for (const monthKey of budgets.initializedMonths) {
        if (!isValidMonthKey(monthKey)) {
            return {
                ok: false,
                error: `Invalid initialized month "${String(monthKey)}" in budgets.`
            };
        }
    }

    for (const [monthKey, monthMap] of Object.entries(budgets.monthly)) {
        if (!isValidMonthKey(monthKey)) {
            return { ok: false, error: `Invalid budget month "${monthKey}" in backup.` };
        }
        if (!isPlainObject(monthMap)) {
            return { ok: false, error: `Invalid budget entries for month "${monthKey}".` };
        }

        for (const [categoryId, amount] of Object.entries(monthMap)) {
            const linkedCategory = categoryMap.get(categoryId);
            if (!linkedCategory) {
                return {
                    ok: false,
                    error: `Budget in "${monthKey}" references an unknown category ID.`
                };
            }
            if (linkedCategory.type !== "expense") {
                return {
                    ok: false,
                    error: `Budget in "${monthKey}" references a non-expense category.`
                };
            }
            if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
                return {
                    ok: false,
                    error: `Budget for "${linkedCategory.name}" in "${monthKey}" has an invalid amount.`
                };
            }
        }
    }

    return { ok: true };
}

/**
 * Strictly parses and validates a versioned FinTrack backup before any provider state is modified.
 */
export function validateBackup(rawOrParsed) {
    let parsed = rawOrParsed;

    if (typeof rawOrParsed === "string") {
        try {
            parsed = JSON.parse(rawOrParsed);
        } catch {
            return { ok: false, error: "Invalid JSON file." };
        }
    }

    if (!isPlainObject(parsed)) {
        return { ok: false, error: "Invalid backup file format." };
    }

    if (parsed.app !== FINTRACK_BACKUP_APP) {
        return { ok: false, error: "Unsupported backup file: not a FinTrack backup." };
    }

    if (parsed.backupVersion !== FINTRACK_BACKUP_VERSION) {
        return {
            ok: false,
            error: `Unsupported backup version (${String(parsed.backupVersion)}).`
        };
    }

    if (!isPlainObject(parsed.data)) {
        return { ok: false, error: "Backup file is missing the data section." };
    }

    const requiredSections = [
        "transactions",
        "categories",
        "budgets",
        "preferences",
        "profile"
    ];
    for (const section of requiredSections) {
        if (!Object.prototype.hasOwnProperty.call(parsed.data, section)) {
            return { ok: false, error: `Backup file is missing "${section}" data.` };
        }
    }

    const { transactions, categories, budgets, preferences, profile } = parsed.data;

    const categoriesCheck = validateCategoriesSection(categories);
    if (!categoriesCheck.ok) {
        return categoriesCheck;
    }

    const transactionsCheck = validateTransactionsSection(transactions, categories);
    if (!transactionsCheck.ok) {
        return transactionsCheck;
    }

    const budgetsCheck = validateBudgetsSection(budgets, categories);
    if (!budgetsCheck.ok) {
        return budgetsCheck;
    }

    if (!isValidPreferences(preferences)) {
        return { ok: false, error: "Backup contains invalid preferences settings." };
    }

    if (!isValidProfile(profile)) {
        return { ok: false, error: "Backup contains invalid profile settings." };
    }

    const categoryById = new Map(categories.map((cat) => [cat.id, cat]));
    const normalizedTransactions = cloneSection(transactions).map((tx) => ({
        ...tx,
        category: categoryById.get(tx.categoryId).name
    }));

    return {
        ok: true,
        data: {
            transactions: normalizedTransactions,
            categories: cloneSection(categories),
            budgets: cloneSection(budgets),
            preferences: {
                currency: preferences.currency,
                dateFormat: preferences.dateFormat,
                theme: preferences.theme
            },
            profile: {
                name: profile.name.trim(),
                color: profile.color
            }
        }
    };
}

/**
 * Validates the complete backup first, then updates all five providers.
 * Note: validation finishes completely before any provider state is changed.
 */
export function restoreValidatedBackup(rawOrParsed, actions) {
    const validation = validateBackup(rawOrParsed);
    if (!validation.ok) {
        return validation;
    }

    const { data } = validation;
    const requiredMethods = [
        "importCategories",
        "importTransactions",
        "importBudgets",
        "importPreferences",
        "importProfile"
    ];
    for (const method of requiredMethods) {
        if (typeof actions?.[method] !== "function") {
            return { ok: false, error: `Missing restore handler: ${method}.` };
        }
    }

    actions.importCategories(data.categories);
    actions.importTransactions(data.transactions);
    actions.importBudgets(data.budgets);
    actions.importPreferences(data.preferences);
    actions.importProfile(data.profile);

    return { ok: true, data };
}
