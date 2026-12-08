import { useContext, useMemo, useState } from "react";
import {
    Archive,
    ArchiveRestore,
    Pencil,
    Plus,
    Trash2
} from "lucide-react";
import { DataContext } from "../context/DataContext";
import { useCategories } from "../hooks/useCategories";
import { useBudgets } from "../hooks/useBudgets";
import {
    canDeleteCategory,
    resolveTransactionCategory
} from "../utils/categoryHelpers";
import CategoryFormModal from "../components/categories/CategoryFormModal";
import RestoreCategoryDialog from "../components/budgets/RestoreCategoryDialog";
import Modal from "../components/common/Modal";
import EmptyState from "../components/transactions/EmptyState";

const Categories = () => {
    const { transactionArr } = useContext(DataContext);
    const {
        categories,
        archiveCategory,
        restoreCategory,
        deleteCategory
    } = useCategories();
    const {
        budgetsState,
        getRememberedBudget,
        setCategoryBudget
    } = useBudgets();

    const [activeType, setActiveType] = useState("expense");
    const [statusView, setStatusView] = useState("active");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [categoryToEdit, setCategoryToEdit] = useState(null);
    const [categoryToDelete, setCategoryToDelete] = useState(null);
    const [restorePrompt, setRestorePrompt] = useState(null);

    const txCountByCategoryId = useMemo(() => {
        const counts = {};
        for (const tx of transactionArr) {
            const resolved = resolveTransactionCategory(tx, categories);
            if (resolved) {
                counts[resolved.id] = (counts[resolved.id] ?? 0) + 1;
            }
        }
        return counts;
    }, [transactionArr, categories]);

    const typeCategories = useMemo(
        () => categories.filter((cat) => cat.type === activeType),
        [categories, activeType]
    );

    const activeList = useMemo(
        () => typeCategories.filter((cat) => !cat.isArchived),
        [typeCategories]
    );

    const archivedList = useMemo(
        () => typeCategories.filter((cat) => cat.isArchived),
        [typeCategories]
    );

    const visibleList = statusView === "active" ? activeList : archivedList;

    const handleOpenCreate = () => {
        setCategoryToEdit(null);
        setIsFormOpen(true);
    };

    const handleOpenEdit = (category) => {
        setCategoryToEdit(category);
        setIsFormOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!categoryToDelete) {
            return;
        }
        if (canDeleteCategory(categoryToDelete.id, transactionArr, budgetsState)) {
            deleteCategory(categoryToDelete.id);
        }
        setCategoryToDelete(null);
    };

    const handleRestoreClick = (category) => {
        if (category.type === "expense") {
            const remembered = getRememberedBudget(category.id);
            if (remembered) {
                setRestorePrompt({ category, rememberedBudget: remembered });
                return;
            }
        }
        restoreCategory(category.id);
    };

    return (
        <div className="space-y-8">
            <section className="flex flex-wrap justify-between items-start gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-ink">
                        Categories
                    </h1>
                    <p className="text-muted">
                        Manage custom and default income and expense categories
                    </p>
                </div>
                <button
                    type="button"
                    onClick={handleOpenCreate}
                    className="bg-forest hover:bg-teal-deep text-white dark:bg-emerald-brand dark:hover:bg-[#1FB66F] dark:text-[#062923] font-semibold text-sm px-4 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                >
                    <Plus size={18} />
                    Add {activeType === "income" ? "Income" : "Expense"} Category
                </button>
            </section>

            <section className="bg-surface p-4 rounded-xl border border-line shadow-sm flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 bg-elevated p-1 rounded-lg border border-line">
                    <button
                        type="button"
                        onClick={() => setActiveType("expense")}
                        className={`px-4 py-2 rounded-md text-sm font-semibold cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand ${
                            activeType === "expense"
                                ? "bg-surface text-forest dark:text-emerald-brand shadow-xs"
                                : "text-muted hover:text-ink"
                        }`}
                    >
                        Expense
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveType("income")}
                        className={`px-4 py-2 rounded-md text-sm font-semibold cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand ${
                            activeType === "income"
                                ? "bg-surface text-forest dark:text-emerald-brand shadow-xs"
                                : "text-muted hover:text-ink"
                        }`}
                    >
                        Income
                    </button>
                </div>

                <div className="flex items-center gap-2 bg-elevated p-1 rounded-lg border border-line">
                    <button
                        type="button"
                        onClick={() => setStatusView("active")}
                        className={`px-4 py-2 rounded-md text-sm font-semibold cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand ${
                            statusView === "active"
                                ? "bg-surface text-ink shadow-xs"
                                : "text-muted hover:text-ink"
                        }`}
                    >
                        Active ({activeList.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setStatusView("archived")}
                        className={`px-4 py-2 rounded-md text-sm font-semibold cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand ${
                            statusView === "archived"
                                ? "bg-surface text-ink shadow-xs"
                                : "text-muted hover:text-ink"
                        }`}
                    >
                        Archived ({archivedList.length})
                    </button>
                </div>
            </section>

            <section className="bg-surface p-6 rounded-xl border border-line shadow-sm">
                {visibleList.length === 0 ? (
                    <EmptyState
                        message={
                            statusView === "active"
                                ? `No active ${activeType} categories. Create one or restore an archived category.`
                                : `No archived ${activeType} categories.`
                        }
                    />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {visibleList.map((category) => {
                            const txCount = txCountByCategoryId[category.id] ?? 0;
                            const deletable = canDeleteCategory(
                                category.id,
                                transactionArr,
                                budgetsState
                            );

                            return (
                                <div
                                    key={category.id}
                                    className="p-4 rounded-xl border border-line bg-surface flex flex-col justify-between gap-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span
                                                className="w-4 h-4 rounded-full shrink-0"
                                                style={{ backgroundColor: category.color }}
                                            />
                                            <div className="min-w-0">
                                                <h3 className="font-semibold text-ink truncate">
                                                    {category.name}
                                                </h3>
                                                <p className="text-xs text-muted">
                                                    {txCount}{" "}
                                                    {txCount === 1
                                                        ? "transaction"
                                                        : "transactions"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            {category.isDefault && (
                                                <span className="text-xs px-2 py-0.5 rounded-full bg-mint text-forest dark:text-emerald-brand font-medium">
                                                    Default
                                                </span>
                                            )}
                                            {category.isArchived && (
                                                <span className="text-xs px-2 py-0.5 rounded-full bg-elevated text-muted border border-line font-medium">
                                                    Archived
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-line">
                                        <button
                                            type="button"
                                            onClick={() => handleOpenEdit(category)}
                                            aria-label={`Edit ${category.name} category`}
                                            title={`Edit ${category.name} category`}
                                            className="p-2 rounded-lg bg-mint/70 text-forest hover:bg-mint dark:bg-elevated/80 dark:text-emerald-brand dark:hover:bg-[#22584E] inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                                        >
                                            <Pencil size={16} aria-hidden="true" />
                                        </button>

                                        {category.isArchived ? (
                                            <button
                                                type="button"
                                                onClick={() => handleRestoreClick(category)}
                                                aria-label={`Restore ${category.name} category`}
                                                title={`Restore ${category.name} category`}
                                                className="p-2 rounded-lg bg-mint/70 text-forest hover:bg-mint dark:bg-elevated/80 dark:text-emerald-brand dark:hover:bg-[#22584E] inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                                            >
                                                <ArchiveRestore size={16} aria-hidden="true" />
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => archiveCategory(category.id)}
                                                aria-label={`Archive ${category.name} category`}
                                                title={`Archive ${category.name} category`}
                                                className="p-2 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/60 inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                                            >
                                                <Archive size={16} aria-hidden="true" />
                                            </button>
                                        )}

                                        {deletable && (
                                            <button
                                                type="button"
                                                onClick={() => setCategoryToDelete(category)}
                                                aria-label={`Delete ${category.name} category`}
                                                title={`Delete ${category.name} category`}
                                                className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-900/60 inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                            >
                                                <Trash2 size={16} aria-hidden="true" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {isFormOpen && (
                <CategoryFormModal
                    key={categoryToEdit?.id ?? `new-${activeType}`}
                    type={activeType}
                    categoryToEdit={categoryToEdit}
                    onClose={() => {
                        setIsFormOpen(false);
                        setCategoryToEdit(null);
                    }}
                />
            )}

            {restorePrompt && (
                <RestoreCategoryDialog
                    category={restorePrompt.category}
                    rememberedBudget={restorePrompt.rememberedBudget}
                    onApplyAndRestore={(categoryId, monthKey, amount) => {
                        restoreCategory(categoryId);
                        setCategoryBudget(monthKey, categoryId, amount);
                        setRestorePrompt(null);
                    }}
                    onSkipAndRestore={(categoryId) => {
                        restoreCategory(categoryId);
                        setRestorePrompt(null);
                    }}
                    onCancel={() => setRestorePrompt(null)}
                />
            )}

            {categoryToDelete && (
                <Modal
                    onClose={() => setCategoryToDelete(null)}
                    ariaLabelledBy="delete-category-dialog-title"
                    maxWidthClass="max-w-sm"
                >
                    <div className="space-y-4">
                        <h2
                            id="delete-category-dialog-title"
                            className="text-xl font-bold text-red-600 dark:text-red-400"
                        >
                            Delete Category
                        </h2>
                        <p className="text-sm text-ink">
                            Permanently delete &ldquo;{categoryToDelete.name}&rdquo;? This
                            category has no transaction or budget history.
                        </p>
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setCategoryToDelete(null)}
                                className="px-4 py-2 rounded-lg text-sm font-semibold bg-elevated text-ink border border-line hover:bg-mint/70 dark:hover:bg-[#22584E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default Categories;
