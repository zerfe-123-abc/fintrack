const DashboardStatCard = ({
    icon: Icon,
    title,
    value,
    description,
    iconbg,
    iconColor
}) => {
    return (
        <div className="bg-surface p-4 rounded-xl shadow-sm border border-line hover:shadow-md transition-all duration-200">
            <div className="flex gap-4 items-center">
                <div className={`p-3 rounded-full shrink-0 ${iconbg}`}>
                    <Icon size={22} className={iconColor} />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-sm text-muted font-semibold truncate">
                        {title}
                    </p>
                    <h2 className="text-2xl font-bold mt-1 text-ink break-words">
                        {value}
                    </h2>
                    <p className="text-sm text-muted mt-1.5">
                        {description}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DashboardStatCard;
