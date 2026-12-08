import { useEffect, useState } from "react";
import { DataContext } from "./DataContext";
import { useCategories } from "../hooks/useCategories";
import {
    findCategoryById,
    findCategoryByNameAndType,
    migrateTransactionsWithCategories
} from "../utils/categoryHelpers";
import { readStorageJSON, writeStorageJSON } from "../utils/storage";

const TRANSACTIONS_STORAGE_KEY = "transaction";

export default function DataProvider({ children }) {
    const { categories, mergeCategories } = useCategories();

    const [initialMigration] = useState(() => {
        const stored = readStorageJSON(TRANSACTIONS_STORAGE_KEY, [], Array.isArray);
        return migrateTransactionsWithCategories(stored, categories);
    });

    const [transactionArr, setTransactionArr] = useState(
        initialMigration.migratedTransactions
    );

    useEffect(() => {
        if (initialMigration.newCategories.length > 0) {
            mergeCategories(initialMigration.newCategories);
        }
    }, [initialMigration.newCategories, mergeCategories]);

    useEffect(() => {
        writeStorageJSON(TRANSACTIONS_STORAGE_KEY, transactionArr);
    }, [transactionArr]);

    function resolveAndSyncTransaction(txData, isUpdate = false) {
        if (isUpdate && txData.categoryId) {
            const currentCat = findCategoryById(categories, txData.categoryId);
            if (currentCat && (!txData.category || currentCat.name === txData.category)) {
                return txData;
            }
            const byName = findCategoryByNameAndType(categories, txData.category, txData.type);
            if (byName) {
                return {
                    ...txData,
                    categoryId: byName.id
                };
            }
        }

        const { migratedTransactions, newCategories } = migrateTransactionsWithCategories(
            [txData],
            categories
        );
        if (newCategories.length > 0) {
            mergeCategories(newCategories);
        }
        return migratedTransactions[0];
    }

    function addTransaction(transactionData) {
        const transactionWId = resolveAndSyncTransaction({
            ...transactionData,
            id: Date.now()
        });

        setTransactionArr((prev) => [...prev, transactionWId]);
    }

    function deleteTransaction(id) {
        setTransactionArr((prev) =>
            prev.filter((transaction) => transaction.id !== id)
        );
    }

    function updateTransaction(updatedTransaction) {
        const normalized = resolveAndSyncTransaction(updatedTransaction, true);
        setTransactionArr((prev) =>
            prev.map((transaction) =>
                transaction.id === normalized.id ? normalized : transaction
            )
        );
    }

    function importTransactions(transactions) {
        if (!Array.isArray(transactions)) {
            return false;
        }
        setTransactionArr(transactions);
        return true;
    }

    function clearTransactions() {
        setTransactionArr([]);
    }

    return (
        <DataContext.Provider
            value={{
                transactionArr,
                importTransactions,
                addTransaction,
                deleteTransaction,
                updateTransaction,
                clearTransactions
            }}
        >
            {children}
        </DataContext.Provider>
    );
}
