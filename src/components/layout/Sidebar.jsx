import { useContext, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { X as XIcon } from "lucide-react";
import Avatar from "../settings/Avatar";
import { navigation } from "../../constants/navigation";
import { ProfileContext } from "../../context/ProfileContext";

const Sidebar = ({ isSidebarOpen, setIsSidebarOpen }) => {
  const { profileData } = useContext(ProfileContext);

  useEffect(() => {
    if (!isSidebarOpen || typeof document === "undefined") {
      return undefined;
    }
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsSidebarOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isSidebarOpen, setIsSidebarOpen]);

  return (
    <>
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/45 backdrop-blur-[1px] z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed
          top-0
          bottom-0
          left-0
          w-72
          z-50
          bg-sidebar
          border-r
          border-white/10
          flex
          flex-col
          shadow-2xl
          transition-transform
          duration-300
          md:sticky
          md:top-0
          md:bottom-auto
          md:left-auto
          md:z-auto
          md:h-dvh
          md:shrink-0
          md:translate-x-0
          md:border-r-0
          md:shadow-none
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1 rounded-xl bg-white/10 border border-white/10 shrink-0">
              <img src="/favicon.svg" alt="" className="w-7 h-7 rounded-lg" />
            </div>
            <div>
              <p className="text-xl font-bold text-white leading-tight tracking-tight">
                FinTrack
              </p>
              <p className="text-xs text-[#9AC4B5]">
                Personal Finance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-[#DDF5E9] hover:bg-white/10 cursor-pointer md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
          >
            <XIcon size={20} />
          </button>
        </div>

        <nav aria-label="Main navigation" className="flex flex-1 min-h-0 flex-col gap-1 px-3 py-5 overflow-y-auto">
          <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8EB7A9]">
            Navigation
          </p>
          {navigation.map((nav) => {
            const Icon = nav.icon;
            return (
              <NavLink
                key={nav.path}
                to={nav.path}
                onClick={() => setIsSidebarOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand ${
                    isActive
                      ? "bg-white/12 text-white font-semibold border border-white/15 shadow-xs"
                      : "text-[#CBE4DA] hover:bg-white/8 hover:text-white border border-transparent"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={19}
                      className={
                        isActive
                          ? "text-emerald-brand shrink-0"
                          : "text-[#94C3B4] group-hover:text-[#DDF5E9] shrink-0"
                      }
                    />
                    <span className="truncate">{nav.label}</span>
                    {isActive && (
                      <span
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-brand shadow-[0_0_8px_#24C77A] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="px-1.5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#8EB7A9]">
            User Account
          </p>
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/8 border border-white/10">
            <div className="shrink-0 rounded-full ring-2 ring-white/15">
              <Avatar />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-white truncate">
                {profileData.name}
              </p>
              <p className="text-xs text-[#9AC4B5]">
                Personal Profile
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
