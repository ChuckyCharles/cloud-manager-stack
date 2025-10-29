import React, { useState } from "react";
import { FaUser, FaSignOutAlt, FaAngleUp, FaAngleDown, FaCloud, FaServer, FaShieldAlt, FaCogs, FaDatabase, FaCloudDownloadAlt, FaChartLine, FaUserLock, FaRobot } from "react-icons/fa";
import { MdDashboard } from "react-icons/md";
import { SiKubernetes } from "react-icons/si";
import desktop from "../assets/desktop-dark.png";
// import logo from "../assets/toggle-logo.png";  // Missing logo file
import { useNavigate } from "react-router-dom";

// Sub Menu Item Component
const SubMenuItem = ({ onClick, icon, children, active = false }) => (
    <button
        type="button"
        onClick={onClick}
        className={`w-full flex items-center gap-3 p-2 rounded-md text-sm transition-all duration-200
            ${active 
                ? 'bg-green-600 text-white' 
                : 'text-gray-400 hover:text-white hover:bg-green-700'
            }
            focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-50
        `}
    >
        {icon && <span className="text-xs">{icon}</span>}
        <span>{children}</span>
    </button>
);

const Sidebar = ({ isCollapsed, isSidebarOpen, closeSidebar }) => {
    const [openMenus, setOpenMenus] = useState({});

    const toggleMenu = (menu) => {
        setOpenMenus((prev) => ({ ...prev, [menu]: !prev[menu] }));
    };

    const NavItem = ({ icon, label, dropdown, isOpen, onClick, children, active = false }) => (
        <div className="mb-1">
            <button
                type="button"
                className={`w-full flex items-center gap-3 text-left cursor-pointer p-3 rounded-lg transition-all duration-200
                    ${active 
                        ? 'bg-green-700 text-white shadow-md' 
                        : 'text-gray-300 hover:text-white hover:bg-green-800'
                    }
                    ${isCollapsed && !isSidebarOpen ? 'justify-center px-2' : ''}
                    focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-50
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
                <div className={`ml-6 mt-1 space-y-1 transition-all duration-200 overflow-hidden ${
                    isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}>
                    {children}
                </div>
            )}
        </div>
    );

    const navigate = useNavigate();

    return (
        <div className={`bg-[#1E4620] text-white fixed top-0 left-0 h-screen transition-all duration-300 z-50
            ${isCollapsed && !isSidebarOpen ? "w-[6rem]" : "w-64"}
            ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
            md:relative md:translate-x-0 md:block overflow-hidden`}>
            
            {/* Logo Section */}
            <div className="p-5 border-b border-green-700 sticky top-0 bg-[#1E4620] z-10">
                <div className={`flex items-center gap-3 ${isCollapsed ? "justify-center" : ""}`}>
                    <div className="w-auto h-8 flex items-center">
                        {isCollapsed ? (
                            <div onClick={() => { navigate("/dashboard"); closeSidebar(); }} className="cursor-pointer">
                                <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                                    <span className="text-white font-bold text-sm">CM</span>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 cursor-pointer" onClick={() => { navigate("/dashboard"); closeSidebar(); }}>
                                <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                                    <span className="text-white font-bold text-sm">CM</span>
                                </div>
                                <span className="text-xl font-bold text-white">Cloud Manager</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <div className="overflow-y-auto cursor-pointer scrollbar-hide h-[calc(100vh-80px)] p-5">
                <nav className="space-y-4">
                    <NavItem
                        onClick={() => { navigate("/dashboard"); closeSidebar(); }}
                        icon={<MdDashboard />}
                        label="Dashboard"
                    />

                    {/* Infrastructure */}
                    <div className="mt-6 mb-2">
                        <p className="text-xs font-bold text-green-300 uppercase">Infrastructure</p>
                    </div>

                    <NavItem
                        icon={<FaCloud />}
                        label="Public Cloud"
                        dropdown
                        isOpen={openMenus.publicCloud}
                        onClick={() => toggleMenu("publicCloud")}
                    >
                        <SubMenuItem onClick={() => { navigate("/public-cloud/aws"); closeSidebar(); }} icon="🟠">
                            AWS
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/public-cloud/azure"); closeSidebar(); }} icon="🔵">
                            Azure
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/public-cloud/gcp"); closeSidebar(); }} icon="🔴">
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
                        <SubMenuItem onClick={() => { navigate("/private-cloud/vmware"); closeSidebar(); }} icon="⚙️">
                            VMware
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/private-cloud/openstack"); closeSidebar(); }} icon="☁️">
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
                        <SubMenuItem onClick={() => { navigate("/kubernetes/clusters"); closeSidebar(); }} icon="📊">
                            Clusters
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/kubernetes/workloads"); closeSidebar(); }} icon="📦">
                            Workloads
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/kubernetes/services"); closeSidebar(); }} icon="🔍">
                            Services
                        </SubMenuItem>
                    </NavItem>

                    {/* Resource Management */}
                    <div className="mt-6 mb-2">
                        <p className="text-xs font-bold text-green-300 uppercase">Resource Management</p>
                    </div>

                    <NavItem
                        icon={<FaDatabase />}
                        label="Resources"
                        dropdown
                        isOpen={openMenus.resources}
                        onClick={() => toggleMenu("resources")}
                    >
                        <SubMenuItem onClick={() => { navigate("/resources/templates"); closeSidebar(); }} icon="📄">
                            Templates
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/resources/inventory"); closeSidebar(); }} icon="📅">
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

                    {/* Security */}
                    <div className="mt-6 mb-2">
                        <p className="text-xs font-bold text-green-300 uppercase">Security & Compliance</p>
                    </div>

                    <NavItem
                        icon={<FaUserLock />}
                        label="Access Control"
                        dropdown
                        isOpen={openMenus.iam}
                        onClick={() => toggleMenu("iam")}
                    >
                        <SubMenuItem onClick={() => { navigate("/iam/users"); closeSidebar(); }} icon="👥">
                            Users & Groups
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/iam/roles"); closeSidebar(); }} icon="🎭">
                            Roles
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/iam/policies"); closeSidebar(); }} icon="📃">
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
                        <SubMenuItem onClick={() => { navigate("/security/compliance"); closeSidebar(); }} icon="✅">
                            Compliance
                        </SubMenuItem>
                        <SubMenuItem onClick={() => { navigate("/security/audit-logs"); closeSidebar(); }} icon="📈">
                            Audit Logs
                        </SubMenuItem>
                    </NavItem>

                    {/* User Section */}
                    <div className="mt-6 mb-2">
                        <p className="text-xs font-bold text-green-300 uppercase">User</p>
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
        </div>
    );
};

export default Sidebar;