import { useState } from "react";
import { X } from "lucide-react";
import { CATEGORY_COLOR_PALETTE } from "../../constants/defaultCategories";
import { useBudgets } from "../../hooks/useBudgets";
import { useCategories } from "../../hooks/useCategories";
import { validateBudgetAmount } from "../../utils/budgetCalculations";
import { pickCategoryColor } from "../../utils/categoryHelpers";
import { formatMonthLabel, getCurrentMonthKey } from "../../utils/date";
import Modal from "../common/Modal";

const CategoryFormModal = ({
    type = "expense",
    categoryToEdit = null,
    onClose
}) => {
    const { categories, addCategory, renameCategory, updateCategoryColor } = useCategories();
    const { setCategoryBudget } = useBudgets();
    const isEditing = Boolean(categoryToEdit);

    const [name, setName] = useState(() => categoryToEdit?.name ?? "");
    const [color, setColor] = useState(
        () => categoryToEdit?.color ?? pickCategoryColor(categories.length)
    );
    const [error, setError] = useState("");

    const [createdExpenseCategory, setCreatedExpenseCategory] = useState(null);
    const [budgetAmount, setBudgetAmount] = useState("");
    const [budgetError, setBudgetError] = useState("");

    const activeType = categoryToEdit?.type ?? type;
    const currentMonthKey = getCurrentMonthKey();

    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEditing) {
            const result = renameCategory(categoryToEdit.id, name);
            if (!result.ok) {
                setError(result.error);
                return;
            }
            if (color && color !== categoryToEdit.color) {
                updateCategoryColor(categoryToEdit.id, color);
            }
            onClose();
            return;
        }

        const result = addCategory({
            name,
            type: activeType,
            color
        });
        if (!result.ok) {
            setError(result.error);
            return;
        }

        if (activeType === "expense") {
            setCreatedExpenseCategory(result.category);
            return;
        }

        onClose();
    };

    const handleSaveBudget = (e) => {
        e.preventDefault();
        const validationError = validateBudgetAmount(budgetAmount);
        if (validationError) {
            setBudgetError(validationError);
            return;
        }
        const res = setCategoryBudget(
            currentMonthKey,
            createdExpenseCategory.id,
            budgetAmount
        );
        if (!res.ok) {
            setBudgetError(res.error);
            return;
        }
        onClose();
    };

    return (
        <Modal onClose={onClose} ariaLabelledBy="category-modal-title">
            <div className="space-y-5">
                {createdExpenseCategory ? (
                    <>
                        <div className="flex items-center justify-between">
                            <div>
                                <h2
                                    id="category-modal-title"
                                    className="text-xl font-bold text-ink"
                                >
                                    Set Monthly Budget?
                                </h2>
                                <p className="text-sm text-muted">
                                    Optional for &ldquo;{createdExpenseCategory.name}&rdquo; (
                                    {formatMonthLabel(currentMonthKey)})
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close modal"
                                className="p-1.5 rounded-lg text-muted hover:bg-elevated cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveBudget} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="new-category-budget"
                                    className="block font-semibold text-sm text-ink mb-1"
                                >
                                    Monthly Budget Amount
                                </label>
                                <input
                                    id="new-category-budget"
                                    type="number"
                                    step="any"
                                    min="0"
                                    autoFocus
                                    value={budgetAmount}
                                    onChange={(e) => {
                                        setBudgetAmount(e.target.value);
                                        if (budgetError) {
                                            setBudgetError("");
                                        }
                                    }}
                                    placeholder="e.g. 2000"
                                    className={`w-full border rounded-lg p-2.5 bg-surface text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest ${
                                        budgetError ? "border-red-500" : "border-line"
                                    }`}
                                />
                                {budgetError && (
                                    <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                                        {budgetError}
                                    </p>
                                )}
                                <p className="text-xs text-muted mt-1">
                                    You can skip this now and set or adjust budgets anytime on the
                                    Budgets page.
                                </p>
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="px-4 py-2 rounded-lg text-sm font-semibold text-ink bg-elevated border border-line hover:bg-mint/70 dark:hover:bg-[#22584E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                                >
                                    Skip
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-lg text-sm font-semibold bg-forest hover:bg-teal-deep text-white dark:bg-emerald-brand dark:hover:bg-[#1FB66F] dark:text-[#062923] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                                >
                                    Save Budget
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    <>
                        <div className="flex items-center justify-between">
                            <div>
                                <h2
                                    id="category-modal-title"
                                    className="text-xl font-bold text-ink"
                                >
                                    {isEditing ? "Rename Category" : "Add Category"}
                                </h2>
                                <p className="text-sm text-muted capitalize">
                                    {activeType} category
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close modal"
                                className="p-1.5 rounded-lg text-muted hover:bg-elevated cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="category-name"
                                    className="block font-semibold text-sm text-ink mb-1"
                                >
                                    Category Name
                                </label>
                                <input
                                    id="category-name"
                                    type="text"
                                    autoFocus
                                    value={name}
                                    onChange={(e) => {
                                        setName(e.target.value);
                                        if (error) {
                                            setError("");
                                        }
                                    }}
                                    placeholder={
                                        activeType === "income"
                                            ? "e.g. Consulting"
                                            : "e.g. Subscriptions"
                                    }
                                    className={`w-full border rounded-lg p-2.5 bg-surface text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest ${
                                        error ? "border-red-500" : "border-line"
                                    }`}
                                />
                                {error && (
                                    <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                                        {error}
                                    </p>
                                )}
                            </div>

                            <div>
                                <p className="font-semibold text-sm text-ink mb-2">
                                    Color
                                </p>
                                <div className="flex flex-wrap gap-2.5">
                                    {CATEGORY_COLOR_PALETTE.map((swatch) => (
                                        <button
                                            key={swatch}
                                            type="button"
                                            onClick={() => setColor(swatch)}
                                            aria-label={`Select color ${swatch}`}
                                            aria-pressed={color === swatch}
                                            className={`w-8 h-8 rounded-full cursor-pointer transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand ${
                                                color === swatch
                                                    ? "scale-115 ring-2 ring-offset-2 ring-emerald-brand dark:ring-offset-surface"
                                                    : "hover:scale-105"
                                            }`}
                                            style={{ backgroundColor: swatch }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="px-4 py-2 rounded-lg text-sm font-semibold text-ink bg-elevated border border-line hover:bg-mint/70 dark:hover:bg-[#22584E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-lg text-sm font-semibold bg-forest hover:bg-teal-deep text-white dark:bg-emerald-brand dark:hover:bg-[#1FB66F] dark:text-[#062923] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                                >
                                    {isEditing ? "Save Changes" : "Create Category"}
                                </button>
                            </div>
                        </form>
                    </>
                )}
            </div>
        </Modal>
    );
};

export default CategoryFormModal;
