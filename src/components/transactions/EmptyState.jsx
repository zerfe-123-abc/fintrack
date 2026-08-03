const EmptyState = ({ message }) => {
    return (
        <div
            className="
                flex
                flex-col
                items-center
                justify-center
                py-12
                px-6
                rounded-xl
                border
                border-dashed
                border-gray-200
                dark:border-gray-700
                bg-gray-50
                dark:bg-gray-900
                transition-colors
            "
        >
            <div className="text-5xl">
                📭
            </div>

            <h3
                className="
                    mt-4
                    text-lg
                    font-semibold
                    text-gray-900
                    dark:text-white
                "
            >
                Nothing here yet
            </h3>

            <p
                className="
                    mt-2
                    text-sm
                    text-center
                    text-gray-500
                    dark:text-gray-400
                    max-w-sm
                "
            >
                {message}
            </p>
        </div>
    );
};

export default EmptyState;