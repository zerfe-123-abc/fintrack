import { Pencil, Trash2 } from "lucide-react";
import { useFormatters } from "../../hooks/useFormatters";

const STATUS_STYLES = {
    under: {
        label: "Under budget",
        badge: "bg-mint text-forest dark:text-emerald-brand",
        bar: "bg-emerald-brand"
    },
    near: {
        label: "Near limit",
        badge: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
        bar: "bg-amber-500"
    },
    over: {
        label: "Over budget",
        badge: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
        bar: "bg-red-600 dark:bg-red-500"
    }
};

const CategoryBudgetRow = ({ item, onEdit, onRemove }) => {
    const { formatCurrency } = useFormatters();
    const style = STATUS_STYLES[item.status] ?? STATUS_STYLES.under;
    const clampedWidth = Math.min(Math.max(item.usagePercentage, 0), 100);

    return (
        <div className="p-4 rounded-xl border border-line bg-surface space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                    <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                    />
                    <h3 className="font-semibold text-ink truncate">
                        {item.categoryName}
                    </h3>
                    {item.isArchived && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-elevated text-muted border border-line font-medium">
                            Archived
                        </span>
                    )}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${style.badge}`}>
                        {style.label}
                    </span>
                </div>

                {(onEdit || onRemove) && (
                    <div className="flex items-center gap-2.5 shrink-0">
                        {onEdit && (
                            <button
                                type="button"
                                onClick={() => onEdit(item)}
                                aria-label={`Edit ${item.categoryName} budget`}
                                title={`Edit ${item.categoryName} budget`}
                                className="p-2 rounded-lg bg-mint/70 text-forest hover:bg-mint dark:bg-elevated/80 dark:text-emerald-brand dark:hover:bg-[#22584E] inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                            >
                                <Pencil size={16} aria-hidden="true" />
                            </button>
                        )}
                        {onRemove && (
                            <button
                                type="button"
                                onClick={() => onRemove(item)}
                                aria-label={`Remove ${item.categoryName} budget`}
                                title={`Remove ${item.categoryName} budget`}
                                className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-900/60 inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                            >
                                <Trash2 size={16} aria-hidden="true" />
                            </button>
                        )}
                    </div>
                )}
            </div>

            <div className="flex items-center gap-3">
                <div className="flex-1 h-3 bg-[#E7F2EC] dark:bg-elevated rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all ${style.bar}`}
                        style={{ width: `${clampedWidth}%` }}
                    />
                </div>
                <span className="text-sm font-semibold text-muted w-14 text-right">
                    {item.usagePercentage.toFixed(1)}%
                </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-sm pt-1">
                <div>
                    <p className="text-xs text-muted">Budget Limit</p>
                    <p className="font-semibold text-ink">
                        {formatCurrency(item.limit)}
                    </p>
                </div>
                <div>
                    <p className="text-xs text-muted">Spent</p>
                    <p className="font-semibold text-ink">
                        {formatCurrency(item.spent)}
                    </p>
                </div>
                <div>
                    <p className="text-xs text-muted">
                        {item.remaining < 0 ? "Over By" : "Remaining"}
                    </p>
                    <p
                        className={`font-semibold ${
                            item.remaining < 0
                                ? "text-red-600 dark:text-red-400"
                                : "text-forest dark:text-emerald-brand"
                        }`}
                    >
                        {formatCurrency(Math.abs(item.remaining))}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CategoryBudgetRow;
