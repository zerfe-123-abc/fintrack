import { useState, useContext, createElement, useRef } from "react";
import { avatarColors } from "../components/settings/avatarColors";
import { currencies, dateFormats } from "../components/settings/formats";

import { ProfileContext } from "../context/ProfileContext";
import { usePreferences } from "../hooks/usePreferences";
import Avatar from "../components/settings/Avatar";

import { DataContext } from "../context/DataContext";
import ClearAllDialog from "../components/settings/ClearAllDialog";

import {
    DollarSign,
    Calendar,
    Moon,

    Download,
    Upload,
    Trash2,
    TriangleAlert,
    BarChart3
} from "lucide-react";

import { FaReact } from "react-icons/fa";
import { SiTailwindcss } from "react-icons/si";

const Settings = () => {
    const { profileData,
        changeProfileData,
        getInitials,
        deleteProfile } = useContext(ProfileContext);

    const { preferenceData,
        savePreferences,
        deletePreferences } = usePreferences();

    const [profileName, setProfileName] = useState(profileData?.name || "User");
    const [avatarColor, setAvatarColor] = useState(profileData?.color || "Gray");
    const [formattingData, setFormattingData] = useState(preferenceData)

    const [notification, setNotification] = useState(
        {
            text: "",
            type: ""
        }

    );
    const [isClearModalOpen, setIsClearModalOpen] = useState(false)

    const handleChange = (e) => {
        setFormattingData({
            ...formattingData,
            [e.target.name]: e.target.value
        })
    }
    const { transactionArr, importTransactions, clearTransactions } = useContext(DataContext);

    const handleExport = () => {

        const jsonData = JSON.stringify(transactionArr);
        const blob = new Blob(
            [jsonData],
            {
                type: "application/json"
            }
        );
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        const today = new Date().toISOString().split("T")[0];
        link.download = `fintrack-backup-${today}.json`;
        link.click();

        URL.revokeObjectURL(url);
    }
    const fileInputRef = useRef(null);
    const handleImport = (e) => {
        const file = e.target.files[0];
        console.log(file);
        if (!file) {
            return
        }
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const importedTransactions = JSON.parse(reader.result)
                importTransactions(importedTransactions);
                setNotification({
                    text: "Transaction imported successfully",
                    type: "success"
                });

            }
            catch (error) {
                setNotification({
                    text: "Invalid back up file",
                    type: "error"
                });

            }
            setTimeout(() => {
                setNotification({
                    text: "",
                    type: ""
                })
            }, 3000)
        }
        reader.readAsText(file)
    }

    const handleClearAll = () => {
        console.log("clear clicked")
        clearTransactions();
        deletePreferences();
        deleteProfile();


        setProfileName("User");
        setAvatarColor("Gray");
        setFormattingData({
            currency: "ETB",
            dateFormat: "DD/MM/YYYY",
            theme: "light"
        });

        setNotification({
            text: "All data has been cleared",
            type: "success"
        });

        setIsClearModalOpen(false);

        setTimeout(() => {
            setNotification({
                text: "",
                type: ""
            });
        }, 4000);
    };


    return (
        <div className="space-y-8 relative">
            {
                notification.text && (
                    <div
                        className={`
                fixed
                top-5
                right-5
                font-semibold
                text-xl
                
                ${notification.type === "success"
                                ? "text-green-600"
                                : "text-red-600"
                            }
            `}
                    >
                        {notification.text}
                    </div>
                )
            }
            <section>
                <h1 className="text-3xl font-semibold dark:text-gray-100"> Settings</h1>
                <p className="text-gray-500 dark:text-gray-400">Manage your account preferences</p>
            </section>
            <section className="
                    bg-white
                    dark:bg-gray-900
                    border 
                    border-gray-100
                    dark:border-gray-700
                    rounded-xl
                    shadow-sm
                    p-8
                    grid
                    grid-cols-1
                    lg:grid-cols-3
                    gap-10
                    items-end
                    ">
                <div>
                    <h2 className="text-xl font-semibold dark:text-gray-100">Profile</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Update your profile information</p>
                    <div className="flex items-center gap-6">
                        <Avatar />
                        <div className="mt-2">
                            <h2 className="text-2xl font-semibold mt-3 dark:text-gray-100">
                                {profileData.name}
                            </h2>
                            <p className="text-gray-500 dark:text-gray-400">
                                Personal Profile
                            </p>
                        </div>

                    </div>
                    <p className="text-sm text-gray-400 mt-4 dark:text-gray-300">
                        This name will be shown across FinTrack.
                    </p>
                </div>
                <div className="space-y-2">
                    <label htmlFor="name" className="font-semibold dark:text-gray-100">Display Name</label>
                    <input
                        className="
                                   dark:text-gray-100
                                   w-full
                                   border
                                   border-gray-300
                                   dark:border-gray-500
                                   rounded-lg
                                   px-4
                                   py-1
                                   focus:border-blue-500
                                   focus:outline-none
                                   "
                        value={profileName}
                        onChange={(e) => {
                            setProfileName(e.target.value)
                        }}
                    />
                    <p className="font-semibold dark:text-gray-100">Avatar</p>

                    <div className="flex items-center flex-wrap gap-2">
                        {avatarColors.map(avatar =>
                            <div key={avatar.name}>
                                <button className={`
                                w-10 h-10 
                                rounded-full 
                                ${avatar.bg} 
                                cursor-pointer
                                ${avatar.name === avatarColor ? "scale-120 border border-green-500" : ""} `}
                                    onClick={() => {
                                        setAvatarColor(avatar.name)
                                    }}
                                >

                                </button>
                            </div>

                        )}
                    </div>

                </div>
                <button className="
                          self-end
                          bg-blue-600
                          hover:bg-blue-700
                          transition
                          text-white
                          font-medium
                          rounded-lg
                          px-6
                          py-3
                          cursor-pointer
                          "
                    onClick={() => {
                        changeProfileData(profileName, avatarColor)
                    }}
                >

                    Save Changes
                </button>
            </section>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section className="border p-4 border-gray-100 rounded-lg shadow-lg bg-white dark:bg-gray-900 dark:border-gray-700">
                    <h2 className="text-xl font-semibold dark:text-gray-100">Preferences</h2>
                    <p className="text-gray-500 mb-4 dark:text-gray-300">Customize your FinTrack experiance</p>
                    <div>

                        <div className="grid grid-cols-[2fr_1fr] items-start justify-between">
                            <div className="flex items-center gap-2">
                                <div className="bg-green-100 p-1 rounded text-green-600">
                                    <DollarSign size={16} />
                                </div>
                                <div>
                                    <label htmlFor="currency" className="font-semibold dark:text-gray-100">
                                        Currency
                                    </label>
                                    <p className="text-sm text-gray-500 mb-2 dark:text-gray-400">
                                        Choose your preferred currency
                                    </p>
                                </div>

                            </div>
                            <select
                                value={formattingData.currency}
                                onChange={handleChange}
                                name="currency"
                                id="currency"
                                className="border 
                                dark:border-gray-500
                                dark:bg-gray-900
                                dark:text-gray-100
                                border-gray-300 rounded-sm p-1 
                                     focus:ring-0 focus:border-blue-500
                                     ">
                                {currencies.map(currency => (

                                    <option key={currency.code} value={currency.code}>{currency.name} ({currency.symbol})</option>

                                ))}
                            </select>


                        </div>
                        <div className="grid grid-cols-[2fr_1fr] items-start justify-between">
                            <div className="flex items-center gap-2">
                                <div className="bg-purple-100 text-purple-600 p-1 rounded">
                                    <Calendar size={16} />
                                </div>
                                <div>
                                    <label htmlFor="date-format" className="font-semibold dark:text-gray-100 ">
                                        Date Format
                                    </label>
                                    <p className="text-sm text-gray-500 mb-2 dark:text-gray-400">
                                        Choose your preferred date format
                                    </p>
                                </div>
                            </div>
                            <select
                                value={formattingData.dateFormat}
                                onChange={handleChange}
                                name="dateFormat"

                                id="date-format"
                                className="border 
                                  dark:border-gray-500
                                dark:bg-gray-900
                                dark:text-gray-100
                                border-gray-300 rounded-sm p-1 
                                     focus:ring-0 focus:border-blue-500
                                     ">
                                {dateFormats.map(date =>
                                    <option value={date.value} key={date.value}>{date.label}</option>
                                )}
                            </select>
                        </div>
                        <div className="grid grid-cols-[2fr_1fr] items-start justify-between">
                            <div className="flex items-center gap-2">
                                <div className="bg-blue-100 text-blue-600 p-1 rounded">
                                    <Moon size={16} />
                                </div>
                                <div>
                                    <label htmlFor="theme" className="dark:text-gray-100 font-semibold">
                                        Theme
                                    </label>
                                    <p className="text-sm text-gray-500 mb-2 dark:text-gray-400">
                                        Choose your preferred theme
                                    </p>
                                </div>

                            </div>
                            <select
                                value={formattingData.theme}
                                onChange={handleChange}
                                name="theme"
                                id="theme"
                                className="border 
                                  dark:border-gray-500
                                dark:bg-gray-900
                                dark:text-gray-100
                                border-gray-300 rounded-sm p-1 
                                     focus:ring-0 focus:border-blue-500
                                     ">
                                <option value="light">Light</option>
                                <option value="dark">Dark</option>
                            </select>

                        </div>
                    </div>
                    <button
                        onClick={() => {
                            savePreferences(formattingData)
                        }}
                        className="bg-blue-600 px-4 py-1 rounded-sm text-white font-semibold hover:bg-blue-700 cursor-pointer mt-2">
                        Save
                    </button>
                </section>
                <section className="p-4 border border-gray-100 rounded-lg shadow-lg bg-white dark:bg-gray-900 dark:border-gray-700">
                    <h2 className="text-xl font-semibold dark:text-gray-100">Data Management</h2>
                    <p className="text-gray-500 mb-4 dark:text-gray-400">Manage your data and keep it safe</p>
                    <div className="grid grid-cols-[2fr_1fr] items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="bg-blue-100 text-blue-600 p-1 rounded">
                                <Download size={16} />
                            </div>
                            <div>
                                <label htmlFor="export-data" className="font-semibold dark:text-gray-100" >Export Data</label>
                                <p className="text-sm text-gray-500 mb-2 dark:text-gray-400">Download all your transactions as a JSON file</p>
                            </div>

                        </div>

                        <button onClick={handleExport}
                            className="border border-gray-300 rounded-sm flex items-center gap-2 justify-center p-1 cursor-pointer hover:bg-gray-100 
                            dark:text-gray-100
                            dark:border-gray-500
                            dark:hover:bg-gray-800">
                            <Download size={16} className="text-blue-600 " />Export
                        </button>
                    </div>
                    <div className="grid grid-cols-[2fr_1fr] items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="bg-green-100 text-green-600 p-1 rounded">
                                <Upload size={16} />
                            </div>
                            <div>
                                <label htmlFor="import-data" className="font-semibold dark:text-gray-100">Import Data</label>
                                <p className="text-sm text-gray-500 mb-2 dark:text-gray-400">Import transactions from a JSON file</p>
                            </div>
                        </div>
                        <button onClick={() => fileInputRef.current.click()}
                            className="border border-gray-300 rounded-sm flex items-center justify-center gap-2 p-1 cursor-pointer 
                            hover:bg-gray-100
                            dark:text-gray-100
                            dark:hover:bg-gray-800">
                            <Upload size={16} className="text-green-600" />Import
                        </button>
                    </div>
                    <div className="grid grid-cols-[2fr_1fr] items-center justify-between">
                        <div className="flex items-center gap-2 ">
                            <div className="bg-red-100 text-red-600 p-1 rounded">
                                <Trash2 size={16} />
                            </div>
                            <div>
                                <label htmlFor="clear-all" className="font-semibold dark:text-gray-100">Clear All Data</label>
                                <p className="text-sm text-gray-500 mb-2 dark:text-gray-400">Delete all transactions, settings and profile </p>
                            </div>
                        </div>
                        <button
                            onClick={() => {
                                setIsClearModalOpen(true);
                            }}
                            className="border border-gray-300 rounded-sm flex items-center justify-center gap-2 p-1 cursor-pointer 
                            hover:bg-gray-100
                            dark:text-gray-100
                            dark:hover:bg-gray-800">
                            <Trash2 size={16} className="text-red-600" /> Clear Data
                        </button>

                    </div>
                    <p className=" border p-1 rounded-sm border-red-400
                    flex items-center justify-center gap-2 bg-red-100 text-red-600">
                        <TriangleAlert size={18} />This section cannot be undone. Please be certain.
                    </p>
                    <div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            onChange={handleImport}
                            accept=".json"
                            className="hidden"
                        />
                    </div>
                </section>
            </div>
            <section
  className="
    grid grid-cols-2 items-center gap-20 flex-wrap
    bg-white dark:bg-gray-900
    p-4 rounded-lg shadow-lg
    border border-gray-100 dark:border-gray-700
  "
>
    <div>
        <h2 className="font-semibold dark:text-gray-100">
            About FinTrack
        </h2>

        <p className="text-sm text-gray-500 dark:text-gray-400">
            Learn more about the application
        </p>

        <div className="flex items-center gap-4 mt-3">
            <div>
                <p className="dark:text-gray-100">logo</p>
            </div>

            <div>
                <h2 className="font-semibold dark:text-gray-100">
                    FinTrack
                </h2>

                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Version 1.0.0
                </p>
            </div>
        </div>

        <p className="text-gray-600 dark:text-gray-300 mt-3">
            Your personal finance tracking companion
        </p>
    </div>

    <div>
        <p className="font-semibold dark:text-gray-100">
            Built by <em>Rahel Gedefaw</em>
            <br />
            Using
        </p>

        <div className="flex items-center gap-2 mt-3 flex-wrap">
            <div className="flex items-center gap-2">
                <FaReact className="text-sky-500 text-2xl" />
                <span className="dark:text-gray-200">React</span>
            </div>

            <div className="flex items-center gap-2">
                <SiTailwindcss className="text-cyan-500 text-2xl" />
                <span className="dark:text-gray-200">Tailwind CSS</span>
            </div>

            <div className="flex items-center gap-2">
                <BarChart3 className="text-indigo-500 text-2xl" />
                <span className="dark:text-gray-200">Recharts</span>
            </div>
        </div>
    </div>
</section>
            {isClearModalOpen && <ClearAllDialog onClose={setIsClearModalOpen} onConfirm={handleClearAll} />}
        </div>
    )
}
export default Settings;