import ExpenseCategoryItem from "./ExpenseCategoryItem";
import { getCategoryColor } from "./categoryColors";
import { useCategories } from "../../hooks/useCategories";

const ExpenseCategoryList = ({ data }) => {
    const { categories } = useCategories();

    return (
        <div className="space-y-6">
            {data.map((item) => (
                <ExpenseCategoryItem
                    key={item.categoryId || item.category}
                    category={item.category}
                    amount={item.amount}
                    percentage={item.percentage}
                    color={item.color || getCategoryColor(item.categoryId || item.category, categories)}
                    isArchived={item.isArchived}
                />
            ))}
        </div>
    );
};

export default ExpenseCategoryList;
