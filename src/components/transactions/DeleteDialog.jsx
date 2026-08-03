import { useContext } from "react";
import { DataContext } from "../../context/DataContext";

const DeleteDialog = ({id,onClose})=>{
    const {transactionArr,deleteTransaction} = useContext(DataContext)
    return(
        <div className="fixed z-100 inset-0 flex items-center justify-center bg-black/10 dark:bg-black/50">
            <div className="bg-white dark:bg-gray-900 p-8 border border-gray-100 dark:border-gray-700 rounded-lg">
                <h1 className="text-2xl font-bold text-red-600 mb-2">Delete Transaction</h1>
                <p className="dark:text-gray-100">Are you sure to delete "{transactionArr.find(item=>item.id===id)?.title}"</p>
                <p className="dark:text-gray-100">This action cann't be undone!</p>
                <div className="flex justify-around mt-3">
                    <button 
                    onClick={()=>{
                        deleteTransaction(id)
                        onClose(null)
                    }}
                    className=" cursor-pointer 
                    border
                    border-red-600
                     p-2 font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg">Delete</button>
                    <button
                    onClick={()=>{
                        onClose(null)
                    }}
                     className=" cursor-pointer border border-gray-400 p-2 font-semibold text-white bg-gray-400 hover:bg-gray-500 rounded-lg">Cancel</button>
                </div>
            </div>
        </div>
    )
}
export default DeleteDialog;