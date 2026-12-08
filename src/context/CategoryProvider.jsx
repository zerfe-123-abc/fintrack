import { useCallback, useEffect, useMemo, useState } from "react";
import { CategoryContext } from "./CategoryContext";
import { createDefaultCategories } from "../constants/defaultCategories";
import {
    findCategoryById,
    isValidCategoryArray,
    normalizeCategoryName,
    normalizeCategoryType,
    pickCategoryColor,
    sanitizeStoredCategories,
    validateCategoryName
} from "../utils/categoryHelpers";
import {
    generateId,
    hasStorageKey,
    readStorageJSON,
    writeStorageJSON
} from "../utils/storage";

const CATEGORIES_STORAGE_KEY = "categories";

function loadInitialCategories() {
    if (!hasStorageKey(CATEGORIES_STORAGE_KEY)) {
        const defaults = createDefaultCategories();
        writeStorageJSON(CATEGORIES_STORAGE_KEY, defaults);
        return defaults;
    }

    const stored = readStorageJSON(CATEGORIES_STORAGE_KEY, null, isValidCategoryArray);
    if (stored === null) {
        return createDefaultCategories();
    }

    return sanitizeStoredCategories(stored);
}

export default function CategoryProvider({ children }) {
    const [categories, setCategories] = useState(loadInitialCategories);

    useEffect(() => {
        writeStorageJSON(CATEGORIES_STORAGE_KEY, categories);
    }, [categories]);

    const activeCategories = useMemo(
        () => categories.filter((cat) => !cat.isArchived),
        [categories]
    );

    const archivedCategories = useMemo(
        () => categories.filter((cat) => cat.isArchived),
        [categories]
    );

    const getCategoriesByType = useCallback(
        (type, { includeArchived = false } = {}) => {
            const normalizedType = normalizeCategoryType(type);
            return categories.filter(
                (cat) =>
                    cat.type === normalizedType &&
                    (includeArchived || !cat.isArchived)
            );
        },
        [categories]
    );

    const getCategoryById = useCallback(
        (id) => findCategoryById(categories, id),
        [categories]
    );

    const addCategory = useCallback(
        ({ name, type, color }) => {
            const normalizedType = normalizeCategoryType(type);
            const validationError = validateCategoryName(name, normalizedType, categories);
            if (validationError) {
                return { ok: false, error: validationError };
            }

            const now = new Date().toISOString();
            const newCategory = {
                id: generateId("cat"),
                name: normalizeCategoryName(name),
                type: normalizedType,
                color: typeof color === "string" && color.trim() !== ""
                    ? color.trim()
                    : pickCategoryColor(categories.length),
                isDefault: false,
                isArchived: false,
                archivedAt: null,
                createdAt: now,
                updatedAt: now
            };

            setCategories((prev) => [...prev, newCategory]);
            return { ok: true, category: newCategory };
        },
        [categories]
    );

    const renameCategory = useCallback(
        (id, newName) => {
            const target = findCategoryById(categories, id);
            if (!target) {
                return { ok: false, error: "Category not found" };
            }

            const validationError = validateCategoryName(
                newName,
                target.type,
                categories,
                id
            );
            if (validationError) {
                return { ok: false, error: validationError };
            }

            const trimmedName = normalizeCategoryName(newName);
            const updatedAt = new Date().toISOString();
            const updatedCategory = {
                ...target,
                name: trimmedName,
                updatedAt
            };

            setCategories((prev) =>
                prev.map((cat) => (cat.id === id ? updatedCategory : cat))
            );
            return { ok: true, category: updatedCategory };
        },
        [categories]
    );

    const updateCategoryColor = useCallback((id, color) => {
        if (typeof color !== "string" || color.trim() === "") {
            return;
        }
        const updatedAt = new Date().toISOString();
        setCategories((prev) =>
            prev.map((cat) =>
                cat.id === id ? { ...cat, color: color.trim(), updatedAt } : cat
            )
        );
    }, []);

    const archiveCategory = useCallback((id) => {
        const now = new Date().toISOString();
        setCategories((prev) =>
            prev.map((cat) =>
                cat.id === id && !cat.isArchived
                    ? { ...cat, isArchived: true, archivedAt: now, updatedAt: now }
                    : cat
            )
        );
    }, []);

    const restoreCategory = useCallback((id) => {
        const now = new Date().toISOString();
        setCategories((prev) =>
            prev.map((cat) =>
                cat.id === id && cat.isArchived
                    ? { ...cat, isArchived: false, archivedAt: null, updatedAt: now }
                    : cat
            )
        );
    }, []);

    const deleteCategory = useCallback((id) => {
        setCategories((prev) => prev.filter((cat) => cat.id !== id));
    }, []);

    const mergeCategories = useCallback((incomingCategories) => {
        if (!Array.isArray(incomingCategories) || incomingCategories.length === 0) {
            return;
        }

        const sanitizedIncoming = sanitizeStoredCategories(incomingCategories);
        if (sanitizedIncoming.length === 0) {
            return;
        }

        setCategories((prev) => {
            const next = [...prev];
            let added = false;

            for (const item of sanitizedIncoming) {
                const exists = next.some(
                    (existing) =>
                        existing.id === item.id ||
                        (existing.type === item.type &&
                            normalizeCategoryName(existing.name).toLowerCase() ===
                            normalizeCategoryName(item.name).toLowerCase())
                );
                if (!exists) {
                    next.push(item);
                    added = true;
                }
            }

            return added ? next : prev;
        });
    }, []);

    const importCategories = useCallback((nextCategories) => {
        if (!isValidCategoryArray(nextCategories)) {
            return false;
        }
        setCategories(sanitizeStoredCategories(nextCategories));
        return true;
    }, []);

    const resetCategories = useCallback(() => {
        setCategories(createDefaultCategories());
    }, []);

    const value = useMemo(
        () => ({
            categories,
            activeCategories,
            archivedCategories,
            getCategoriesByType,
            getCategoryById,
            addCategory,
            renameCategory,
            updateCategoryColor,
            archiveCategory,
            restoreCategory,
            deleteCategory,
            mergeCategories,
            importCategories,
            resetCategories
        }),
        [
            categories,
            activeCategories,
            archivedCategories,
            getCategoriesByType,
            getCategoryById,
            addCategory,
            renameCategory,
            updateCategoryColor,
            archiveCategory,
            restoreCategory,
            deleteCategory,
            mergeCategories,
            importCategories,
            resetCategories
        ]
    );

    return (
        <CategoryContext.Provider value={value}>
            {children}
        </CategoryContext.Provider>
    );
}
