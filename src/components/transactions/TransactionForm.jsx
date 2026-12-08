import { useState, useContext } from "react";
import { X } from "lucide-react";
import { DataContext } from "../../context/DataContext";
import { useCategories } from "../../hooks/useCategories";
import { resolveTransactionCategory } from "../../utils/categoryHelpers";
import {
    validateTransaction,
    validateTransactionField
} from "../../utils/transactionFormValidation";
import Modal from "../common/Modal";

const TransactionForm = ({ onClose, id, setEditId }) => {
    const { transactionArr, addTransaction, updateTransaction } = useContext(DataContext);
    const { categories, getCategoriesByType } = useCategories();

    const transToEdit = transactionArr.find((trans) => trans.id === id);
    const initialCategory = transToEdit
        ? resolveTransactionCategory(transToEdit, categories)
        : null;

    const [transaction, setTransaction] = useState(() =>
        transToEdit
            ? {
                  ...transToEdit,
                  categoryId: initialCategory?.id ?? transToEdit.categoryId ?? "",
                  category: initialCategory?.name ?? transToEdit.category ?? ""
              }
            : {
                  id: "",
                  title: "",
                  amount: "",
                  categoryId: "",
                  category: "",
                  type: "",
                  description: "",
                  date: ""
              }
    );

    const [error, setError] = useState({});

    const activeTypeCategories = transaction.type
        ? getCategoriesByType(transaction.type, { includeArchived: false })
        : [];

    const categoryOptions =
        transToEdit &&
        initialCategory &&
        initialCategory.isArchived &&
        initialCategory.type === transaction.type &&
        !activeTypeCategories.some((cat) => cat.id === initialCategory.id)
            ? [...activeTypeCategories, initialCategory]
            : activeTypeCategories;

    const handleClose = () => {
        if (setEditId) {
            setEditId(null);
        }
        onClose(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const formError = validateTransaction(transaction);

        if (Object.keys(formError).length > 0) {
            setError(formError);
            return;
        }

        const selectedCategory = categories.find(
            (cat) => cat.id === transaction.categoryId
        );
        const payload = {
            ...transaction,
            category: selectedCategory?.name ?? transaction.category
        };

        if (transToEdit) {
            updateTransaction(payload);
        } else {
            addTransaction(payload);
        }

        handleClose();
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "type") {
            setTransaction((prev) => ({
                ...prev,
                type: value,
                categoryId: "",
                category: ""
            }));
            setError((prev) => {
                const rest = { ...prev };
                delete rest.categoryId;
                const typeError = validateTransactionField("type", value);
                if (typeError) {
                    rest.type = typeError;
                } else {
                    delete rest.type;
                }
                return rest;
            });
            return;
        }

        if (name === "categoryId") {
            const selectedCat = categories.find((cat) => cat.id === value);
            setTransaction((prev) => ({
                ...prev,
                categoryId: value,
                category: selectedCat?.name ?? ""
            }));
        } else {
            setTransaction((prev) => ({
                ...prev,
                [name]: value
            }));
        }

        const fieldError = validateTransactionField(name, value);
        if (fieldError) {
            setError((prev) => ({
                ...prev,
                [name]: fieldError
            }));
        } else {
            setError((prev) => {
                const rest = { ...prev };
                delete rest[name];
                return rest;
            });
        }
    };

    return (
        <Modal onClose={handleClose} ariaLabelledBy="transaction-modal-title">
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <h2
                        id="transaction-modal-title"
                        className="text-xl font-bold text-ink"
                    >
                        {`${transToEdit ? "Update " : "Add "}`}Transaction
                    </h2>
                    <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close modal"
                        className="p-1.5 rounded-lg text-muted hover:bg-elevated cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="title"
                            className="block font-semibold text-sm text-ink"
                        >
                            Title
                        </label>
                        <input
                            id="title"
                            name="title"
                            autoFocus
                            value={transaction?.title}
                            onChange={handleChange}
                            aria-invalid={Boolean(error.title)}
                            aria-describedby={error.title ? "title-error" : undefined}
                            className={`w-full border rounded-lg p-2.5 mt-1 bg-surface text-ink ${
                                error.title ? "border-red-500" : "border-line"
                            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest`}
                            type="text"
                            placeholder="Groceries"
                        />
                        {error.title && (
                            <p id="title-error" className="text-sm text-red-600 dark:text-red-400 mt-1">
                                {error.title}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="amount"
                            className="block font-semibold text-sm text-ink"
                        >
                            Amount
                        </label>
                        <input
                            id="amount"
                            value={transaction?.amount}
                            name="amount"
                            step="any"
                            onChange={handleChange}
                            aria-invalid={Boolean(error.amount)}
                            aria-describedby={error.amount ? "amount-error" : undefined}
                            className={`w-full border rounded-lg p-2.5 mt-1 bg-surface text-ink ${
                                error.amount ? "border-red-500" : "border-line"
                            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest`}
                            type="number"
                            placeholder="1000"
                        />
                        {error.amount && (
                            <p id="amount-error" className="text-sm text-red-600 dark:text-red-400 mt-1">
                                {error.amount}
                            </p>
                        )}
                    </div>

                    <fieldset>
                        <legend className="font-semibold text-sm text-ink">
                            Transaction Type
                        </legend>
                        <div className="flex items-center gap-8 mt-1.5">
                            <label htmlFor="income" className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                                <input
                                    onChange={handleChange}
                                    checked={transaction?.type === "income"}
                                    type="radio"
                                    name="type"
                                    id="income"
                                    value="income"
                                    className="accent-forest dark:accent-emerald-brand"
                                />
                                Income
                            </label>
                            <label htmlFor="expense" className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                                <input
                                    onChange={handleChange}
                                    checked={transaction?.type === "expense"}
                                    type="radio"
                                    name="type"
                                    id="expense"
                                    value="expense"
                                    className="accent-forest dark:accent-emerald-brand"
                                />
                                Expense
                            </label>
                        </div>
                        {error.type && (
                            <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                                {error.type}
                            </p>
                        )}
                    </fieldset>

                    <div>
                        <label
                            htmlFor="categoryId"
                            className="block font-semibold text-sm text-ink"
                        >
                            Category
                        </label>
                        <select
                            value={transaction?.categoryId}
                            disabled={!transaction?.type}
                            aria-invalid={Boolean(error.categoryId)}
                            aria-describedby={error.categoryId ? "categoryId-error" : undefined}
                            className={`w-full border rounded-lg p-2.5 mt-1 bg-surface text-ink ${
                                error.categoryId ? "border-red-500" : "border-line"
                            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest disabled:opacity-60`}
                            name="categoryId"
                            id="categoryId"
                            onChange={handleChange}
                        >
                            <option value="">
                                {!transaction?.type
                                    ? "Select transaction type first"
                                    : transaction.type === "income"
                                      ? "Select Income Category"
                                      : "Select Expense Category"}
                            </option>
                            {categoryOptions.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.isArchived ? `${cat.name} (Archived)` : cat.name}
                                </option>
                            ))}
                        </select>
                        {error.categoryId && (
                            <p id="categoryId-error" className="text-sm text-red-600 dark:text-red-400 mt-1">
                                {error.categoryId}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="description"
                            className="block font-semibold text-sm text-ink"
                        >
                            Description (Optional)
                        </label>
                        <input
                            value={transaction?.description}
                            onChange={handleChange}
                            className="w-full border border-line rounded-lg p-2.5 mt-1 bg-surface text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest"
                            type="text"
                            name="description"
                            id="description"
                            placeholder="More notes"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="date"
                            className="block font-semibold text-sm text-ink"
                        >
                            Date
                        </label>
                        <input
                            value={transaction?.date}
                            onChange={handleChange}
                            aria-invalid={Boolean(error.date)}
                            aria-describedby={error.date ? "date-error" : undefined}
                            className={`w-full border rounded-lg p-2.5 mt-1 bg-surface text-ink ${
                                error.date ? "border-red-500" : "border-line"
                            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest`}
                            type="date"
                            name="date"
                            id="date"
                        />
                        {error.date && (
                            <p id="date-error" className="text-sm text-red-600 dark:text-red-400 mt-1">
                                {error.date}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            onClick={handleClose}
                            type="button"
                            className="px-4 py-2 rounded-lg text-sm font-semibold text-ink bg-elevated border border-line hover:bg-mint/70 dark:hover:bg-[#22584E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 rounded-lg text-sm font-semibold bg-forest hover:bg-teal-deep text-white dark:bg-emerald-brand dark:hover:bg-[#1FB66F] dark:text-[#062923] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        >
                            {transToEdit ? "Update" : "Add"}
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
    );
};

export default TransactionForm;
