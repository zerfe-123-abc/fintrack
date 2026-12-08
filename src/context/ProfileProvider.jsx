import { useEffect, useState } from "react";
import { ProfileContext } from "./ProfileContext";
import { isValidProfile } from "../utils/backup";
import { isPlainObject, readStorageJSON, writeStorageJSON } from "../utils/storage";

const PROFILE_STORAGE_KEY = "profileData";

const DEFAULT_PROFILE = {
    name: "User",
    color: "Gray"
};

export default function ProfileProvider({ children }) {
    const [profileData, setProfileData] = useState(() => {
        const stored = readStorageJSON(
            PROFILE_STORAGE_KEY,
            DEFAULT_PROFILE,
            isPlainObject
        );
        return {
            ...DEFAULT_PROFILE,
            ...stored
        };
    });

    function changeProfileData(name, color) {
        setProfileData((prev) => ({
            ...prev,
            name,
            color
        }));
    }

    function importProfile(nextProfile) {
        if (!isValidProfile(nextProfile)) {
            return false;
        }
        setProfileData({
            name: nextProfile.name.trim(),
            color: nextProfile.color
        });
        return true;
    }

    function deleteProfile() {
        setProfileData(DEFAULT_PROFILE);
    }

    useEffect(() => {
        writeStorageJSON(PROFILE_STORAGE_KEY, profileData);
    }, [profileData]);

    function getInitials() {
        const safeName = String(profileData?.name || "U").trim() || "U";
        const initials = safeName.slice(0, 2);
        return initials.toUpperCase();
    }

    return (
        <ProfileContext.Provider
            value={{
                profileData,
                changeProfileData,
                importProfile,
                getInitials,
                deleteProfile
            }}
        >
            {children}
        </ProfileContext.Provider>
    );
}
