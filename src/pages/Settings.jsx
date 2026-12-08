import { useState, useContext, useRef, useEffect } from "react";
import { avatarColors } from "../components/settings/avatarColors";
import { currencies, dateFormats } from "../components/settings/formats";

import { ProfileContext } from "../context/ProfileContext";
import { usePreferences } from "../hooks/usePreferences";
import Avatar from "../components/settings/Avatar";

import { DataContext } from "../context/DataContext";
import { useCategories } from "../hooks/useCategories";
import { useBudgets } from "../hooks/useBudgets";
import { createBackupPayload, restoreValidatedBackup } from "../utils/backup";
import ClearAllDialog from "../components/settings/ClearAllDialog";

import {
    DollarSign,
    Calendar,
    Sun,
    Moon,
    Check,
    Download,
    Upload,
    Trash2,
    TriangleAlert,
    BarChart3
} from "lucide-react";

import { FaReact } from "react-icons/fa";
import { SiTailwindcss } from "react-icons/si";

const Settings = () => {
    const {
        profileData,
        changeProfileData,
        importProfile,
        deleteProfile
    } = useContext(ProfileContext);

    const {
        preferenceData,
        savePreferences,
        importPreferences,
        deletePreferences
    } = usePreferences();

    const [profileName, setProfileName] = useState(profileData?.name || "User");
    const [profileError, setProfileError] = useState("");
    const [avatarColor, setAvatarColor] = useState(profileData?.color || "Gray");
    const [formattingData, setFormattingData] = useState(preferenceData);

    const [notification, setNotification] = useState({
        text: "",
        type: ""
    });
    const notificationTimerRef = useRef(null);
    const [isClearModalOpen, setIsClearModalOpen] = useState(false);

    useEffect(() => {
        return () => {
            if (notificationTimerRef.current) {
                clearTimeout(notificationTimerRef.current);
            }
        };
    }, []);

    const showNotification = (text, type = "success", duration = 4000) => {
        if (notificationTimerRef.current) {
            clearTimeout(notificationTimerRef.current);
        }
        setNotification({ text, type });
        notificationTimerRef.current = setTimeout(() => {
            setNotification({ text: "", type: "" });
            notificationTimerRef.current = null;
        }, duration);
    };

    const handleChange = (e) => {
        setFormattingData({
            ...formattingData,
            [e.target.name]: e.target.value
        });
    };

    const { transactionArr, importTransactions, clearTransactions } = useContext(DataContext);
    const { categories, importCategories, resetCategories } = useCategories();
    const { budgetsState, importBudgets, clearBudgets } = useBudgets();

    const handleExport = () => {
        const payload = createBackupPayload({
            transactions: transactionArr,
            categories,
            budgets: budgetsState,
            preferences: preferenceData,
            profile: profileData
        });
        const jsonData = JSON.stringify(payload, null, 2);
        const blob = new Blob([jsonData], {
            type: "application/json"
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        const now = new Date();
        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
        link.download = `fintrack-backup-${today}.json`;
        link.click();

        URL.revokeObjectURL(url);
    };

    const fileInputRef = useRef(null);
    const handleImport = (e) => {
        const file = e.target.files[0];
        if (!file) {
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const result = restoreValidatedBackup(reader.result, {
                importCategories,
                importTransactions,
                importBudgets,
                importPreferences,
                importProfile
            });

            if (result.ok) {
                setProfileName(result.data.profile.name);
                setProfileError("");
                setAvatarColor(result.data.profile.color);
                setFormattingData(result.data.preferences);
                showNotification("Full backup restored successfully", "success");
            } else {
                showNotification(result.error, "error");
            }
        };
        reader.readAsText(file);
        e.target.value = "";
    };

    const handleClearAll = () => {
        clearTransactions();
        deletePreferences();
        deleteProfile();
        resetCategories();
        clearBudgets();

        setProfileName("User");
        setProfileError("");
        setAvatarColor("Gray");
        setFormattingData({
            currency: "ETB",
            dateFormat: "DD/MM/YYYY",
            theme: "light"
        });

        showNotification("All data has been cleared", "success");
        setIsClearModalOpen(false);
    };

    const handleSaveProfile = () => {
        const trimmedName = profileName.trim();
        if (!trimmedName) {
            setProfileError("Display name cannot be empty.");
            showNotification("Please enter a valid display name.", "error");
            return;
        }
        setProfileError("");
        setProfileName(trimmedName);
        changeProfileData(trimmedName, avatarColor);
        showNotification("Profile settings saved", "success");
    };

    const handleSavePreferences = () => {
        savePreferences({
            ...formattingData,
            theme: preferenceData.theme
        });
        showNotification("Preferences saved", "success");
    };

    const handleThemeSelect = (nextTheme) => {
        if (nextTheme === preferenceData.theme) {
            return;
        }
        setFormattingData((prev) => ({
            ...prev,
            theme: nextTheme
        }));
        savePreferences({
            ...preferenceData,
            theme: nextTheme
        });
        showNotification(
            `${nextTheme === "dark" ? "Dark" : "Light"} theme enabled`,
            "success"
        );
    };

    const activeTheme = preferenceData?.theme === "dark" ? "dark" : "light";

    return (
        <div className="space-y-6 sm:space-y-8 relative">
            {notification.text && (
                <div
                    role={notification.type === "error" ? "alert" : "status"}
                    aria-live="polite"
                    className={`fixed top-5 right-5 z-50 max-w-[calc(100vw-2.5rem)] bg-surface border rounded-xl px-4 py-2.5 shadow-md font-semibold text-sm sm:text-base ${
                        notification.type === "success"
                            ? "text-forest dark:text-emerald-brand border-emerald-brand/50"
                            : "text-red-600 dark:text-red-400 border-red-300 dark:border-red-700"
                    }`}
                >
                    {notification.text}
                </div>
            )}

            <section>
                <h1 className="text-3xl font-bold text-ink">Settings</h1>
                <p className="text-muted">
                    Manage your profile, theme appearance, formatting preferences, and backups
                </p>
            </section>

            {/* 1. Profile */}
            <section className="bg-surface border border-line rounded-xl shadow-sm p-6 space-y-6 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-semibold text-ink">Profile</h2>
                        <p className="text-sm text-muted">
                            Update your display name and avatar color shown across FinTrack
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-6 items-start">
                    <div className="rounded-xl border border-line bg-elevated/60 p-4 flex items-center gap-4 min-w-0">
                        <div className="shrink-0">
                            <Avatar />
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-lg font-semibold text-ink truncate">
                                {profileData.name}
                            </h3>
                            <p className="text-sm text-muted">
                                Personal Profile
                            </p>
                            <p className="text-xs text-muted mt-1">
                                Displayed in your sidebar and exported backups
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4 min-w-0">
                        <div>
                            <label htmlFor="name" className="block font-semibold text-sm text-ink mb-1.5">
                                Display Name
                            </label>
                            <input
                                id="name"
                                aria-invalid={Boolean(profileError)}
                                aria-describedby={profileError ? "name-error" : undefined}
                                className={`text-ink bg-surface w-full border rounded-lg px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest ${
                                    profileError ? "border-red-500" : "border-line"
                                }`}
                                value={profileName}
                                onChange={(e) => {
                                    setProfileName(e.target.value);
                                    if (profileError) {
                                        setProfileError("");
                                    }
                                }}
                            />
                            {profileError && (
                                <p id="name-error" className="text-sm text-red-600 dark:text-red-400 mt-1">
                                    {profileError}
                                </p>
                            )}
                        </div>

                        <div>
                            <p className="font-semibold text-sm text-ink mb-2">Avatar Color</p>
                            <div className="flex items-center flex-wrap gap-3">
                                {avatarColors.map((avatar) => {
                                    const isSelected = avatar.name === avatarColor;
                                    return (
                                        <button
                                            key={avatar.name}
                                            type="button"
                                            aria-label={`Select ${avatar.name} avatar color`}
                                            aria-pressed={isSelected}
                                            title={avatar.name}
                                            className={`w-10 h-10 rounded-full border ${avatar.bg} ${avatar.border} inline-flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand ${
                                                isSelected
                                                    ? "scale-110 ring-2 ring-emerald-brand ring-offset-2 ring-offset-surface"
                                                    : "hover:scale-105"
                                            }`}
                                            onClick={() => setAvatarColor(avatar.name)}
                                        >
                                            {isSelected && (
                                                <Check size={16} className={avatar.text} aria-hidden="true" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="flex justify-end pt-1">
                            <button
                                type="button"
                                className="w-full sm:w-auto bg-forest hover:bg-teal-deep text-white dark:bg-emerald-brand dark:hover:bg-[#1FB66F] dark:text-[#062923] transition text-sm font-semibold rounded-lg px-5 py-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                                onClick={handleSaveProfile}
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Appearance & 3. Preferences */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Appearance */}
                <section className="border border-line p-6 rounded-xl shadow-sm bg-surface flex flex-col justify-between space-y-5 min-w-0">
                    <div>
                        <h2 className="text-xl font-semibold text-ink">Appearance</h2>
                        <p className="text-sm text-muted">
                            Switch between light and dark themes
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" role="group" aria-label="Theme selection">
                        <button
                            type="button"
                            onClick={() => handleThemeSelect("light")}
                            aria-pressed={activeTheme === "light"}
                            className={`text-left p-4 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand space-y-3 ${
                                activeTheme === "light"
                                    ? "border-forest dark:border-emerald-brand bg-mint/45 ring-2 ring-emerald-brand/25"
                                    : "border-line bg-elevated/40 hover:bg-elevated"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="p-2 rounded-lg bg-[#F1F8F5] text-[#08765C] border border-[#DCEAE3]">
                                    <Sun size={18} aria-hidden="true" />
                                </span>
                                {activeTheme === "light" && (
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-forest text-white">
                                        <Check size={12} aria-hidden="true" />
                                        Selected
                                    </span>
                                )}
                            </div>

                            <div className="rounded-lg border border-[#DCEAE3] bg-[#F1F8F5] p-2 flex items-center gap-1.5" aria-hidden="true">
                                <span className="w-4 h-7 rounded bg-[#064E49] shrink-0" />
                                <div className="flex-1 space-y-1">
                                    <span className="block h-2 w-10 rounded bg-[#08765C]" />
                                    <span className="block h-3 w-full rounded bg-white border border-[#DCEAE3]" />
                                </div>
                            </div>

                            <div>
                                <p className="font-semibold text-sm text-ink">Light</p>
                                <p className="text-xs text-muted">
                                    Soft mint canvas with crisp white cards
                                </p>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => handleThemeSelect("dark")}
                            aria-pressed={activeTheme === "dark"}
                            className={`text-left p-4 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand space-y-3 ${
                                activeTheme === "dark"
                                    ? "border-forest dark:border-emerald-brand bg-mint/45 ring-2 ring-emerald-brand/25"
                                    : "border-line bg-elevated/40 hover:bg-elevated"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="p-2 rounded-lg bg-[#12332F] text-[#24C77A] border border-[#285047]">
                                    <Moon size={18} aria-hidden="true" />
                                </span>
                                {activeTheme === "dark" && (
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-brand text-[#062923]">
                                        <Check size={12} aria-hidden="true" />
                                        Selected
                                    </span>
                                )}
                            </div>

                            <div className="rounded-lg border border-[#285047] bg-[#0B211F] p-2 flex items-center gap-1.5" aria-hidden="true">
                                <span className="w-4 h-7 rounded bg-[#063F3B] shrink-0" />
                                <div className="flex-1 space-y-1">
                                    <span className="block h-2 w-10 rounded bg-[#24C77A]" />
                                    <span className="block h-3 w-full rounded bg-[#12332F] border border-[#285047]" />
                                </div>
                            </div>

                            <div>
                                <p className="font-semibold text-sm text-ink">Dark</p>
                                <p className="text-xs text-muted">
                                    Deep forest teal surfaces for low light
                                </p>
                            </div>
                        </button>
                    </div>
                </section>

                {/* Preferences */}
                <section className="border border-line p-6 rounded-xl shadow-sm bg-surface flex flex-col justify-between space-y-5 min-w-0">
                    <div className="space-y-4">
                        <div>
                            <h2 className="text-xl font-semibold text-ink">Preferences</h2>
                            <p className="text-sm text-muted">
                                Configure default currency and date formatting
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="rounded-xl border border-line bg-elevated/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="bg-mint p-2 rounded-lg text-forest dark:text-emerald-brand shrink-0">
                                        <DollarSign size={18} aria-hidden="true" />
                                    </div>
                                    <div className="min-w-0">
                                        <label htmlFor="currency" className="font-semibold text-sm text-ink block">
                                            Currency
                                        </label>
                                        <p className="text-xs text-muted">
                                            Used across balances, budgets, and charts
                                        </p>
                                    </div>
                                </div>
                                <select
                                    value={formattingData.currency}
                                    onChange={handleChange}
                                    name="currency"
                                    id="currency"
                                    className="w-full sm:w-52 border border-line bg-surface text-ink text-sm rounded-lg px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest shrink-0"
                                >
                                    {currencies.map((currency) => (
                                        <option key={currency.code} value={currency.code}>
                                            {currency.name} ({currency.symbol})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="rounded-xl border border-line bg-elevated/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="bg-mint p-2 rounded-lg text-forest dark:text-emerald-brand shrink-0">
                                        <Calendar size={18} aria-hidden="true" />
                                    </div>
                                    <div className="min-w-0">
                                        <label htmlFor="date-format" className="font-semibold text-sm text-ink block">
                                            Date Format
                                        </label>
                                        <p className="text-xs text-muted">
                                            Applied to transactions and summaries
                                        </p>
                                    </div>
                                </div>
                                <select
                                    value={formattingData.dateFormat}
                                    onChange={handleChange}
                                    name="dateFormat"
                                    id="date-format"
                                    className="w-full sm:w-52 border border-line bg-surface text-ink text-sm rounded-lg px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand focus:border-forest shrink-0"
                                >
                                    {dateFormats.map((date) => (
                                        <option value={date.value} key={date.value}>
                                            {date.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={handleSavePreferences}
                            className="w-full sm:w-auto bg-forest hover:bg-teal-deep text-white dark:bg-emerald-brand dark:hover:bg-[#1FB66F] dark:text-[#062923] transition px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        >
                            Save Preferences
                        </button>
                    </div>
                </section>
            </div>

            {/* 4. Data Management */}
            <section className="p-6 border border-line rounded-xl shadow-sm bg-surface space-y-5 min-w-0">
                <div>
                    <h2 className="text-xl font-semibold text-ink">Data Management</h2>
                    <p className="text-sm text-muted">
                        Export full JSON backups, restore saved data, or reset your local workspace
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-line bg-elevated/40 p-4 flex flex-col justify-between gap-4">
                        <div className="flex items-start gap-3">
                            <div className="bg-mint text-forest dark:text-emerald-brand p-2 rounded-lg shrink-0">
                                <Download size={18} aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-semibold text-sm text-ink">
                                    Export Backup
                                </h3>
                                <p className="text-xs text-muted mt-1">
                                    Download all transactions, categories, monthly budgets, preferences, and profile settings in one versioned JSON file.
                                </p>
                            </div>
                        </div>

                        <button
                            id="export-data"
                            type="button"
                            onClick={handleExport}
                            className="w-full sm:w-auto self-start border border-line rounded-lg inline-flex items-center gap-2 justify-center px-4 py-2 text-sm font-semibold text-ink bg-surface hover:bg-mint/50 dark:hover:bg-elevated transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        >
                            <Download size={16} className="text-forest dark:text-emerald-brand" aria-hidden="true" />
                            Export JSON Backup
                        </button>
                    </div>

                    <div className="rounded-xl border border-line bg-elevated/40 p-4 flex flex-col justify-between gap-4">
                        <div className="flex items-start gap-3">
                            <div className="bg-mint text-forest dark:text-emerald-brand p-2 rounded-lg shrink-0">
                                <Upload size={18} aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-semibold text-sm text-ink">
                                    Import Backup
                                </h3>
                                <p className="text-xs text-muted mt-1">
                                    Validate and restore a FinTrack JSON backup file, replacing your current transactions, categories, budgets, preferences, and profile.
                                </p>
                            </div>
                        </div>

                        <button
                            id="import-data"
                            type="button"
                            onClick={() => fileInputRef.current.click()}
                            className="w-full sm:w-auto self-start border border-line rounded-lg inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-ink bg-surface hover:bg-mint/50 dark:hover:bg-elevated transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
                        >
                            <Upload size={16} className="text-forest dark:text-emerald-brand" aria-hidden="true" />
                            Import JSON Backup
                        </button>
                    </div>
                </div>

                <div className="rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50/70 dark:bg-red-950/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                        <div className="bg-red-100 dark:bg-red-950/70 text-red-600 dark:text-red-400 p-2 rounded-lg shrink-0">
                            <TriangleAlert size={18} aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                            <h3 className="font-semibold text-sm text-red-700 dark:text-red-300">
                                Clear All Data
                            </h3>
                            <p className="text-xs text-red-700/85 dark:text-red-300/85 mt-0.5">
                                Permanently delete all transactions, monthly budgets, custom categories, preferences, and profile settings. This action cannot be undone.
                            </p>
                        </div>
                    </div>

                    <button
                        id="clear-all"
                        type="button"
                        onClick={() => setIsClearModalOpen(true)}
                        className="w-full sm:w-auto shrink-0 rounded-lg inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold bg-red-600 hover:bg-red-700 text-white transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                        <Trash2 size={16} aria-hidden="true" />
                        Clear All Data
                    </button>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleImport}
                    accept=".json"
                    aria-label="Choose FinTrack JSON backup file"
                    className="hidden"
                />
            </section>

            {/* 5. About */}
            <section className="bg-surface p-6 rounded-xl shadow-sm border border-line flex flex-col md:flex-row md:items-center justify-between gap-6 min-w-0">
                <div className="flex items-start gap-4 min-w-0">
                    <div className="p-2 rounded-xl bg-mint/70 dark:bg-elevated border border-line shrink-0">
                        <img src="/favicon.svg" alt="FinTrack logo" className="w-10 h-10 rounded-lg" />
                    </div>
                    <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-bold text-lg text-ink">
                                FinTrack
                            </h2>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-mint text-forest dark:text-emerald-brand">
                                Version 1.0.0
                            </span>
                        </div>
                        <p className="text-sm text-muted max-w-xl">
                            A personal finance and monthly budgeting workspace for tracking income, expenses, category limits, and financial trends directly in your browser.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col md:items-end gap-2 shrink-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                        Built with
                    </p>
                    <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-elevated/60 text-xs font-semibold text-ink">
                            <FaReact className="text-forest dark:text-emerald-brand text-base" aria-hidden="true" />
                            React
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-elevated/60 text-xs font-semibold text-ink">
                            <SiTailwindcss className="text-forest dark:text-emerald-brand text-base" aria-hidden="true" />
                            Tailwind CSS
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-elevated/60 text-xs font-semibold text-ink">
                            <BarChart3 size={15} className="text-forest dark:text-emerald-brand" aria-hidden="true" />
                            Recharts
                        </span>
                    </div>
                </div>
            </section>

            {isClearModalOpen && (
                <ClearAllDialog onClose={setIsClearModalOpen} onConfirm={handleClearAll} />
            )}
        </div>
    );
};

export default Settings;
