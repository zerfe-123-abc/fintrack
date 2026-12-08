import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

import { useState } from "react";

const MainLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="min-h-dvh flex flex-col bg-sidebar text-ink">
            <Navbar
                isSidebarOpen={isSidebarOpen}
                setIsSidebarOpen={setIsSidebarOpen}
            />
            <div className="flex flex-1 min-w-0">
                <Sidebar
                    isSidebarOpen={isSidebarOpen}
                    setIsSidebarOpen={setIsSidebarOpen}
                />
                <div className="flex-1 min-w-0 flex flex-col md:py-4">
                    <main className="flex-1 min-w-0 bg-app text-ink md:rounded-l-3xl dark:md:border-y dark:md:border-l dark:md:border-[#1E4F46]/60">
                        <div className="p-4 sm:p-6 pb-12">
                            <Outlet />
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
};

export default MainLayout;
