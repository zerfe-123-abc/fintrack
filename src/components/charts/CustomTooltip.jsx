import { useFormatters } from "../../hooks/useFormatters";

const CustomTooltip = ({ active, payload, label, formatter }) => {
    const { formatCurrency } = useFormatters();
    if (!active || !payload || payload.length === 0) {
        return null;
    }

    return (
        <div className="bg-surface border border-line rounded-xl shadow-lg p-4">
            <p className="font-semibold text-ink mb-2">
                {label || payload[0]?.name}
            </p>

            {payload.map((item) => (
                <div
                    key={item.dataKey}
                    className="flex justify-between gap-6 text-sm"
                >
                    <span className="text-muted">
                        {item.name}
                    </span>
                    {formatter === "toNumber" ? (
                        <span className="font-semibold text-ink">
                            {formatCurrency(item.value)}
                        </span>
                    ) : (
                        <span className="font-semibold text-ink">
                            {item.payload?.amount != null
                                ? `${formatCurrency(item.payload.amount)} (${Number(item.value).toFixed(1)}%)`
                                : `${Number(item.value).toFixed(1)}%`}
                        </span>
                    )}
                </div>
            ))}
        </div>
    );
};

export default CustomTooltip;
