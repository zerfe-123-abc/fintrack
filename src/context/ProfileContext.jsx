import js from "@eslint/js";
import { createContext, useEffect, useState } from "react";

export const ProfileContext = createContext();

export default function ProfileProvider({ children }) {
    const [profileData, setProfileData] = useState(JSON.parse(localStorage.getItem("profileData"))
        || {
        name: "User",
        color: "Gray"
    });

    function changeProfileData(name, color) {
        return (setProfileData({
            ...profileData,
            name,
            color
        }))

    }

    function deleteProfile() {
        setProfileData({
            name: "User",
            color: "Gray"
        })
    }
    useEffect(() => {
        localStorage.setItem("profileData", JSON.stringify(profileData));

    }, [profileData]);

    function getInitials() {
        const initials = profileData.name.slice(0, 2);
        return initials.toUpperCase();
    }
    return (
        <ProfileContext.Provider
            value={{
                profileData,
                changeProfileData,
                getInitials,
                deleteProfile
            }}
        >
            {children}
        </ProfileContext.Provider>
    )
}