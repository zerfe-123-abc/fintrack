import { useFormatters } from "../../hooks/useFormatters";

const ExpenseCategoryItem = ({
    category,
    amount,
    percentage,
    color,
    isArchived = false
}) => {
    const { formatCurrency } = useFormatters();

    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center gap-2">
                <p className="font-medium text-ink flex items-center gap-2 min-w-0">
                    <span className="truncate">{category}</span>
                    {isArchived && (
                        <span className="text-xs px-1.5 py-0.5 rounded bg-elevated text-muted border border-line shrink-0">
                            Archived
                        </span>
                    )}
                </p>

                <p className="font-semibold text-ink shrink-0">
                    {formatCurrency(amount)}
                </p>
            </div>
            <div className="flex items-center gap-3">
                <div className="flex-1 h-3 bg-[#E7F2EC] dark:bg-elevated rounded-full overflow-hidden">
                    <div
                        className="h-full rounded-full"
                        style={{
                            width: `${percentage}%`,
                            backgroundColor: color
                        }}
                    />
                </div>

                <span className="text-sm text-muted w-12 text-right">
                    {percentage.toFixed(1)}%
                </span>
            </div>
        </div>
    );
};

export default ExpenseCategoryItem;
