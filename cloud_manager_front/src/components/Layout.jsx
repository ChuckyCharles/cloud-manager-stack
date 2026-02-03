import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Outlet, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import auditService from "../api/services/auditService";

const Layout = () => {
    const location = useLocation();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
    const [isLoading, setIsLoading] = useState(false);
    const { isAuthenticated, user } = useAuth();
    const { isDarkMode, colors } = useTheme();

    useEffect(() => {
        // Route change loading indicator
        setIsLoading(true);
        const timer = setTimeout(() => setIsLoading(false), 300);
        return () => clearTimeout(timer);
    }, [location]);

    useEffect(() => {
        // Log UI navigation as an audit activity event (best-effort)
        if (!isAuthenticated || !user) return;

        auditService
            .logActivity({
                action: "UI_NAVIGATE",
                resource_type: "ROUTE",
                resource_id: location.pathname,
                details: { pathname: location.pathname },
            })
            .catch(() => {
                // ignore telemetry failures
            });
    }, [isAuthenticated, user, location.pathname]);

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

    // Dynamic background based on theme
    const mainBg = isDarkMode ? 'bg-[#0a1628]' : 'bg-gray-50';
    const breadcrumbBg = isDarkMode ? 'bg-[#111d32] border-[#1e3a5f]' : 'bg-white border-gray-200';
    const breadcrumbText = isDarkMode ? 'text-gray-400' : 'text-gray-500';
    const loadingBarBg = isDarkMode ? 'bg-cyan-900' : 'bg-blue-200';
    const loadingBarFill = isDarkMode ? 'bg-cyan-500' : 'bg-blue-500';

    return (
        <div className={`flex h-screen ${mainBg} overflow-hidden transition-colors duration-300`}>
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
                <main className={`flex-1 overflow-y-auto ${mainBg} transition-colors duration-300`}>
                    {/* Breadcrumb */}
                    <div className={`${breadcrumbBg} border-b px-6 py-4 mt-16 transition-colors duration-300`}>
                        <nav className="flex" aria-label="Breadcrumb">
                            <ol className="inline-flex items-center space-x-1 md:space-x-3">
                                <li className="inline-flex items-center">
                                    <span className={`text-sm font-medium ${breadcrumbText} capitalize transition-colors duration-300`}>
                                        {location.pathname.split('/').filter(Boolean).join(' / ') || 'Overview'}
                                    </span>
                                </li>
                            </ol>
                        </nav>
                    </div>
                    
                    {/* Loading indicator */}
                    {isLoading && (
                        <div className={`fixed top-0 left-0 w-full h-1 ${loadingBarBg} z-50`}>
                            <div className={`h-full ${loadingBarFill} animate-pulse`} style={{width: '100%'}}></div>
                        </div>
                    )}
                    
                    {/* Page Content */}
                    <div className="p-6">
                        <Outlet />
                    </div>
                </main>

                {/* Footer */}
                <Footer isCollapsed={isCollapsed} />

                {/* Global toast notifications (used by navbar quick actions & pages) */}
                <ToastContainer
                    position="bottom-right"
                    autoClose={5000}
                    hideProgressBar={false}
                    newestOnTop={false}
                    closeOnClick
                    pauseOnFocusLoss
                    draggable
                    pauseOnHover
                />
            </div>
        </div>
    );
};

export default Layout;
