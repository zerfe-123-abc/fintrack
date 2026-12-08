import { useFormatters } from "../../hooks/useFormatters";
import { useCategories } from "../../hooks/useCategories";
import { resolveTransactionCategory } from "../../utils/categoryHelpers";
import { ArrowDown, ArrowUp } from "lucide-react";

const RecentTransactionsRow = ({ transaction }) => {
   const { formatCurrency, formatDate } = useFormatters();
   const { categories } = useCategories();
   const resolvedCategory = resolveTransactionCategory(transaction, categories);
   const categoryName = resolvedCategory?.name ?? transaction.category;
   const description = String(transaction.description ?? "").trim();
   const isIncome = transaction.type === "income";

   return (
      <div className="flex items-center justify-between gap-2 sm:gap-3 bg-surface rounded-lg mb-3 p-2.5 border border-line">
         <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="shrink-0">
               {isIncome ? (
                  <div className="p-2 bg-mint rounded-full">
                     <ArrowUp className="text-forest dark:text-emerald-brand" size={18} aria-hidden="true" />
                  </div>
               ) : (
                  <div className="p-2 bg-red-100 dark:bg-red-950/50 rounded-full">
                     <ArrowDown className="text-red-600 dark:text-red-400" size={18} aria-hidden="true" />
                  </div>
               )}
            </div>
            <div className="min-w-0">
               <h3 className="font-medium text-ink truncate">{transaction.title}</h3>
               {description && (
                  <p
                     className="text-xs text-muted truncate"
                     title={description}
                  >
                     {description}
                  </p>
               )}
               <p className="text-xs text-muted mt-0.5">
                  {formatDate(transaction.date)}
               </p>
            </div>
         </div>

         <p className="text-sm text-muted text-left flex items-center gap-1.5 shrink-0">
            {resolvedCategory?.color && (
               <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: resolvedCategory.color }}
               />
            )}
            <span className="truncate max-w-[88px] sm:max-w-[140px]">{categoryName}</span>
            {resolvedCategory?.isArchived && (
               <span className="text-xs px-1.5 py-0.5 rounded bg-elevated text-muted border border-line">
                  Archived
               </span>
            )}
         </p>
         <p
            className={`text-right text-sm sm:text-base font-semibold shrink-0 whitespace-nowrap ${
               isIncome
                  ? "text-forest dark:text-emerald-brand"
                  : "text-red-600 dark:text-red-400"
            }`}
         >
            <span className="sr-only">{isIncome ? "Income" : "Expense"}: </span>
            {isIncome ? "+" : "-"}
            {formatCurrency(transaction.amount)}
         </p>
      </div>
   );
};

export default RecentTransactionsRow;
