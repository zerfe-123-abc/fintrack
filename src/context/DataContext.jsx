import { createContext } from "react";
import { useState, useEffect } from "react";

export const DataContext = createContext();

export default function DataProvider({ children }) {
    const [transactionArr, setTransactionArr] 
    = useState(JSON.parse(localStorage.getItem("transaction"))||[]);

    function addTransaction(transactionData) {
        const transactionWId = {
            ...transactionData,
            id: Date.now()
        }

        return setTransactionArr([...transactionArr, transactionWId])
    }
    function deleteTransaction(id) {
        setTransactionArr(prev=>
            prev.filter(transaction=>
                transaction.id !== id
            ))
    }

    function updateTransaction(updatedTransaction){
       const updatedArr = transactionArr.map(transaction=>{
        if(transaction.id === updatedTransaction.id){
            return updatedTransaction;
        }
        return transaction
       })
      setTransactionArr(updatedArr)
    }

    function importTransactions(transactions){
        setTransactionArr(transactions);
    }
    function clearTransactions (){
        setTransactionArr([]);
    }
    useEffect(()=>{
       localStorage.setItem("transaction", JSON.stringify(transactionArr))
    },[transactionArr])
    return (
        <DataContext.Provider
            value={{
                transactionArr,
                importTransactions,
                addTransaction,
                deleteTransaction,
                updateTransaction,
                clearTransactions
            }
            }
        >
            {children}
        </DataContext.Provider>
    )
}


