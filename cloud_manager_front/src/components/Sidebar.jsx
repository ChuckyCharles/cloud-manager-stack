import React, { useState } from "react";
import { FaUser, FaSignOutAlt, FaAngleDown, FaCloud, FaServer, FaShieldAlt, FaCogs, FaDatabase, FaChartLine, FaUserLock, FaRobot, FaMoon, FaSun, FaQuestionCircle, FaAws } from "react-icons/fa";
import { MdDashboard } from "react-icons/md";
import { SiKubernetes, SiGooglecloud } from "react-icons/si";
import { VscAzure } from "react-icons/vsc";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

// Sub Menu Item Component
const SubMenuItem = ({ onClick, icon, children, active = false, isDarkMode }) => (
    <button
        type="button"
        onClick={onClick}
        className={`w-full flex items-center gap-3 p-2 rounded-md text-sm transition-all duration-200
            ${active
                ? isDarkMode ? 'bg-cyan-600 text-white' : 'bg-green-600 text-white'
                : isDarkMode ? 'text-gray-400 hover:text-white hover:bg-cyan-700/50' : 'text-gray-400 hover:text-white hover:bg-green-700'
            }
            focus:outline-none focus:ring-2 focus:ring-opacity-50
            ${isDarkMode ? 'focus:ring-cyan-400' : 'focus:ring-green-400'}
        `}
    >
        {icon && <span className="text-base flex items-center justify-center w-5 h-5">{icon}</span>}
        <span>{children}</span>
    </button>
);

const Sidebar = ({ isCollapsed, isSidebarOpen, closeSidebar }) => {
    const [openMenus, setOpenMenus] = useState({});
    const { isDarkMode, toggleTheme, colors } = useTheme();
    const { hasRole } = useAuth();

    const toggleMenu = (menu) => {
        setOpenMenus((prev) => ({ ...prev, [menu]: !prev[menu] }));
    };

    const NavItem = ({ icon, label, dropdown, isOpen, onClick, children, active = false }) => (
        <div className="mb-1">
            <button
                type="button"
                className={`w-full flex items-center gap-3 text-left cursor-pointer p-3 rounded-lg transition-all duration-200
                    ${active
                        ? isDarkMode ? 'bg-cyan-700/50 text-white shadow-md' : 'bg-green-700 text-white shadow-md'
                        : isDarkMode ? 'text-gray-300 hover:text-white hover:bg-cyan-800/30' : 'text-gray-300 hover:text-white hover:bg-green-800'
                    }
                    ${isCollapsed && !isSidebarOpen ? 'justify-center px-2' : ''}
                    focus:outline-none focus:ring-2 focus:ring-opacity-50
                    ${isDarkMode ? 'focus:ring-cyan-400' : 'focus:ring-green-400'}
                `}
                onClick={onClick}
                aria-expanded={dropdown ? isOpen : undefined}
                aria-label={dropdown ? `${label} menu` : label}
            >
                <div className={`flex items-center justify-center w-6 h-6 ${isCollapsed && !isSidebarOpen ? 'text-xl' : 'text-lg'}`}>
                    {icon}
                </div>
                {(!isCollapsed || isSidebarOpen) && (
                    <>
                        <span className="flex-1 font-medium">{label}</span>
                        {dropdown && (
                            <span className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                                <FaAngleDown />
                            </span>
                        )}
                    </>
                )}
            </button>
            {(!isCollapsed || isSidebarOpen) && dropdown && (
                <div className={`ml-6 mt-1 space-y-1 transition-all duration-200 overflow-hidden ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                    }`}>
                    {children}
                </div>
            )}
        </div>
    );

    const navigate = useNavigate();

    // Dynamic sidebar background based on theme
    const sidebarBg = isDarkMode ? 'bg-[#0d1929]' : 'bg-[#1E4620]';
    const borderColor = isDarkMode ? 'border-cyan-900/50' : 'border-green-700';
    const sectionLabelColor = isDarkMode ? 'text-cyan-400' : 'text-green-300';

    return (
        <div className={`${sidebarBg} text-white fixed top-0 left-0 h-screen transition-all duration-300 z-50
            ${isCollapsed && !isSidebarOpen ? "w-[6rem]" : "w-64"}
            ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
            md:relative md:translate-x-0 md:block overflow-y-auto flex flex-col`}>

            {/* Logo Section */}
            <div className={`flex-shrink-0 p-5 border-b ${borderColor} sticky top-0 ${sidebarBg} z-10`}>
                <div className={`flex items-center gap-3 ${isCollapsed ? "justify-center" : ""}`}>
                    <div className="w-auto h-8 flex items-center">
                        {isCollapsed ? (
                            <div onClick={() => { navigate("/dashboard"); closeSidebar(); }} className="cursor-pointer">
                                <div className={`w-8 h-8 ${isDarkMode ? 'bg-cyan-500' : 'bg-green-500'} rounded-lg flex items-center justify-center`}>
                                    <FaCloud className="text-white text-sm" />
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 cursor-pointer" onClick={() => { navigate("/dashboard"); closeSidebar(); }}>
                                <div className={`w-8 h-8 ${isDarkMode ? 'bg-cyan-500' : 'bg-green-500'} rounded-lg flex items-center justify-center`}>
                                    <FaCloud className="text-white text-sm" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-lg font-bold text-white leading-tight">CLOUD</span>
                                    <span className={`text-xs font-semibold ${isDarkMode ? 'text-cyan-400' : 'text-green-300'} leading-tight`}>COMMAND</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Navigation - Scrollable area */}
            <div className="overflow-y-auto min-h-0 cursor-pointer sidebar-scroll flex-1 p-5 pr-3">
                <nav className="space-y-4">
                    <NavItem
                        onClick={() => { navigate("/dashboard"); closeSidebar(); }}
                        icon={<MdDashboard />}
                        label="Overview"
                    />

                    {/* Infrastructure */}
                    <div className="mt-6 mb-2">
                        <p className={`text-xs font-bold ${sectionLabelColor} uppercase`}>Infrastructure</p>
                    </div>

                    <NavItem
                        icon={<FaCloud />}
                        label="Public Cloud"
                        dropdown
                        isOpen={openMenus.publicCloud}
                        onClick={() => toggleMenu("publicCloud")}
                    >
                        <SubMenuItem onClick={() => { navigate("/public-cloud/aws"); closeSidebar(); }} icon={<FaAws className="text-orange-500" />} isDarkMode={isDarkMode}>
                            AWS
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/public-cloud/azure"); closeSidebar(); }} icon={<VscAzure className="text-blue-500" />} isDarkMode={isDarkMode}>
                            Azure
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/public-cloud/gcp"); closeSidebar(); }} icon={<SiGooglecloud className="text-blue-600" />} isDarkMode={isDarkMode}>
                            GCP
                        </SubMenuItem>
                    </NavItem>

                    <NavItem
                        icon={<FaServer />}
                        label="Private Cloud"
                        dropdown
                        isOpen={openMenus.privateCloud}
                        onClick={() => toggleMenu("privateCloud")}
                    >
                        <SubMenuItem onClick={() => { navigate("/private-cloud/vmware"); closeSidebar(); }} icon="⚙️" isDarkMode={isDarkMode}>
                            VMware
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/private-cloud/openstack"); closeSidebar(); }} icon="☁️" isDarkMode={isDarkMode}>
                            OpenStack
                        </SubMenuItem>
                    </NavItem>

                    <NavItem
                        icon={<SiKubernetes />}
                        label="Kubernetes"
                        dropdown
                        isOpen={openMenus.kubernetes}
                        onClick={() => toggleMenu("kubernetes")}
                    >
                        <SubMenuItem onClick={() => { navigate("/kubernetes/clusters"); closeSidebar(); }} icon="📊" isDarkMode={isDarkMode}>
                            Clusters
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/kubernetes/workloads"); closeSidebar(); }} icon="📦" isDarkMode={isDarkMode}>
                            Workloads
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/kubernetes/services"); closeSidebar(); }} icon="🔍" isDarkMode={isDarkMode}>
                            Services
                        </SubMenuItem>
                    </NavItem>

                    {/* Resource Management */}
                    <div className="mt-6 mb-2">
                        <p className={`text-xs font-bold ${sectionLabelColor} uppercase`}>Resource Management</p>
                    </div>

                    <NavItem
                        icon={<FaDatabase />}
                        label="Resources"
                        dropdown
                        isOpen={openMenus.resources}
                        onClick={() => toggleMenu("resources")}
                    >
                        <SubMenuItem onClick={() => { navigate("/resources/templates"); closeSidebar(); }} icon="📄" isDarkMode={isDarkMode}>
                            Templates
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/resources/inventory"); closeSidebar(); }} icon="📅" isDarkMode={isDarkMode}>
                            Inventory
                        </SubMenuItem>
                    </NavItem>

                    <NavItem
                        onClick={() => { navigate("/cost-management"); closeSidebar(); }}
                        icon={<FaChartLine />}
                        label="Cost Management"
                    />

                    <NavItem
                        onClick={() => { navigate("/monitoring"); closeSidebar(); }}
                        icon={<FaCogs />}
                        label="Monitoring"
                    />

                    <NavItem
                        onClick={() => { navigate("/ai-assistant"); closeSidebar(); }}
                        icon={<FaRobot />}
                        label="AI Assistant"
                    />

                    {/* Security - visible to admins only */}
                    {hasRole("admin") && (
                        <>
                            <div className="mt-6 mb-2">
                                <p className={`text-xs font-bold ${sectionLabelColor} uppercase`}>Security & Compliance</p>
                            </div>

                            <NavItem
                                icon={<FaUserLock />}
                                label="Access Control"
                                dropdown
                                isOpen={openMenus.iam}
                                onClick={() => toggleMenu("iam")}
                            >
                                <SubMenuItem onClick={() => { navigate("/iam/users"); closeSidebar(); }} icon="👥" isDarkMode={isDarkMode}>
                                    Users & Groups
                                </SubMenuItem>
                                <SubMenuItem onClick={() => { navigate("/iam/roles"); closeSidebar(); }} icon="🎭" isDarkMode={isDarkMode}>
                                    Roles
                                </SubMenuItem>
                                <SubMenuItem onClick={() => { navigate("/iam/policies"); closeSidebar(); }} icon="📃" isDarkMode={isDarkMode}>
                                    Policies
                                </SubMenuItem>
                            </NavItem>

                            <NavItem
                                icon={<FaShieldAlt />}
                                label="Security"
                                dropdown
                                isOpen={openMenus.security}
                                onClick={() => toggleMenu("security")}
                            >
                                <SubMenuItem onClick={() => { navigate("/security/compliance"); closeSidebar(); }} icon="✅" isDarkMode={isDarkMode}>
                                    Compliance
                                </SubMenuItem>
                                <SubMenuItem onClick={() => { navigate("/security/audit-logs"); closeSidebar(); }} icon="📈" isDarkMode={isDarkMode}>
                                    Audit Logs
                                </SubMenuItem>
                            </NavItem>
                        </>
                    )}

                    {/* User Section */}
                    <div className="mt-6 mb-2">
                        <p className={`text-xs font-bold ${sectionLabelColor} uppercase`}>User</p>
                    </div>

                    <NavItem
                        onClick={() => { navigate("/profile"); closeSidebar(); }}
                        icon={<FaUser />}
                        label="Profile"
                    />

                    <NavItem
                        onClick={() => { navigate("/login"); closeSidebar(); }}
                        icon={<FaSignOutAlt />}
                        label="Log Out"
                    />
                </nav>
            </div>

            {/* Bottom Section - Help & Theme Toggle */}
            <div className={`flex-shrink-0 p-4 border-t ${borderColor} ${sidebarBg}`}>
                {/* Help & Support */}
                {(!isCollapsed || isSidebarOpen) && (
                    <button
                        type="button"
                        className={`w-full flex items-center gap-3 p-3 rounded-lg mb-3 transition-all duration-200
                            ${isDarkMode ? 'text-gray-400 hover:text-white hover:bg-cyan-800/30' : 'text-gray-300 hover:text-white hover:bg-green-800'}
                        `}
                        onClick={() => { /* Add help functionality */ }}
                    >
                        <FaQuestionCircle className="text-lg" />
                        <span className="font-medium">Help & Support</span>
                    </button>
                )}

                {/* Dark/Light Mode Toggle */}
                <button
                    type="button"
                    onClick={toggleTheme}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-200
                        ${isDarkMode
                            ? 'bg-cyan-900/30 text-cyan-400 hover:bg-cyan-800/50 border border-cyan-700/50'
                            : 'bg-green-800/50 text-green-200 hover:bg-green-700 border border-green-600/50'
                        }
                        ${isCollapsed && !isSidebarOpen ? 'justify-center' : ''}
                    `}
                    aria-label="Toggle dark/light mode"
                >
                    {isDarkMode ? (
                        <>
                            <FaSun className="text-lg text-yellow-400" />
                            {(!isCollapsed || isSidebarOpen) && (
                                <span className="font-medium">Light Mode</span>
                            )}
                        </>
                    ) : (
                        <>
                            <FaMoon className="text-lg text-blue-300" />
                            {(!isCollapsed || isSidebarOpen) && (
                                <span className="font-medium">Dark Mode</span>
                            )}
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
