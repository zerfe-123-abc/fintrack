import { NavLink } from "react-router-dom";
import Avatar from "../settings/Avatar";

import { navigation } from "../../constants/navigation";
import { ProfileContext } from "../../context/ProfileContext";
import { useContext } from "react";

import {
   XIcon
} from "lucide-react"
const Sidebar = ({isSidebarOpen, setIsSidebarOpen}) => {
  const { profileData } = useContext(ProfileContext);
  return (
    <div
      className={`
fixed
inset-0

w-72
z-50

bg-white
dark:bg-gray-900

border-r
border-gray-300
dark:border-gray-800

flex
flex-col

transition-transform
duration-300

md:static
md:translate-x-0

${isSidebarOpen
          ? "translate-x-0"
          : "-translate-x-full"
        }
`}
    >
      <div className="
         px-5
         py-3
         border-b
         border-gray-200
         dark:border-gray-800

         flex items-center justify-between
      ">
        <div>
        <h1 className="
          text-2xl
          font-bold
          text-blue-600
        ">
          FinTrack
        </h1>
        <p className="
          text-sm
          text-gray-500
          dark:text-gray-400
         ">
          Personal Finance
        </p>
        </div>
        <div>
          <button
           onClick={()=>setIsSidebarOpen(false)} 
           className="dark:text-gray-100 cursor-pointer md:hidden">
            <XIcon/>
          </button>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-3 py-6 ">
        {navigation.map((nav) => {
          const Icon = nav.icon;
          return (
            <NavLink
              key={nav.path}
              to={nav.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-100
    ${isActive
                  ? "bg-blue-100 dark:bg-blue-300"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`
              }
            >
              <Icon size={20} />
              <span>{nav.label}</span>
            </NavLink>
          )
        })}
      </div>
      <div className="
    border-t
    border-gray-200
    dark:border-gray-800
    p-4
">
        <div className="
        flex
        items-center
        gap-3
        p-3
        rounded-lg
        hover:bg-gray-100
        dark:hover:bg-gray-800
        transition
    ">
          <Avatar />

          <div>
            <h3 className="
                font-semibold
                text-gray-900
                dark:text-gray-100
            ">
              {profileData.name}
            </h3>

            <p className="
                text-sm
                text-gray-500
                dark:text-gray-400
            ">
              Personal Profile
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
export default Sidebar;