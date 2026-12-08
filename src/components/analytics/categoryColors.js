export const categoryColors = {
    Food: "#08765C",
    Shopping: "#F59E0B",
    Transport: "#0D9488",
    Bills: "#064E49",
    Entertainment: "#24C77A",
    Health: "#14B8A6",
    Education: "#0284C7",
    "Other Expense": "#647C73",
    Other: "#647C73"
};

export function getCategoryColor(categoryOrKey, categories = []) {
    if (typeof categoryOrKey === "object" && categoryOrKey !== null) {
        if (categoryOrKey.color) {
            return categoryOrKey.color;
        }
    }

    const key = typeof categoryOrKey === "object" && categoryOrKey !== null
        ? categoryOrKey.categoryId || categoryOrKey.id || categoryOrKey.category || categoryOrKey.name
        : categoryOrKey;

    if (key && Array.isArray(categories) && categories.length > 0) {
        const matched = categories.find(
            (cat) => cat.id === key || cat.name === key
        );
        if (matched?.color) {
            return matched.color;
        }
    }

    if (key && categoryColors[key]) {
        return categoryColors[key];
    }

    return "#647C73";
}
