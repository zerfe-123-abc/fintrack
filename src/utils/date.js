const MONTH_NAMES = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
];

const FULL_MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
];

/**
 * Parses YYYY-MM-DD strings as local calendar dates to prevent UTC midnight day shifts.
 */
export function parseLocalDate(dateInput) {
    if (typeof dateInput === "string") {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateInput.trim());
        if (match) {
            const year = Number(match[1]);
            const month = Number(match[2]);
            const day = Number(match[3]);
            const localDate = new Date(year, month - 1, day);
            if (
                localDate.getFullYear() === year &&
                localDate.getMonth() === month - 1 &&
                localDate.getDate() === day
            ) {
                return localDate;
            }
            return new Date(NaN);
        }
    }
    return new Date(dateInput);
}

export function isValidMonthKey(monthKey) {
    return typeof monthKey === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(monthKey);
}

export function getCurrentMonthKey(now = new Date()) {
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
}

/**
 * Extracts a YYYY-MM month key safely from a transaction date string or Date.
 */
export function getMonthKeyFromDate(dateInput) {
    if (typeof dateInput === "string") {
        const match = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(dateInput.trim());
        if (match) {
            const candidate = `${match[1]}-${match[2]}`;
            return isValidMonthKey(candidate) ? candidate : null;
        }
    }
    const parsed = parseLocalDate(dateInput);
    if (isNaN(parsed.getTime())) {
        return null;
    }
    return getCurrentMonthKey(parsed);
}

/**
 * Shifts a YYYY-MM month key by delta months (e.g. +1 or -1).
 */
export function shiftMonthKey(monthKey, delta) {
    if (!isValidMonthKey(monthKey)) {
        return getCurrentMonthKey();
    }
    const [yearStr, monthStr] = monthKey.split("-");
    const shifted = new Date(Number(yearStr), Number(monthStr) - 1 + delta, 1);
    return getCurrentMonthKey(shifted);
}

/**
 * Formats YYYY-MM as "December 2026".
 */
export function formatMonthLabel(monthKey) {
    if (!isValidMonthKey(monthKey)) {
        return String(monthKey ?? "");
    }
    const [yearStr, monthStr] = monthKey.split("-");
    const monthName = FULL_MONTH_NAMES[Number(monthStr) - 1] ?? "";
    return `${monthName} ${yearStr}`;
}

/**
 * Formats YYYY-MM as "Dec 2026".
 */
export function formatShortMonthLabel(monthKey) {
    if (!isValidMonthKey(monthKey)) {
        return String(monthKey ?? "");
    }
    const [yearStr, monthStr] = monthKey.split("-");
    const monthName = MONTH_NAMES[Number(monthStr) - 1] ?? "";
    return `${monthName} ${yearStr}`;
}

export default function formatDate(dateString, format = "DD/MM/YYYY") {
    const date = parseLocalDate(dateString);
    if (isNaN(date.getTime())) {
        return "";
    }

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const monthShort = MONTH_NAMES[date.getMonth()];

    switch (format) {
        case "DD/MM/YYYY":
            return `${day}/${month}/${year}`;

        case "MM/DD/YYYY":
            return `${month}/${day}/${year}`;

        case "YYYY-MM-DD":
            return `${year}-${month}-${day}`;

        case "DD MMM YYYY":
            return `${day} ${monthShort} ${year}`;

        case "MMM DD, YYYY":
            return `${monthShort} ${day}, ${year}`;

        default:
            return `${day}/${month}/${year}`;
    }
}
