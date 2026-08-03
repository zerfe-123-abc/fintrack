import { useFormatters } from "../../hooks/useFormatters";

import{
   Edit,
   TrafficCone,
   Trash
} from "lucide-react";

const TransactionRow = ({transaction, setEditId , setDeleteId, setIsModalOpen})=>{
    const {formatCurrency, formatDate} = useFormatters();
   return(
        <>
        
        <tr className="border-b border-gray-200 dark:border-gray-500">
            <td className="p-3 dark:text-gray-100">{transaction.title}</td>
            <td className="p-3 dark:text-gray-100">{transaction.category}</td>
            
            <td className="p-3 dark:text-gray-100">{formatDate(transaction.date)}</td>
            <td className={`${transaction.type==="income" ? "text-green-600" :"text-red-600"} p-3`}>
                
                {formatCurrency(transaction.amount)}
            </td>
            <td className="flex gap-10 p-3">
                <button 
                onClick={()=>{
                    setIsModalOpen(true);
                    setEditId(transaction.id)
                }}
                className="cursor-pointer bg-blue-100 p-1 rounded hover:bg-blue-300 " >
                    <Edit size={16} className="text-blue-600 "/>
                </button>
                <button 
                onClick={()=>{
                    setDeleteId(transaction.id)
                }
                    
                }
                className="cursor-pointer bg-red-100 p-1 hover:bg-red-300">
                    <Trash size={16} className="text-red-600"/>
                </button>
            </td>
        </tr>
       

        </>
    )
}
export default TransactionRow;