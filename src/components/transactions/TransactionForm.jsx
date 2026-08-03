import { useState, useContext, useEffect } from "react";
import { DataContext } from "../../context/DataContext";

import {
    validateTransaction,
    validateTransactionField
} from "../../utils/transactionFormValidation";

const TransactionForm = ({ onClose, id, setEditId }) => {

    const [transaction, setTransaction] =
        useState({
            id: "",
            title: "",
            amount: "",
            category: "",
            type: "",
            description: "",
            date: ""
        });

    const [error, setError] = useState({});

    const { transactionArr, addTransaction, updateTransaction } = useContext(DataContext);

    const transToEdit = transactionArr.find(trans =>
        trans.id === id
    )
    useEffect(() => {
        if (transToEdit) {
            setTransaction(transToEdit)
        }
    }, [transToEdit])


    const handleSubmit = (e) => {
        e.preventDefault();
        const formError = validateTransaction(transaction);

        if (Object.keys(formError).length > 0) {
            setError(formError);
            return
        }


        if (transToEdit) {
            updateTransaction(transaction);
            setEditId(null)

        }
        else {
            addTransaction(transaction)
        }
        onClose(false)
    }

    const handleChange = (e) => {
        setTransaction({
            ...transaction,
            [e.target.name]: e.target.value
        });
        const fieldError = validateTransactionField(e.target.name, e.target.value);
        if (fieldError) {
            setError(
                {
                    ...error,
                    [e.target.name]: fieldError
                })
        } else {
            setError((prev => {
                const { [e.target.name]: removed, ...rest } = prev;
                return rest;
            }))
        }

    }



    return (
        <div className="fixed z-100 inset-0 bg-black/10 dark:bg-black/50 flex items-center justify-center">
            <div className="bg-white dark:bg-gray-900 flex flex-col gap-6 p-8 rounded-lg">
                <h1 className="text-center text-2xl font-bold dark:text-gray-100">{`${transToEdit ? "Update " : "Add "}`}Transaction</h1>
                <form onSubmit={(e) => {
                    handleSubmit(e)
                }

                }>
                    <div>
                        <label htmlFor="title" className="font-semibold dark:text-gray-100">Enter Title</label>
                        <input
                            id="title"
                            name="title"
                            value={transaction?.title}
                            onChange={(e) => { handleChange(e) }}
                            className={`w-full
                     border 
                     rounded-lg
                      p-2 mt-1
                       ${error.title ? "border-red-500" : "border-gray-400"}
                       focus:outline-none focus:border-blue-600
                       dark:border-gray-600
                       
                       dark:text-gray-100
                       `}
                            type="text" placeholder="Groceries" />
                        {
                            error.title && (
                                <p className="text-sm text-red-600">{error.title}</p>
                            )
                        }
                    </div>
                    <div>
                        <label htmlFor="amount" className="font-semibold dark:text-gray-100">Enter Amount</label>
                        <input id="amount"
                            value={transaction?.amount}
                            name="amount"
                            onChange={(e) => { handleChange(e) }}
                            className={`
                    w-full border rounded-lg p-2 mt-1 ${error.amount ? "border-red-400" : "border-gray-400"}
                    focus:outline-none focus:border-blue-600
                       dark:border-gray-500
                       
                       dark:text-gray-100
                    ` }
                            type="number" placeholder="1000" />
                        {
                            error.amount && (
                                <p className="text-sm text-red-600">{error.amount}</p>
                            )
                        }
                    </div>
                    <div>
                        <label htmlFor="type" className="font-semibold dark:text-gray-100">Transaction Type</label>
                        <div className="flex items-center gap-8">
                            <label htmlFor="income" className="dark:text-gray-100">
                                <input
                                    onChange={handleChange}
                                    checked={transaction?.type === "income"}

                                    type="radio" name="type" id="income" value='income' />  Income
                            </label>
                            <label htmlFor="expense" className="dark:text-gray-100">
                                <input
                                    onChange={handleChange}
                                    checked={transaction?.type === "expense"}
                                    type="radio" name="type" id="expense" value="expense"
                                     /> Expense
                            </label>

                        </div>
                        {
                            error.type && (
                                <p className="text-sm text-red-600">{error.type}</p>
                            )
                        }

                    </div>
                    <div className="mt-2">
                        <label htmlFor="category" className="font-semibold dark:text-gray-100">Category</label>
                        <select
                            value={transaction?.category}
                            className={`
                    w-full border rounded-lg p-2 mt-1 ${error.category ? "border-red-400" : "border-gray-400"}
                    focus:outline-none focus:border-blue-600
                       dark:border-gray-500
                       dark:bg-gray-900 
                       dark:text-gray-100
                    ` }
                            name="category" id="category"
                            onChange={handleChange}
                        >
                            {transaction?.type === 'income' ? (
                                <>
                                    <option value="">Select Income Category</option>
                                    <option value="Salary">Salary</option>
                                    <option value="Freelance">Freelance</option>
                                    <option value="Investment">Investment</option>
                                    <option value="Gift">Gift</option>
                                    <option value="Other Income">Other Income</option>
                                </>
                            ) :


                                (
                                    <>
                                        <option value="">Select Expense category</option>
                                        <option value="Food">Food</option>
                                        <option value="Transport">Transport</option>
                                        <option value="Shopping">Shopping</option>
                                        <option value="Bills">Bills</option>
                                        <option value="Entertainment">Entertainment</option>
                                        <option value="Health">Health</option>
                                        <option value="Education">Education</option>
                                        <option value="Other Expense">Other Expense</option>
                                    </>
                                )}

                        </select>
                        {error.category && (
                            <p className="text-sm text-red-600">
                                {error.category}
                            </p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="description" className="
                font-semibold dark:text-gray-100
                ">Description (Optional)</label>
                        <input
                            value={transaction?.description}
                            onChange={handleChange}
                            className="
                 w-full border border-gray-400 rounded-lg p-2 mt-1
                 focus:outline-none focus:border-blue-600
                       dark:border-gray-500
                       
                       dark:text-gray-100
                       "  type="text" name="description" id="description" placeholder="More notes" />
                    </div>
                    <div>
                        <label htmlFor="date" className="font-semibold dark:text-gray-100">Date</label>
                        <input
                            value={transaction?.date}
                            onChange={handleChange}
                            className=
                            {`w-full border rounded-lg p-2 mt-1 ${error.date ? "border-red-400" : "border-gray-400"}
                focus:outline-none focus:border-blue-600
                       dark:border-gray-500
                        
                       dark:text-gray-100` }
                            type="date" name="date" id="date" />
                        {
                            error.date && (
                                <p className="text-sm text-red-600">{error.date}</p>
                            )
                        }
                    </div>
                    <div className="flex justify-around mt-4">
                        <button type="submit" className="border 
                py-2 px-4 
                cursor-pointer 
                bg-blue-600 
                hover:bg-blue-700
                rounded-lg
                 text-white
                  text-xl 
                  font-semibold
                  dark:border-gray-700">
                            {transToEdit ? "Update" : "Add"}
                        </button>
                        <button
                            onClick={
                                () => {
                                    onClose(false)


                                }
                            }
                            type="button"
                            className="border
                  py-2 px-4 
                  
                  cursor-pointer
                   rounded-lg
                    text-white 
                    text-xl 
                    font-semibold 
                    bg-gray-500
                    hover:bg-gray-600
                    dark:border-gray-700"
                        >Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    )
}
export default TransactionForm;