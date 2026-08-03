import { useFormatters } from "../../hooks/useFormatters";
const ExpenseCategoryItem = ({
    category,
    amount,
    percentage,
    color
}) => {

    const {formatCurrency} = useFormatters();
    

    return (
    <div className="space-y-2">

        <div className="flex justify-between items-center">

            <p className="font-medium text-gray-700 dark:text-gray-200">
                {category}
            </p>

            <p className="font-semibold text-gray-900 dark:text-gray-100">
                {formatCurrency(amount)}
            </p>

        </div>
        <div className="flex items-center gap-3">

            
            <div className="flex-1 h-3 dark:bg-gray-300 bg-gray-100 rounded-full overflow-hidden">

                <div
                    className="h-full  rounded-full"
                    style={{
                        width:`${percentage}%`,
                        backgroundColor: color
                    }}
                />

            </div>


            <span className="text-sm dark:text-gray-400 text-gray-500 w-12 text-right">
                {percentage.toFixed(1)}%
            </span>

        </div>

    </div>
)
}

export default ExpenseCategoryItem;