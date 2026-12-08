import { resolveTransactionCategory } from "./categoryHelpers.js";

/**
 * Filters transactions by categoryId, type, and case-insensitive search query
 * matching title, description, or resolved category name.
 */
export function filterTransactions(
    transactions = [],
    categories = [],
    filters = {},
    search = ""
) {
    if (!Array.isArray(transactions)) {
        return [];
    }

    const searchLower = String(search ?? "").toLowerCase();

    return transactions.filter((transaction) => {
        const resolvedCategory = resolveTransactionCategory(transaction, categories);
        const resolvedId = resolvedCategory?.id ?? transaction.categoryId ?? "";
        const categoryDisplayName = (
            resolvedCategory?.name ??
            transaction.category ??
            ""
        ).toLowerCase();
        const titleText = String(transaction.title ?? "").toLowerCase();
        const descriptionText = String(transaction.description ?? "").toLowerCase();

        return (
            (!filters.categoryId || resolvedId === filters.categoryId) &&
            (!filters.type || transaction.type === filters.type) &&
            (!searchLower ||
                titleText.includes(searchLower) ||
                descriptionText.includes(searchLower) ||
                categoryDisplayName.includes(searchLower))
        );
    });
}
