const AnalyticsCard = ({
    icon: Icon,
    title,
    value,
    description,
    bgcolor,
    color
}) => {
    return (
        <div className="bg-surface rounded-xl border border-line shadow-sm p-4 flex items-center justify-start gap-4">
            <div className={`w-12 h-12 rounded-full shrink-0 ${bgcolor} flex items-center justify-center`}>
                <Icon className={`w-6 h-6 ${color}`} />
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-muted truncate">
                    {title}
                </p>
                <h2 className="text-2xl font-bold text-ink mt-1 break-words">
                    {value}
                </h2>
                <p className="text-sm text-muted mt-1">
                    {description}
                </p>
            </div>
        </div>
    );
};

export default AnalyticsCard;
