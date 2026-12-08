import { ProfileContext } from "../../context/ProfileContext";
import { useContext } from "react";
import { avatarColors } from "./avatarColors";
const Avatar =()=>{
    const {profileData, getInitials} = useContext(ProfileContext);
    const color = avatarColors.find(c=>c.name===profileData?.color);
    return(
        <div className={`w-12 h-12 rounded-full border shrink-0 ${color?.bg} ${color?.border} flex items-center justify-center`}>
             <span className={`text-xl font-bold ${color?.text}`}>
                  {getInitials()}
             </span>
        </div>
    )
}
export default Avatar;