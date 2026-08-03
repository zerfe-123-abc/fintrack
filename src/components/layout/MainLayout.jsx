import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

import { useState } from "react";
const MainLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="flex flex-col h-screen">
            <Navbar setIsSidebarOpen={setIsSidebarOpen} />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar isSidebarOpen={isSidebarOpen}
                         setIsSidebarOpen={setIsSidebarOpen}
                />
                <main className=" flex-1 overflow-y-auto bg-slate-50 
                        dark:bg-gray-950">
                    <div className="p-6 pb-12">
                        <Outlet />
                    </div>
                </main>
            </div>

        </div>
    )
}

export default MainLayout;