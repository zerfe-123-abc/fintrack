const ChartEmptyState = ({
    title,
    message,
    icon: Icon
}) => {
    return (
        <div className="h-[350px] flex flex-col items-center justify-center text-center gap-3 rounded-xl border border-dashed border-line bg-elevated p-6">
            <div className="p-3 rounded-full bg-mint text-forest dark:text-emerald-brand">
                <Icon size={36} />
            </div>

            <h3 className="text-lg font-semibold text-ink">
                {title}
            </h3>

            <p className="text-sm text-muted max-w-xs">
                {message}
            </p>
        </div>
    );
};

export default ChartEmptyState;
