import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Outlet, useLocation } from "react-router-dom";

const Layout = () => {
    const location = useLocation();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // Route change loading indicator
        setIsLoading(true);
        const timer = setTimeout(() => setIsLoading(false), 300);
        return () => clearTimeout(timer);
    }, [location]);

    useEffect(() => {
        const handleResize = () => {
            const isDesktop = window.innerWidth >= 768;
            setIsSidebarOpen(isDesktop);
            if (isDesktop) {
                setIsCollapsed(false);
            }
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const toggleSidebar = () => {
        setIsCollapsed(!isCollapsed);
    };

    const toggleSidebarVisibility = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const closeSidebar = () => {
        if (window.innerWidth < 768) {
            setIsSidebarOpen(false);
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Overlay for mobile sidebar */}
            {isSidebarOpen && window.innerWidth < 768 && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden transition-opacity duration-300"
                    onClick={closeSidebar}
                />
            )}
            
            {/* Sidebar */}
            <Sidebar
                isCollapsed={isCollapsed}
                isSidebarOpen={isSidebarOpen}
                closeSidebar={closeSidebar}
            />

            {/* Main Content Area */}
            <div className="flex flex-col flex-1 min-w-0 transition-all duration-300">
                {/* Navbar */}
                <Navbar
                    isCollapsed={isCollapsed}
                    toggleSidebar={toggleSidebar}
                    isSidebarOpen={isSidebarOpen}
                    toggleSidebarVisibility={toggleSidebarVisibility}
                />

                {/* Main Content with breadcrumb and loading */}
                <main className="flex-1 overflow-y-auto bg-gray-50">
                    {/* Breadcrumb */}
                    <div className="bg-white border-b px-6 py-4 mt-16">
                        <nav className="flex" aria-label="Breadcrumb">
                            <ol className="inline-flex items-center space-x-1 md:space-x-3">
                                <li className="inline-flex items-center">
                                    <span className="text-sm font-medium text-gray-500 capitalize">
                                        {location.pathname.split('/').filter(Boolean).join(' / ') || 'Dashboard'}
                                    </span>
                                </li>
                            </ol>
                        </nav>
                    </div>
                    
                    {/* Loading indicator */}
                    {isLoading && (
                        <div className="fixed top-0 left-0 w-full h-1 bg-blue-200 z-50">
                            <div className="h-full bg-blue-500 animate-pulse" style={{width: '100%'}}></div>
                        </div>
                    )}
                    
                    {/* Page Content */}
                    <div className="p-6">
                        <Outlet />
                    </div>
                </main>

                {/* Footer */}
                <Footer isCollapsed={isCollapsed} />
            </div>
        </div>
    );
};

export default Layout;
