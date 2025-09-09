import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaCog, FaBell, FaExpandAlt } from "react-icons/fa";
import { RiMenu2Fill, RiCloseFill } from "react-icons/ri";
import { CiSearch } from "react-icons/ci";
import { FiUser, FiLock, FiSettings } from "react-icons/fi";
import { MdHelpOutline, MdFullscreen, MdFullscreenExit } from "react-icons/md";
import { RiSettings2Line } from "react-icons/ri";
import logo from "../assets/toggle-logo.png";
import profile from "../assets/profile.png";

const Navbar = ({ isCollapsed, toggleSidebar, isSidebarOpen, toggleSidebarVisibility }) => {
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const searchRef = useRef(null);

    // Handle fullscreen toggle
    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    // Handle search
    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            console.log('Searching for:', searchQuery);
            // Implement search functionality here
        }
    };

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target.closest('.dropdown-container')) {
                setIsProfileOpen(false);
                setIsNotificationsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div
            className={`fixed top-0 left-0 ${isCollapsed ? "md:left-24" : "md:left-64"
                } right-0 flex justify-between items-center bg-white shadow-md px-4 md:px-6 py-3 transition-all duration-300 z-50 border-b border-gray-200`}
        >
            {/* Left Section */}
            <div className="flex flex-row items-center gap-4">
                <img 
                    onClick={() => navigate('/dashboard')} 
                    src={logo} 
                    alt="logo" 
                    className="sm:hidden w-8 h-8 cursor-pointer hover:opacity-75 transition-opacity" 
                />
                <button
                    className="text-gray-600 hover:text-gray-800 cursor-pointer text-xl p-2 rounded-md hover:bg-gray-100 transition-all duration-200"
                    onClick={() => {
                        toggleSidebar();
                        toggleSidebarVisibility();
                    }}
                    aria-label="Toggle sidebar"
                >
                    {isSidebarOpen ? <RiCloseFill /> : <RiMenu2Fill />}
                </button>
                
                {/* Enhanced Search */}
                <form onSubmit={handleSearch} className="relative hidden sm:block">
                    <div className={`relative transition-all duration-200 ${
                        isSearchFocused ? 'transform scale-105' : ''
                    }`}>
                        <input
                            ref={searchRef}
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onFocus={() => setIsSearchFocused(true)}
                            onBlur={() => setIsSearchFocused(false)}
                            placeholder="Search resources, logs, or documentation..."
                            className="w-48 md:w-96 px-4 py-2 pl-10 pr-4 border border-gray-300 rounded-lg bg-white 
                                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent 
                                transition-all duration-200 text-sm"
                        />
                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                ×
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-2">
                {/* Mobile Search */}
                <div className="flex md:hidden">
                    <IconButton 
                        icon={<CiSearch />} 
                        onClick={() => searchRef.current?.focus()}
                        tooltip="Search"
                    />
                </div>

                {/* Fullscreen Toggle */}
                <IconButton 
                    icon={isFullscreen ? <MdFullscreenExit /> : <MdFullscreen />} 
                    onClick={toggleFullscreen}
                    tooltip={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                />

                {/* Notifications */}
                <div className="relative dropdown-container">
                    <IconButton 
                        icon={<FaBell />} 
                        badge={3} 
                        onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                        tooltip="Notifications"
                    />
                    {isNotificationsOpen && (
                        <NotificationDropdown onClose={() => setIsNotificationsOpen(false)} />
                    )}
                </div>

                {/* Settings */}
                <IconButton 
                    icon={<FiSettings />} 
                    onClick={() => navigate('/settings')}
                    tooltip="Settings"
                />

                {/* Profile Avatar with Dropdown */}
                <div className="relative dropdown-container">
                    <ProfileAvatar onClick={() => setIsProfileOpen(!isProfileOpen)} />
                    {isProfileOpen && (
                        <ProfileDropdown 
                            onNavigate={(path) => {
                                navigate(path);
                                setIsProfileOpen(false);
                            }}
                            onClose={() => setIsProfileOpen(false)}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

// Reusable Icon Button with tooltip and accessibility
const IconButton = ({ icon, badge, onClick, tooltip }) => (
    <button
        type="button"
        className="relative p-2 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        onClick={onClick}
        aria-label={tooltip}
        title={tooltip}
    >
        <span className="text-gray-700 text-lg">{icon}</span>
        {badge !== undefined && badge > 0 && (
            <span className="absolute -top-1 -right-1 bg-purple-600 text-white text-[10px] px-1.5 rounded-full">
                {badge}
            </span>
        )}
    </button>
);

// Profile Avatar Component
const ProfileAvatar = ({ onClick }) => (
    <button
        type="button"
        className="w-10 h-10 rounded-full overflow-hidden border-2 border-blue-500 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
        onClick={onClick}
        aria-label="Open profile menu"
    >
        <img src={profile} alt="User Avatar" className="rounded-full w-full aspect-square" />
    </button>
);

// Dropdown Menu Item Component
const MenuItem = ({ icon, label, onClick }) => (
    <button
        type="button"
        className="w-full text-left flex items-center px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-gray-50 cursor-pointer transition-all duration-200"
        onClick={onClick}
    >
        <span className="mr-3 text-lg">{icon}</span>
        {label}
    </button>
);

// Profile Dropdown
const ProfileDropdown = ({ onNavigate, onClose }) => (
    <div className="absolute right-0 mt-2 w-60 bg-white shadow-lg rounded-lg py-2 border border-gray-100">
        <div className="px-4 py-3 text-center border-b">
            <p className="text-sm font-semibold">User</p>
            <p className="text-blue-500 text-md">charles</p>
        </div>
        <MenuItem onClick={() => onNavigate('/profile')} icon={<FiUser />} label="Profile" />
        <MenuItem onClick={() => onNavigate('/')} icon={<MdHelpOutline />} label="Helpdesk (Ticket System)" />
        <MenuItem onClick={() => onNavigate('/')} icon={<FiLock />} label="Log Out" />
    </div>
);

// Notifications Dropdown
const NotificationDropdown = ({ onClose }) => (
    <div className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-lg py-2 border border-gray-100">
        <div className="px-4 py-2 border-b flex items-center justify-between">
            <span className="font-semibold text-gray-700">Notifications</span>
            <button onClick={onClose} className="text-sm text-blue-600 hover:underline">Close</button>
        </div>
        <div className="max-h-64 overflow-auto">
            <div className="px-4 py-3 text-sm text-gray-700 hover:bg-gray-50">New EC2 instance launched in us-east-1</div>
            <div className="px-4 py-3 text-sm text-gray-700 hover:bg-gray-50">Kubernetes cluster health: All systems nominal</div>
            <div className="px-4 py-3 text-sm text-gray-700 hover:bg-gray-50">Cost alert: Monthly spend exceeds $1,000</div>
        </div>
    </div>
);

export default Navbar;
