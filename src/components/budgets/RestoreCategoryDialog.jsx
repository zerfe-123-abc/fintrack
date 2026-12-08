import { useState } from "react";
import { useFormatters } from "../../hooks/useFormatters";
import { validateBudgetAmount } from "../../utils/budgetCalculations";
import { formatMonthLabel, getCurrentMonthKey } from "../../utils/date";
import Modal from "../common/Modal";

const RestoreCategoryDialog = ({
    category,
    rememberedBudget,
    onApplyAndRestore,
    onSkipAndRestore,
    onCancel
}) => {
    const { formatCurrency } = useFormatters();
    const currentMonth = getCurrentMonthKey();

    const [amount, setAmount] = useState(() =>
        rememberedBudget ? String(rememberedBudget.amount) : ""
    );
    const [error, setError] = useState("");

    const handleApply = (e) => {
        e.preventDefault();
        const validationError = validateBudgetAmount(amount);
        if (validationError) {
            setError(validationError);
            return;
        }
        onApplyAndRestore(category.id, currentMonth, Number(amount));
    };

    return (
        <Modal onClose={onCancel} ariaLabelledBy="restore-category-dialog-title">
            <div className="space-y-4">
                <div>
                    <h2
                        id="restore-category-dialog-title"
                        className="text-xl font-bold text-ink"
                    >
                        Restore &ldquo;{category.name}&rdquo;
                    </h2>
                    <p className="text-sm text-muted mt-1">
                        Its last remembered monthly budget was{" "}
                        <span className="font-semibold text-ink">
                            {formatCurrency(rememberedBudget.amount)}
                        </span>{" "}
                        ({formatMonthLabel(rememberedBudget.month)}). Would you like to set a
                        budget for {formatMonthLabel(currentMonth)}?
                    </p>
                </div>

                <form onSubmit={handleApply} className="space-y-4">
                    <div>
                        <label
                            htmlFor="restore-budget-amount"
                            className="block font-semibold text-sm text-ink mb-1"
                        >
                            Suggested Monthly Budget ({formatMonthLabel(currentMonth)})
                        </label>
                        <input
                            id="restore-budget-amount"
                            type="number"
                            step="any"
                            min="0"
                            value={amount}
                            onChange={(e) => {
                                setAmount(e.target.value);
                                if (error) {
                                    setError("");
                                }
                            }}
                            className={`w-full border rounded-lg p-2.5 bg-surface text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest ${
                                error ? "border-red-500" : "border-line"
                            }`}
                        />
                        {error && (
                            <p className="text-sm text-red-600 dark:text-red-400 mt-1">{error}</p>
                        )}
                    </div>

                    <div className="flex flex-wrap justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="px-4 py-2 rounded-lg text-sm font-semibold text-ink bg-elevated border border-line hover:bg-mint/70 dark:hover:bg-[#22584E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={() => onSkipAndRestore(category.id)}
                            className="px-4 py-2 rounded-lg text-sm font-semibold text-ink border border-line hover:bg-elevated cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        >
                            Skip Budget
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 rounded-lg text-sm font-semibold bg-forest hover:bg-teal-deep text-white dark:bg-emerald-brand dark:hover:bg-[#1FB66F] dark:text-[#062923] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        >
                            Restore &amp; Apply
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
    );
};

export default RestoreCategoryDialog;
