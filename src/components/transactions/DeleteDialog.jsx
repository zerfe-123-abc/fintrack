import { useContext } from "react";
import { DataContext } from "../../context/DataContext";
import Modal from "../common/Modal";

const DeleteDialog = ({ id, onClose }) => {
    const { transactionArr, deleteTransaction } = useContext(DataContext);
    const targetTitle = transactionArr.find((item) => item.id === id)?.title;
    const handleClose = () => onClose(null);

    return (
        <Modal onClose={handleClose} ariaLabelledBy="delete-tx-dialog-title" maxWidthClass="max-w-sm">
            <div className="space-y-4">
                <h2
                    id="delete-tx-dialog-title"
                    className="text-xl font-bold text-red-600 dark:text-red-400"
                >
                    Delete Transaction
                </h2>
                <p className="text-sm text-ink">
                    Are you sure you want to delete{" "}
                    <span className="font-semibold">&ldquo;{targetTitle}&rdquo;</span>?
                </p>
                <p className="text-xs text-muted">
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
                        onClick={() => {
                            deleteTransaction(id);
                            handleClose();
                        }}
                        className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-red-600 hover:bg-red-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default DeleteDialog;
