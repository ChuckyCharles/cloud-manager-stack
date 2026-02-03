import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaBell, FaPlus, FaFileAlt, FaShieldAlt } from "react-icons/fa";
import { RiMenu2Fill, RiCloseFill } from "react-icons/ri";
import { CiSearch } from "react-icons/ci";
import { FiUser, FiLock, FiSettings } from "react-icons/fi";
import { MdHelpOutline, MdFullscreen, MdFullscreenExit } from "react-icons/md";
import logo from "../assets/toggle-logo.png";
import profile from "../assets/profile.png";
import { useTheme } from "../context/ThemeContext";
import AddResourceModal from "./Modals/AddResourceModal";
import RunReportModal from "./Modals/RunReportModal";
import CreatePolicyModal from "./Modals/CreatePolicyModal";

const Navbar = ({ isCollapsed, toggleSidebar, isSidebarOpen, toggleSidebarVisibility }) => {
    const navigate = useNavigate();
    const { isDarkMode, colors } = useTheme();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const searchRef = useRef(null);
    
    // Modal states
    const [isAddResourceModalOpen, setIsAddResourceModalOpen] = useState(false);
    const [isRunReportModalOpen, setIsRunReportModalOpen] = useState(false);
    const [isCreatePolicyModalOpen, setIsCreatePolicyModalOpen] = useState(false);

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

    // Theme-based styles
    const navbarBg = isDarkMode ? 'bg-[#111d32] border-[#1e3a5f]' : 'bg-white border-gray-200';
    const textColor = isDarkMode ? 'text-gray-300' : 'text-gray-700';
    const searchBg = isDarkMode ? 'bg-[#0a1628] border-[#1e3a5f] text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400';
    const iconButtonBg = isDarkMode ? 'border-[#1e3a5f] hover:bg-[#1a2942]' : 'border-gray-200 hover:bg-gray-100';
    const accentColor = isDarkMode ? 'text-cyan-400' : 'text-blue-600';

    return (
        <div
            className={`fixed top-0 left-0 ${isCollapsed ? "md:left-24" : "md:left-64"
                } right-0 flex justify-between items-center ${navbarBg} shadow-md px-4 md:px-6 py-3 transition-all duration-300 z-50 border-b`}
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
                    className={`${textColor} hover:${isDarkMode ? 'text-white' : 'text-gray-800'} cursor-pointer text-xl p-2 rounded-md ${isDarkMode ? 'hover:bg-[#1a2942]' : 'hover:bg-gray-100'} transition-all duration-200`}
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
                            className={`w-48 md:w-96 px-4 py-2 pl-10 pr-4 border rounded-lg ${searchBg}
                                focus:outline-none focus:ring-2 ${isDarkMode ? 'focus:ring-cyan-500 focus:border-cyan-500' : 'focus:ring-blue-500 focus:border-transparent'} 
                                transition-all duration-200 text-sm`}
                        />
                        <FaSearch className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'} text-sm`} />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${isDarkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                ×
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Right Section - Action Buttons */}
            <div className="flex items-center gap-2">
                {/* Quick Action Buttons - Hidden on mobile */}
                <div className="hidden lg:flex items-center gap-2">
                    <ActionButton 
                        icon={<FaPlus />} 
                        label="Add Resource"
                        isDarkMode={isDarkMode}
                        onClick={() => setIsAddResourceModalOpen(true)}
                    />
                    <ActionButton 
                        icon={<FaFileAlt />} 
                        label="Run Report"
                        isDarkMode={isDarkMode}
                        onClick={() => setIsRunReportModalOpen(true)}
                    />
                    <ActionButton 
                        icon={<FaShieldAlt />} 
                        label="Create Policy"
                        isDarkMode={isDarkMode}
                        onClick={() => setIsCreatePolicyModalOpen(true)}
                    />
                </div>

                {/* Mobile Search */}
                <div className="flex md:hidden">
                    <IconButton 
                        icon={<CiSearch />} 
                        onClick={() => searchRef.current?.focus()}
                        tooltip="Search"
                        isDarkMode={isDarkMode}
                    />
                </div>

                {/* Fullscreen Toggle */}
                <IconButton 
                    icon={isFullscreen ? <MdFullscreenExit /> : <MdFullscreen />} 
                    onClick={toggleFullscreen}
                    tooltip={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                    isDarkMode={isDarkMode}
                />

                {/* Notifications */}
                <div className="relative dropdown-container">
                    <IconButton 
                        icon={<FaBell />} 
                        badge={4} 
                        onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                        tooltip="Notifications"
                        isDarkMode={isDarkMode}
                    />
                    {isNotificationsOpen && (
                        <NotificationDropdown onClose={() => setIsNotificationsOpen(false)} isDarkMode={isDarkMode} />
                    )}
                </div>

                {/* Settings */}
                <IconButton 
                    icon={<FiSettings />} 
                    onClick={() => navigate('/settings')}
                    tooltip="Settings"
                    isDarkMode={isDarkMode}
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
                            isDarkMode={isDarkMode}
                        />
                    )}
                </div>
            </div>
            
            {/* Modals */}
            <AddResourceModal 
                isOpen={isAddResourceModalOpen} 
                onClose={() => setIsAddResourceModalOpen(false)}
            />
            <RunReportModal 
                isOpen={isRunReportModalOpen} 
                onClose={() => setIsRunReportModalOpen(false)}
                onStarted={() => {
                    navigate('/security/compliance');
                }}
            />
            <CreatePolicyModal 
                isOpen={isCreatePolicyModalOpen} 
                onClose={() => setIsCreatePolicyModalOpen(false)}
                onCreated={() => {
                    navigate('/iam/policies');
                }}
            />
        </div>
    );
};

// Action Button Component (for Add Resource, Run Report, etc.)
const ActionButton = ({ icon, label, onClick, isDarkMode }) => (
    <button
        type="button"
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
            ${isDarkMode 
                ? 'bg-[#1a2942] text-gray-300 hover:bg-[#243b53] border border-[#1e3a5f]' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
            }
        `}
        onClick={onClick}
    >
        <span className={isDarkMode ? 'text-cyan-400' : 'text-blue-600'}>{icon}</span>
        <span className="hidden xl:inline">{label}</span>
    </button>
);

// Reusable Icon Button with tooltip and accessibility
const IconButton = ({ icon, badge, onClick, tooltip, isDarkMode }) => (
    <button
        type="button"
        className={`relative p-2 border rounded-md cursor-pointer transition
            ${isDarkMode 
                ? 'border-[#1e3a5f] hover:bg-[#1a2942] text-gray-400 hover:text-white' 
                : 'border-gray-200 hover:bg-gray-100 text-gray-700'
            }
            focus:outline-none focus:ring-2 ${isDarkMode ? 'focus:ring-cyan-500' : 'focus:ring-blue-500'}
        `}
        onClick={onClick}
        aria-label={tooltip}
        title={tooltip}
    >
        <span className="text-lg">{icon}</span>
        {badge !== undefined && badge > 0 && (
            <span className={`absolute -top-1 -right-1 ${isDarkMode ? 'bg-cyan-500' : 'bg-purple-600'} text-white text-[10px] px-1.5 rounded-full`}>
                {badge}
            </span>
        )}
    </button>
);

// Profile Avatar Component
const ProfileAvatar = ({ onClick }) => (
    <button
        type="button"
        className="w-10 h-10 rounded-full overflow-hidden border-2 border-cyan-500 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500"
        onClick={onClick}
        aria-label="Open profile menu"
    >
        <img src={profile} alt="User Avatar" className="rounded-full w-full aspect-square" />
    </button>
);

// Dropdown Menu Item Component
const MenuItem = ({ icon, label, onClick, isDarkMode }) => (
    <button
        type="button"
        className={`w-full text-left flex items-center px-4 py-3 cursor-pointer transition-all duration-200
            ${isDarkMode 
                ? 'text-gray-300 hover:text-cyan-400 hover:bg-[#1a2942]' 
                : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
            }
        `}
        onClick={onClick}
    >
        <span className="mr-3 text-lg">{icon}</span>
        {label}
    </button>
);

// Profile Dropdown
const ProfileDropdown = ({ onNavigate, onClose, isDarkMode }) => (
    <div className={`absolute right-0 mt-2 w-60 shadow-lg rounded-lg py-2 border
        ${isDarkMode 
            ? 'bg-[#111d32] border-[#1e3a5f]' 
            : 'bg-white border-gray-100'
        }
    `}>
        <div className={`px-4 py-3 text-center border-b ${isDarkMode ? 'border-[#1e3a5f]' : 'border-gray-100'}`}>
            <p className={`text-sm font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>User</p>
            <p className={`text-md ${isDarkMode ? 'text-cyan-400' : 'text-blue-500'}`}>charles</p>
        </div>
        <MenuItem onClick={() => onNavigate('/profile')} icon={<FiUser />} label="Profile" isDarkMode={isDarkMode} />
        <MenuItem onClick={() => onNavigate('/')} icon={<MdHelpOutline />} label="Helpdesk (Ticket System)" isDarkMode={isDarkMode} />
        <MenuItem onClick={() => onNavigate('/')} icon={<FiLock />} label="Log Out" isDarkMode={isDarkMode} />
    </div>
);

// Notifications Dropdown
const NotificationDropdown = ({ onClose, isDarkMode }) => (
    <div className={`absolute right-0 mt-2 w-80 shadow-lg rounded-lg py-2 border
        ${isDarkMode 
            ? 'bg-[#111d32] border-[#1e3a5f]' 
            : 'bg-white border-gray-100'
        }
    `}>
        <div className={`px-4 py-2 border-b flex items-center justify-between ${isDarkMode ? 'border-[#1e3a5f]' : 'border-gray-100'}`}>
            <span className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>Notifications</span>
            <button onClick={onClose} className={`text-sm ${isDarkMode ? 'text-cyan-400 hover:text-cyan-300' : 'text-blue-600 hover:underline'}`}>Close</button>
        </div>
        <div className="max-h-64 overflow-auto">
            <NotificationItem 
                title="AWS EC2 Instance"
                description="High CPU usage detected"
                type="warning"
                isDarkMode={isDarkMode}
            />
            <NotificationItem 
                title="GCP Storage Bucket"
                description="Public access enabled"
                type="error"
                isDarkMode={isDarkMode}
            />
            <NotificationItem 
                title="Azure VM"
                description="Instance stopped"
                type="info"
                isDarkMode={isDarkMode}
            />
            <NotificationItem 
                title="Cost Alert"
                description="Monthly spend exceeds $1,000"
                type="warning"
                isDarkMode={isDarkMode}
            />
        </div>
    </div>
);

// Notification Item Component
const NotificationItem = ({ title, description, type, isDarkMode }) => {
    const typeColors = {
        warning: isDarkMode ? 'border-l-yellow-500 bg-yellow-500/10' : 'border-l-yellow-500 bg-yellow-50',
        error: isDarkMode ? 'border-l-red-500 bg-red-500/10' : 'border-l-red-500 bg-red-50',
        info: isDarkMode ? 'border-l-blue-500 bg-blue-500/10' : 'border-l-blue-500 bg-blue-50',
        success: isDarkMode ? 'border-l-green-500 bg-green-500/10' : 'border-l-green-500 bg-green-50',
    };

    return (
        <div className={`px-4 py-3 border-l-4 ${typeColors[type]} ${isDarkMode ? 'hover:bg-[#1a2942]' : 'hover:bg-gray-50'} cursor-pointer transition-colors`}>
            <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{title}</p>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{description}</p>
        </div>
    );
};

export default Navbar;
