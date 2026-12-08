import { useEffect, useState } from "react";
import { PreferencesContext } from "./PreferencesContext";
import { isValidPreferences } from "../utils/backup";
import { isPlainObject, readStorageJSON, writeStorageJSON } from "../utils/storage";

const PREFERENCES_STORAGE_KEY = "preferenceData";

const DEFAULT_PREFERENCES = {
  currency: "ETB",
  dateFormat: "DD/MM/YYYY",
  theme: "light"
};

export default function PreferencesProvider({ children }) {
  const [preferenceData, setPreferenceData] = useState(() => {
    const stored = readStorageJSON(
      PREFERENCES_STORAGE_KEY,
      DEFAULT_PREFERENCES,
      isPlainObject
    );
    return {
      ...DEFAULT_PREFERENCES,
      ...stored
    };
  });

  function savePreferences(preferences) {
    setPreferenceData(preferences);
  }

  function importPreferences(nextPreferences) {
    if (!isValidPreferences(nextPreferences)) {
      return false;
    }
    setPreferenceData({
      currency: nextPreferences.currency,
      dateFormat: nextPreferences.dateFormat,
      theme: nextPreferences.theme
    });
    return true;
  }

  function deletePreferences() {
    setPreferenceData(DEFAULT_PREFERENCES);
  }

  useEffect(() => {
    writeStorageJSON(PREFERENCES_STORAGE_KEY, preferenceData);

    if (preferenceData.theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [preferenceData]);

  return (
    <PreferencesContext.Provider
      value={{
        preferenceData,
        savePreferences,
        importPreferences,
        deletePreferences
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}
