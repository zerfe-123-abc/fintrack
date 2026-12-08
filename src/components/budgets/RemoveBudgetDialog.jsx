import { formatMonthLabel } from "../../utils/date";
import Modal from "../common/Modal";

const RemoveBudgetDialog = ({
    categoryName,
    monthKey,
    onCancel,
    onConfirm
}) => {
    return (
        <Modal onClose={onCancel} ariaLabelledBy="remove-budget-dialog-title" maxWidthClass="max-w-sm">
            <div className="space-y-4">
                <h2
                    id="remove-budget-dialog-title"
                    className="text-xl font-bold text-red-600 dark:text-red-400"
                >
                    Remove Monthly Budget
                </h2>
                <p className="text-sm text-ink">
                    Remove the monthly budget for{" "}
                    <span className="font-semibold">&ldquo;{categoryName}&rdquo;</span> in{" "}
                    <span className="font-semibold">{formatMonthLabel(monthKey)}</span>?
                </p>
                <p className="text-xs text-muted">
                    Existing transactions, the category itself, and budgets for other months
                    will remain unchanged.
                </p>
                <div className="flex justify-end gap-3 pt-1">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 rounded-lg text-sm font-semibold bg-elevated text-ink border border-line hover:bg-mint/70 dark:hover:bg-[#22584E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                        Confirm Remove
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default RemoveBudgetDialog;
