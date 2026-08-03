import TransactionForm from '../components/transactions/TransactionForm.jsx';
import TransactionRow from '../components/transactions/TransactionRow.jsx';
import DeleteDialog from '../components/transactions/DeleteDialog.jsx';
import EmptyState from '../components/transactions/EmptyState.jsx';

import { useState, useContext } from 'react';
import { DataContext } from '../context/DataContext.jsx';

import {
  Tags,
  Package,
  ArrowUpDown,
  Search

} from "lucide-react";

const Transactions = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const {transactionArr} = useContext(DataContext);
    const [deleteId, setDeleteId] = useState(null);
    const [editId, setEditId] = useState(null);

    const [ filters, setFilters ] = useState(
        {
            category:"",
            type:"",
            sort:""
        }
    );

    const [ search , setSearch ] = useState('');

    const handleFilterChange= (e) => {
           setFilters({
            ...filters,
            [e.target.name] : e.target.value
           })
    }

    const filteredArr = transactionArr.filter(transaction=>{
        return(
            ( !filters.category || transaction.category === filters.category) &&
            ( !filters.type || transaction.type === filters.type)&&
            ( !search|| transaction.title.toLowerCase().includes(search.toLocaleLowerCase()))
           
        )
    }
       
    )

    const sortedArr = [...filteredArr].sort((a,b)=>{
        if(filters.sort === "highest"){
            return b.amount - a.amount;
        }
        if(filters.sort === "lowest"){
            return a.amount - b.amount;
        }
        if(filters.sort === "newest"){
            return new Date(b.date) - new Date(a.date);
        }
        if(filters.sort === "oldest"){
            return new Date(a.date) - new Date(b.date)
        }
        return 0;
    })
    return (
        <>
        <div className="space-y-8">
            <section className="flex justify-between items-start ">
                <div>
                    <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-100">Transactions</h1>
                    <p className="text-gray-500 dark:text-gray-400">Manage your income and expenses</p>
                </div>
                <button className="bg-blue-600 rounded-lg text-white font-semibold p-2 hover:bg-blue-700 cursor-pointer" 
                onClick={()=>{
                    setIsModalOpen(true)
                }}>+ Add Transaction</button>
            </section>
            <section className='bg-white dark:bg-gray-900 p-6 border border-gray-100 dark:border-gray-700 rounded-lg shadow'>
                <div>
                    
                    <input 
                    value={search}
                    onChange={(e)=>{
                        setSearch(e.target.value);
                    }}
                    type="search" placeholder="Search for transactions..."
                    className="border dark:border-gray-400 dark:text-gray-100 border-gray-300 p-2 w-full rounded-lg mb-6 focus:outline-none focus:ring-0  focus:border-blue-500 " />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:grid-cols-3">
                    <div className='flex flex-col justify-center'>
                         <label className='flex items-center gap-2 font-semibold dark:text-gray-100'>
                            <Tags size={18} className='text-blue-600 dark:text-blue-400'/> Category
                         </label>
                        <select
                        className='border 
                            border-gray-300 
                            dark:bg-gray-900
                            dark:border-gray-600 
                            dark:text-gray-100 
                            rounded-lg p-2 
                            focus:outline-none 
                            focus:ring-0  
                            focus:border-blue-500'

                        value={filters.category}
                        onChange={handleFilterChange}
                        name="category" id="category">
                          <option value="">All Categories</option>
                          <optgroup label='Income'>
                            <option value="Salary">Salary</option>
                            <option value="Freelance">Freelance</option>
                            <option value="Investment">Investment</option>
                            <option value="Gift">Gift</option>
                            <option value="Other Income">Other Income</option>
                          </optgroup>
                          <optgroup label='Expense'>
                            <option value="Food">Food</option>
                            <option value="Transport">Transport</option>
                            <option value="Shopping">Shopping</option>
                            <option value="Bills">Bills</option>
                            <option value="Entertainment">Entertainment</option>
                            <option value="Health">Health</option>
                            <option value="Education">Education</option>
                            <option value="Other Expense">Other Expense</option>

                          </optgroup>
                        </select>
                    </div>
                    <div  className='flex flex-col justify-center'>
                        <label htmlFor="type" className='flex items-center gap-2 font-semibold dark:text-gray-100'>
                            <Package size={18} className='text-blue-600 dark:text-blue-400'/>
                            Type
                        </label>
                        <select 
                            className='border border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 rounded-lg p-2 focus:outline-none focus:ring-0  focus:border-blue-500'
                            value={filters.type}
                            onChange={handleFilterChange}
                            name="type" id="type">
                            <option value="">All</option>
                            <option value="income">Income</option>
                            <option value="expense">Expense</option>
                        </select>
                    </div>
                    <div className='flex flex-col justify-center'>
                        <label htmlFor="sort" className='flex items-center gap-2 font-semibold dark:text-gray-100'>
                            <ArrowUpDown size={18} className='text-blue-600 dark:text-blue-400'/>
                            Sort By
                        </label>
                        <select 
                         className='border border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 rounded-lg p-2 focus:outline-none focus:ring-0  focus:border-blue-500'
                         value={filters.sort}
                         onChange={handleFilterChange}
                            name="sort" id="sort">
                            <option value="">Default</option>
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="highest">Highest Amount</option>
                            <option value="lowest">Lowest Amount</option>
                        </select>
                    </div>
                </div>
            </section>
            <section className='bg-white dark:bg-gray-900 p-6 border dark:border-gray-700 border-gray-100 shadow rounded-lg'>
                <h2 className="text-xl font-semibold mb-2 dark:text-gray-100">Transactions List</h2>
                <p className='text-gray-400 dark:text-gray-300 mb-2'>All your transactions will be displayed here.</p>
            
                {sortedArr.length=== 0 ? (
                    <EmptyState message={
                        transactionArr.length===0 ? "No transactions yet. Add your first transaction."
                        : "No transactions match your filters."
                    } />
                ) : (
                <div className=" bg-white dark:bg-gray-900 rounded-lg border overflow-y-scroll border-gray-300 dark:border-gray-600 max-h-[700px]">
                    <table className="w-full text-left">
                        <thead className='bg-gray-200 dark:bg-gray-800'> 
                            <tr>
                                <th className='px-6 py-4 tracking-wide dark:text-gray-300 text-gray-500 text-xs uppercase'>Title</th>
                                <th className='px-6 py-4 tracking-wide dark:text-gray-300 text-gray-500 text-xs uppercase'>Category</th>
                                <th className='px-6 py-4 tracking-wide dark:text-gray-300 text-gray-500 text-xs uppercase'>Date</th>
                                <th className='px-6 py-4 tracking-wide dark:text-gray-300 text-gray-500 text-xs uppercase'>Amount</th>
                                <th className='px-6 py-4 tracking-wide dark:text-gray-300 text-gray-500 text-xs uppercase'>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedArr.map(transaction=>(
                                <TransactionRow 
                                transaction={transaction} 
                                key={transaction.id} 
                                setDeleteId={setDeleteId} 
                                setEditId={setEditId}
                                setIsModalOpen={setIsModalOpen}/>
                            ))}
                        </tbody>
                    </table>
                </div>
                )}
            </section>
             
        </div>
       {isModalOpen && <TransactionForm onClose={setIsModalOpen} id={editId} setEditId={setEditId}/>}
        {deleteId && <DeleteDialog id={deleteId} onClose={setDeleteId} />}
        </>
       
    )
}
export default Transactions;