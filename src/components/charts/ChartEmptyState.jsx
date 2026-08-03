const ChartEmptyState = ({
    title,
    message,
    icon: Icon
}) => {
    return (
        <div
            className="
                h-[350px]
                flex
                flex-col
                items-center
                justify-center
                text-center
                gap-3
                rounded-lg
                border
                border-gray-200
                dark:border-gray-700
                bg-gray-50
                dark:bg-gray-900
                p-6
            "
        >
            <div className="text-4xl">
                {<Icon
                    size={48}
                    className="text-gray-400 dark:text-gray-500"
                />}
            </div>

            <h3 className="
                text-lg
                font-semibold
                text-gray-700
                dark:text-gray-200
            ">
                {title}
            </h3>

            <p className="
                text-sm
                text-gray-500
                dark:text-gray-400
                max-w-xs
            ">
                {message}
            </p>
        </div>
    )
}

export default ChartEmptyState;