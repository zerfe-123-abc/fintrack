import TransactionForm from '../components/transactions/TransactionForm.jsx';
import TransactionRow from '../components/transactions/TransactionRow.jsx';
import DeleteDialog from '../components/transactions/DeleteDialog.jsx';
import EmptyState from '../components/transactions/EmptyState.jsx';

import { useState, useContext, useMemo } from 'react';
import { DataContext } from '../context/DataContext.jsx';
import { useCategories } from '../hooks/useCategories.jsx';
import { filterTransactions } from '../utils/transactionFilters.js';

import {
  Tags,
  Package,
  ArrowUpDown,
  Plus,
  RotateCcw
} from "lucide-react";

const DEFAULT_FILTERS = {
    categoryId: "",
    type: "",
    sort: ""
};

const Transactions = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { transactionArr } = useContext(DataContext);
    const { categories } = useCategories();
    const [deleteId, setDeleteId] = useState(null);
    const [editId, setEditId] = useState(null);

    const [filters, setFilters] = useState(DEFAULT_FILTERS);
    const [search, setSearch] = useState('');

    const hasActiveFilters = Boolean(
        search || filters.categoryId || filters.type || filters.sort
    );

    const incomeCategories = useMemo(
        () => categories.filter((cat) => cat.type === "income"),
        [categories]
    );
    const expenseCategories = useMemo(
        () => categories.filter((cat) => cat.type === "expense"),
        [categories]
    );

    const handleFilterChange = (e) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        });
    };

    const handleResetFilters = () => {
        setSearch("");
        setFilters(DEFAULT_FILTERS);
    };

    const filteredArr = filterTransactions(
        transactionArr,
        categories,
        filters,
        search
    );

    const sortedArr = [...filteredArr].sort((a, b) => {
        if (filters.sort === "highest") {
            return b.amount - a.amount;
        }
        if (filters.sort === "lowest") {
            return a.amount - b.amount;
        }
        if (filters.sort === "newest") {
            return new Date(b.date) - new Date(a.date);
        }
        if (filters.sort === "oldest") {
            return new Date(a.date) - new Date(b.date);
        }
        return 0;
    });

    return (
        <>
            <div className="space-y-8">
                <section className="flex flex-wrap justify-between items-start gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-ink">Transactions</h1>
                        <p className="text-muted">Manage your income and expenses</p>
                    </div>
                    <button
                        type="button"
                        className="bg-forest hover:bg-teal-deep text-white dark:bg-emerald-brand dark:hover:bg-[#1FB66F] dark:text-[#062923] transition rounded-lg text-sm font-semibold px-4 py-2.5 flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        onClick={() => {
                            setEditId(null);
                            setIsModalOpen(true);
                        }}
                    >
                        <Plus size={18} aria-hidden="true" />
                        Add Transaction
                    </button>
                </section>
                <section className='bg-surface p-6 border border-line rounded-xl shadow-sm space-y-6 min-w-0'>
                    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                        <input
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                            }}
                            type="search"
                            aria-label="Search transactions"
                            placeholder="Search by title, description, or category..."
                            className="border border-line bg-surface text-ink px-3 py-2 w-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest"
                        />
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="px-4 py-2 rounded-lg text-sm font-semibold border border-line bg-elevated text-ink hover:bg-mint/70 dark:hover:bg-[#22584E] flex items-center justify-center gap-2 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                            >
                                <RotateCcw size={15} />
                                Reset Filters
                            </button>
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:grid-cols-3">
                        <div className='flex flex-col justify-center gap-1.5'>
                            <label htmlFor="categoryId" className='flex items-center gap-2 font-semibold text-sm text-ink'>
                                <Tags size={18} className='text-forest dark:text-emerald-brand' /> Category
                            </label>
                            <select
                                className='border border-line bg-surface text-ink rounded-lg px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest'
                                value={filters.categoryId}
                                onChange={handleFilterChange}
                                name="categoryId"
                                id="categoryId"
                            >
                                <option value="">All Categories</option>
                                <optgroup label='Income'>
                                    {incomeCategories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.isArchived ? `${cat.name} (Archived)` : cat.name}
                                        </option>
                                    ))}
                                </optgroup>
                                <optgroup label='Expense'>
                                    {expenseCategories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.isArchived ? `${cat.name} (Archived)` : cat.name}
                                        </option>
                                    ))}
                                </optgroup>
                            </select>
                        </div>
                        <div className='flex flex-col justify-center gap-1.5'>
                            <label htmlFor="type" className='flex items-center gap-2 font-semibold text-sm text-ink'>
                                <Package size={18} className='text-forest dark:text-emerald-brand' />
                                Type
                            </label>
                            <select
                                className='border border-line bg-surface text-ink rounded-lg px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest'
                                value={filters.type}
                                onChange={handleFilterChange}
                                name="type"
                                id="type"
                            >
                                <option value="">All</option>
                                <option value="income">Income</option>
                                <option value="expense">Expense</option>
                            </select>
                        </div>
                        <div className='flex flex-col justify-center gap-1.5'>
                            <label htmlFor="sort" className='flex items-center gap-2 font-semibold text-sm text-ink'>
                                <ArrowUpDown size={18} className='text-forest dark:text-emerald-brand' />
                                Sort By
                            </label>
                            <select
                                className='border border-line bg-surface text-ink rounded-lg px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest'
                                value={filters.sort}
                                onChange={handleFilterChange}
                                name="sort"
                                id="sort"
                            >
                                <option value="">Default</option>
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="highest">Highest Amount</option>
                                <option value="lowest">Lowest Amount</option>
                            </select>
                        </div>
                    </div>
                </section>
                <section className='bg-surface p-6 border border-line shadow-sm rounded-xl min-w-0'>
                    <h2 className="text-xl font-semibold mb-1 text-ink">Transactions List</h2>
                    <p className='text-sm text-muted mb-4'>
                        Filter, search, edit, or delete your recorded transactions
                    </p>

                    {sortedArr.length === 0 ? (
                        <EmptyState
                            message={
                                transactionArr.length === 0
                                    ? "No transactions yet. Add your first transaction."
                                    : "No transactions match your filters."
                            }
                        />
                    ) : (
                        <div className="bg-surface rounded-xl border border-line overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className='bg-elevated border-b border-line'>
                                    <tr>
                                        <th className='px-4 py-3.5 tracking-wide text-muted text-xs uppercase'>Title</th>
                                        <th className='px-4 py-3.5 tracking-wide text-muted text-xs uppercase'>Category</th>
                                        <th className='px-4 py-3.5 tracking-wide text-muted text-xs uppercase'>Date</th>
                                        <th className='px-4 py-3.5 tracking-wide text-muted text-xs uppercase'>Amount</th>
                                        <th className='px-4 py-3.5 tracking-wide text-muted text-xs uppercase'>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedArr.map((transaction) => (
                                        <TransactionRow
                                            transaction={transaction}
                                            key={transaction.id}
                                            setDeleteId={setDeleteId}
                                            setEditId={setEditId}
                                            setIsModalOpen={setIsModalOpen}
                                        />
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
            {isModalOpen && (
                <TransactionForm
                    key={editId ?? "new"}
                    onClose={setIsModalOpen}
                    id={editId}
                    setEditId={setEditId}
                />
            )}
            {deleteId && <DeleteDialog id={deleteId} onClose={setDeleteId} />}
        </>
    );
};

export default Transactions;
