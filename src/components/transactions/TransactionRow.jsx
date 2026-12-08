import { ArrowDown, ArrowUp, Edit, Trash } from "lucide-react";
import { useFormatters } from "../../hooks/useFormatters";
import { useCategories } from "../../hooks/useCategories";
import { resolveTransactionCategory } from "../../utils/categoryHelpers";
import { getCategoryColor } from "../analytics/categoryColors";

const TransactionRow = ({ transaction, setEditId, setDeleteId, setIsModalOpen }) => {
    const { formatCurrency, formatDate } = useFormatters();
    const { categories } = useCategories();
    const resolvedCategory = resolveTransactionCategory(transaction, categories);
    const categoryName = resolvedCategory?.name ?? transaction.category;
    const categoryColor = resolvedCategory?.color ?? getCategoryColor(categoryName, categories);
    const description = String(transaction.description ?? "").trim();
    const isIncome = transaction.type === "income";

    return (
        <tr className="border-b border-line hover:bg-elevated/60 transition-colors">
            <td className="px-4 py-3 text-ink max-w-xs">
                <p className="font-medium text-ink truncate">
                    {transaction.title}
                </p>
                {description && (
                    <p
                        className="text-xs text-muted truncate mt-0.5"
                        title={description}
                    >
                        {description}
                    </p>
                )}
            </td>
            <td className="px-4 py-3 text-ink">
                <div className="flex items-center gap-2 min-w-0">
                    <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: categoryColor }}
                    />
                    <span className="truncate max-w-[140px] sm:max-w-none">{categoryName}</span>
                    {resolvedCategory?.isArchived && (
                        <span className="text-xs px-1.5 py-0.5 rounded bg-elevated text-muted border border-line shrink-0">
                            Archived
                        </span>
                    )}
                </div>
            </td>
            <td className="px-4 py-3 text-muted whitespace-nowrap text-sm">
                {formatDate(transaction.date)}
            </td>
            <td
                className={`px-4 py-3 whitespace-nowrap font-semibold ${
                    isIncome
                        ? "text-forest dark:text-emerald-brand"
                        : "text-red-600 dark:text-red-400"
                }`}
            >
                <span className="inline-flex items-center gap-1">
                    {isIncome ? (
                        <ArrowUp size={14} aria-hidden="true" />
                    ) : (
                        <ArrowDown size={14} aria-hidden="true" />
                    )}
                    <span className="sr-only">{isIncome ? "Income" : "Expense"}: </span>
                    <span>
                        {isIncome ? "+" : "-"}
                        {formatCurrency(transaction.amount)}
                    </span>
                </span>
            </td>
            <td className="px-4 py-3 whitespace-nowrap">
                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        aria-label={`Edit ${transaction.title}`}
                        title={`Edit ${transaction.title}`}
                        onClick={() => {
                            setEditId(transaction.id);
                            setIsModalOpen(true);
                        }}
                        className="cursor-pointer bg-mint/70 text-forest hover:bg-mint dark:bg-elevated/80 dark:text-emerald-brand dark:hover:bg-[#22584E] p-2 rounded-lg inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                    >
                        <Edit size={16} aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        aria-label={`Delete ${transaction.title}`}
                        title={`Delete ${transaction.title}`}
                        onClick={() => {
                            setDeleteId(transaction.id);
                        }}
                        className="cursor-pointer bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-900/60 p-2 rounded-lg inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                        <Trash size={16} aria-hidden="true" />
                    </button>
                </div>
            </td>
        </tr>
    );
};

export default TransactionRow;
