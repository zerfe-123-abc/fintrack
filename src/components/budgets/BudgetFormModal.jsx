import { useState } from "react";
import { X } from "lucide-react";
import { useBudgets } from "../../hooks/useBudgets";
import { validateBudgetAmount } from "../../utils/budgetCalculations";
import { formatMonthLabel } from "../../utils/date";
import Modal from "../common/Modal";

const BudgetFormModal = ({
    monthKey,
    eligibleCategories = [],
    initialCategoryId = "",
    initialCategoryName = "",
    initialAmount = "",
    isEditing = false,
    onRequestRemove = null,
    onClose
}) => {
    const { setCategoryBudget, removeCategoryBudget } = useBudgets();

    const [selectedCategoryId, setSelectedCategoryId] = useState(
        () => initialCategoryId || (eligibleCategories[0]?.id ?? "")
    );
    const [amount, setAmount] = useState(() =>
        initialAmount !== "" && initialAmount !== undefined && initialAmount !== null
            ? String(initialAmount)
            : ""
    );
    const [error, setError] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!selectedCategoryId) {
            setError("Please select an expense category");
            return;
        }
        const validationError = validateBudgetAmount(amount);
        if (validationError) {
            setError(validationError);
            return;
        }

        const result = setCategoryBudget(monthKey, selectedCategoryId, amount);
        if (!result.ok) {
            setError(result.error);
            return;
        }
        onClose();
    };

    const handleRemove = () => {
        if (selectedCategoryId) {
            if (onRequestRemove) {
                const resolvedName =
                    initialCategoryName ||
                    eligibleCategories.find((c) => c.id === selectedCategoryId)?.name ||
                    "Selected Category";
                onRequestRemove(selectedCategoryId, resolvedName);
                return;
            }
            removeCategoryBudget(monthKey, selectedCategoryId);
        }
        onClose();
    };

    return (
        <Modal onClose={onClose} ariaLabelledBy="budget-modal-title">
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h2
                            id="budget-modal-title"
                            className="text-xl font-bold text-ink"
                        >
                            {isEditing ? "Edit Monthly Budget" : "Set Monthly Budget"}
                        </h2>
                        <p className="text-sm text-muted">
                            {formatMonthLabel(monthKey)}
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
                            htmlFor="budget-category"
                            className="block font-semibold text-sm text-ink mb-1"
                        >
                            Expense Category
                        </label>
                        {isEditing || initialCategoryId ? (
                            <div className="w-full border border-line bg-elevated rounded-lg p-2.5 text-ink font-medium">
                                {initialCategoryName ||
                                    eligibleCategories.find((c) => c.id === selectedCategoryId)
                                        ?.name ||
                                    "Selected Category"}
                            </div>
                        ) : (
                            <select
                                id="budget-category"
                                value={selectedCategoryId}
                                onChange={(e) => {
                                    setSelectedCategoryId(e.target.value);
                                    if (error) {
                                        setError("");
                                    }
                                }}
                                className="w-full border border-line bg-surface text-ink rounded-lg p-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest"
                            >
                                {eligibleCategories.length === 0 ? (
                                    <option value="">All active expense categories have budgets</option>
                                ) : (
                                    eligibleCategories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))
                                )}
                            </select>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="budget-amount"
                            className="block font-semibold text-sm text-ink mb-1"
                        >
                            Monthly Limit
                        </label>
                        <input
                            id="budget-amount"
                            type="number"
                            step="any"
                            min="0"
                            autoFocus
                            value={amount}
                            onChange={(e) => {
                                setAmount(e.target.value);
                                if (error) {
                                    setError("");
                                }
                            }}
                            placeholder="e.g. 4000"
                            className={`w-full border rounded-lg p-2.5 bg-surface text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest ${
                                error ? "border-red-500" : "border-line"
                            }`}
                        />
                        {error && (
                            <p className="text-sm text-red-600 dark:text-red-400 mt-1">{error}</p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        {isEditing ? (
                            <button
                                type="button"
                                onClick={handleRemove}
                                className="px-3 py-2 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                            >
                                Remove Budget
                            </button>
                        ) : (
                            <span />
                        )}

                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 rounded-lg text-sm font-semibold text-ink bg-elevated border border-line hover:bg-mint/70 dark:hover:bg-[#22584E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={!selectedCategoryId}
                                className="px-4 py-2 rounded-lg text-sm font-semibold bg-forest hover:bg-teal-deep text-white dark:bg-emerald-brand dark:hover:bg-[#1FB66F] dark:text-[#062923] disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                            >
                                {isEditing ? "Update Budget" : "Save Budget"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </Modal>
    );
};

export default BudgetFormModal;
