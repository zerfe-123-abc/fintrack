import { Link } from "react-router-dom";
import { Menu } from "lucide-react";

const Navbar = ({ isSidebarOpen, setIsSidebarOpen }) => {
    return (
        <header className="sticky top-0 z-30 md:hidden py-3 px-4 bg-sidebar flex items-center gap-3 border-b border-sidebar-line">
            <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={isSidebarOpen}
                className="p-1.5 rounded-lg text-[#DDF5E9] hover:bg-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand"
            >
                <Menu size={24} />
            </button>

            <Link
                to="/"
                className="flex items-center gap-2 text-xl font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-brand rounded-md px-1"
            >
                <img src="/favicon.svg" alt="" className="w-7 h-7 rounded-md" />
                <span>FinTrack</span>
            </Link>
        </header>
    );
};

export default Navbar;
