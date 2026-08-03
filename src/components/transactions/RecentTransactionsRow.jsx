import { useFormatters } from "../../hooks/useFormatters";
import {
   ArrowDown,
   ArrowUp
} from "lucide-react"
const RecentTransactionsRow = ({transaction})=>{
   const {formatCurrency, formatDate} = useFormatters();

   return(
    <div className="flex items-center justify-between bg-white dark:bg-gray-900 rounded-lg mb-3 p-2 border dark:border-gray-700 border-gray-200" >
   <div className="flex items-center gap-2">
     <div>
     {transaction.type === "income" ? (
        <div className="p-2 bg-green-100 rounded-full">
           <ArrowUp className=" text-green-600" size={20}/>
        </div>
         
     ):(
        <div className="p-2 bg-red-100 rounded-full">
           <ArrowDown className=" text-red-600" size={20}/>
        </div>
     )}
     </div>
     <div>
    <h3  className="font-medium dark:text-white">{transaction.title}</h3>
    
    <p className="text-sm text-gray-500 dark:text-gray-300">{formatDate(transaction.date)}</p>
    </div>
   </div>

   
    <p className="text-gray-600 text-left dark:text-gray-200">{transaction.category}</p>
    <p
    className={`text-right font-semibold ${
        transaction.type === "income" ?
        "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
    }`}>{transaction.type === "income" ? 
        "+" : "-" } 
        {formatCurrency(transaction.amount)}</p>
   
    </div>
   )
}
export default RecentTransactionsRow;