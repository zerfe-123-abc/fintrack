import Modal from "../common/Modal";

const ClearAllDialog = ({ onClose, onConfirm }) => {
    const handleClose = () => onClose(false);

    return (
        <Modal onClose={handleClose} ariaLabelledBy="clear-all-dialog-title" maxWidthClass="max-w-sm">
            <div className="space-y-4">
                <h2
                    id="clear-all-dialog-title"
                    className="text-xl font-bold text-red-600 dark:text-red-400"
                >
                    Clear All Application Data?
                </h2>
                <p className="text-sm text-ink">
                    This will permanently clear all recorded transactions, monthly budgets,
                    custom categories (resetting categories to defaults), preferences, and
                    profile settings.
                </p>
                <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                    This action cannot be undone.
                </p>
                <div className="flex justify-end gap-3 pt-1">
                    <button
                        type="button"
                        onClick={handleClose}
                        className="px-4 py-2 rounded-lg text-sm font-semibold bg-elevated text-ink border border-line hover:bg-mint/70 dark:hover:bg-[#22584E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                        Clear All Data
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default ClearAllDialog;
