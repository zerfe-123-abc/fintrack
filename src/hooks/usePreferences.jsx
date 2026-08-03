import { PreferencesContext } from "../context/PreferencesContext";
import { useContext } from "react";

export function usePreferences(){
    const {preferenceData,
         savePreferences,
         deletePreferences} = useContext(PreferencesContext);

    return {
        preferenceData,
        savePreferences,
        deletePreferences
    }
}