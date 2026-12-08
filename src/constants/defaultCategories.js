/**
 * Seeded default categories matching FinTrack's original predefined options.
 * Deterministic IDs allow idempotent transaction migration without duplicating defaults.
 */

export const CATEGORY_COLOR_PALETTE = [
    "#08765C",
    "#24C77A",
    "#0D9488",
    "#064E49",
    "#F59E0B",
    "#0284C7",
    "#14B8A6",
    "#EF4444",
    "#84CC16",
    "#D97706",
    "#3B82F6",
    "#647C73"
];

export const DEFAULT_CATEGORY_DEFINITIONS = [
    // Income defaults
    {
        id: "cat_inc_salary",
        name: "Salary",
        type: "income",
        color: "#08765C"
    },
    {
        id: "cat_inc_freelance",
        name: "Freelance",
        type: "income",
        color: "#24C77A"
    },
    {
        id: "cat_inc_investment",
        name: "Investment",
        type: "income",
        color: "#0D9488"
    },
    {
        id: "cat_inc_gift",
        name: "Gift",
        type: "income",
        color: "#14B8A6"
    },
    {
        id: "cat_inc_other",
        name: "Other Income",
        type: "income",
        color: "#647C73"
    },

    // Expense defaults
    {
        id: "cat_exp_food",
        name: "Food",
        type: "expense",
        color: "#08765C"
    },
    {
        id: "cat_exp_transport",
        name: "Transport",
        type: "expense",
        color: "#0D9488"
    },
    {
        id: "cat_exp_shopping",
        name: "Shopping",
        type: "expense",
        color: "#F59E0B"
    },
    {
        id: "cat_exp_bills",
        name: "Bills",
        type: "expense",
        color: "#064E49"
    },
    {
        id: "cat_exp_entertainment",
        name: "Entertainment",
        type: "expense",
        color: "#24C77A"
    },
    {
        id: "cat_exp_health",
        name: "Health",
        type: "expense",
        color: "#14B8A6"
    },
    {
        id: "cat_exp_education",
        name: "Education",
        type: "expense",
        color: "#0284C7"
    },
    {
        id: "cat_exp_other",
        name: "Other Expense",
        type: "expense",
        color: "#647C73"
    }
];

/**
 * Builds fresh default category records with timestamps and archive metadata.
 */
export function createDefaultCategories(timestamp = new Date().toISOString()) {
    return DEFAULT_CATEGORY_DEFINITIONS.map((item) => ({
        ...item,
        isDefault: true,
        isArchived: false,
        archivedAt: null,
        createdAt: timestamp,
        updatedAt: timestamp
    }));
}
