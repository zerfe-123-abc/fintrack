import ExpenseCategoryItem from "./ExpenseCategoryItem";
import { categoryColors } from "./CategoryColors";

const ExpenseCategoryList = ({data}) => {

    return (
        <div className="space-y-6">

            {
                data.map(item => (

                    <ExpenseCategoryItem
                        key={item.category}
                        category={item.category}
                        amount={item.amount}
                        percentage={item.percentage}
                        color={categoryColors[item.category]}
                    />

                ))
            }

        </div>
    )
}

export default ExpenseCategoryList;