import { createContext, useEffect, useState } from "react";

export const PreferencesContext = createContext();

export default function PreferencesProvider({ children }) {

  const [preferenceData, setPreferenceData] = useState(
    JSON.parse(localStorage.getItem("preferenceData")) || {
      currency: "ETB",
      dateFormat: "DD/MM/YYYY",
      theme: "light"
    }
  );

  function savePreferences(preferences) {
    setPreferenceData(preferences);
  }
  function deletePreferences(){
  setPreferenceData({
      currency: "ETB",
      dateFormat: "DD/MM/YYYY",
      theme: "light"})
  }
  useEffect(() => {
    localStorage.setItem("preferenceData", JSON.stringify(preferenceData))

    if (preferenceData.theme === "dark") {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [preferenceData])


  return (
    <PreferencesContext.Provider
      value={{
        preferenceData,
        savePreferences, 
        deletePreferences
      }}>
      {children}
    </PreferencesContext.Provider>
  )
}