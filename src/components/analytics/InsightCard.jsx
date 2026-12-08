const InsightCard = ({
    icon: Icon,
    title,
    label,
    value,
    description,
    iconBg,
    iconColor
}) => {
    return (
        <div className="bg-surface rounded-xl border border-line shadow-sm p-6">
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}>
                    <Icon className={`w-5 h-5 ${iconColor}`} />
                </div>

                <p className="text-sm font-medium text-muted">{title}</p>
            </div>
            <div className="mt-5">
                <p className="text-lg font-semibold text-ink truncate">
                    {label}
                </p>

                <h2 className="text-3xl font-bold text-ink mt-1 break-words">
                    {value}
                </h2>

                <p className="text-sm text-muted mt-2">
                    {description}
                </p>
            </div>
        </div>
    );
};

export default InsightCard;
