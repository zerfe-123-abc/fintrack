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
        <div className="
    bg-white
    dark:bg-gray-900
    rounded-xl
    border border-gray-100
    dark:border-gray-700
    shadow-sm
    p-6">
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${iconBg}`}>
                    <Icon className={`w-5 h-5 ${iconColor}`} />
                </div>

                <p className="text-sm font-medium text-gray-500 dark:text-gray-300">{title}</p>
            </div>
            <div className="mt-6">

                <p className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                    {label}
                </p>

                <h2 className="text-3xl font-bold dark:text-gray-100 text-gray-900 mt-1">
                    {value}
                </h2>

                <p className="text-sm text-gray-400 dark:text-gray-300 mt-2">
    {description}
</p>

            </div>

        </div>
    )
}
export default InsightCard;