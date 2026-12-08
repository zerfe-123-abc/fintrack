/**
 * Safe localStorage helpers with corruption backup preservation.
 */

function hasLocalStorage() {
    return typeof localStorage !== "undefined";
}

/**
 * Preserves raw corrupted localStorage text under a non-destructive backup key
 * before resetting the primary key to a safe fallback.
 */
export function backupCorruptedStorage(key, rawValue) {
    if (!hasLocalStorage() || rawValue === null || rawValue === undefined) {
        return null;
    }

    const baseBackupKey = `${key}_corrupt_backup`;
    const payload = JSON.stringify({
        originalKey: key,
        raw: rawValue,
        backedUpAt: new Date().toISOString()
    });

    try {
        const existingBackup = localStorage.getItem(baseBackupKey);
        const targetKey = existingBackup === null
            ? baseBackupKey
            : `${baseBackupKey}_${Date.now()}`;

        localStorage.setItem(targetKey, payload);
        return targetKey;
    } catch {
        return null;
    }
}

/**
 * Returns true if the given key currently exists in localStorage.
 */
export function hasStorageKey(key) {
    if (!hasLocalStorage()) {
        return false;
    }
    try {
        return localStorage.getItem(key) !== null;
    } catch {
        return false;
    }
}

/**
 * Safely reads and validates JSON from localStorage.
 * If stored data is malformed or fails validation, preserves the raw value
 * under a backup key and returns the fallback.
 */
export function readStorageJSON(key, fallback, validate) {
    if (!hasLocalStorage()) {
        return fallback;
    }

    let raw;
    try {
        raw = localStorage.getItem(key);
    } catch {
        return fallback;
    }

    if (raw === null) {
        return fallback;
    }

    if (raw.trim() === "") {
        backupCorruptedStorage(key, raw);
        return fallback;
    }

    try {
        const parsed = JSON.parse(raw);

        if (parsed === null) {
            return fallback;
        }

        if (typeof validate === "function" && !validate(parsed)) {
            backupCorruptedStorage(key, raw);
            return fallback;
        }

        return parsed;
    } catch {
        backupCorruptedStorage(key, raw);
        return fallback;
    }
}

/**
 * Safely serializes and writes JSON to localStorage.
 */
export function writeStorageJSON(key, value) {
    if (!hasLocalStorage()) {
        return false;
    }
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch {
        return false;
    }
}

/**
 * Checks whether a parsed JSON value is a non-null plain object.
 */
export function isPlainObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Generates a stable unique identifier with crypto.randomUUID fallback.
 */
export function generateId(prefix = "id") {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return `${prefix}_${crypto.randomUUID()}`;
    }
    const randomPart = Math.random().toString(36).slice(2, 10);
    return `${prefix}_${Date.now()}_${randomPart}`;
}
