import React, { useState } from "react";
import { FaUser, FaSignOutAlt, FaAngleUp, FaAngleDown, FaCloud, FaServer, FaShieldAlt, FaCogs, FaDatabase, FaCloudDownloadAlt, FaChartLine, FaUserLock } from "react-icons/fa";
import { MdDashboard } from "react-icons/md";
import { SiKubernetes } from "react-icons/si";
import desktop from "../assets/desktop-dark.png";
import logo from "../assets/toggle-logo.png";
import { useNavigate } from "react-router-dom";

const Sidebar = ({ isCollapsed, isSidebarOpen, closeSidebar }) => {
    const [openMenus, setOpenMenus] = useState({});

    const toggleMenu = (menu) => {
        setOpenMenus((prev) => ({ ...prev, [menu]: !prev[menu] }));
    };

    const NavItem = ({ icon, label, dropdown, isOpen, onClick, children }) => (
        <div>
            <div
                className={`flex items-center gap-3 text-gray-300 hover:text-white cursor-pointer p-2 hover:bg-green-800 rounded-md transition-all duration-300
            ${isCollapsed && !isSidebarOpen ? "pl-3" : "pl-4"}`}
                onClick={onClick}
            >
                <div className="w-6 flex justify-start">{icon}</div>
                {(!isCollapsed || isSidebarOpen) && <span>{label}</span>}
                {dropdown && (!isCollapsed || isSidebarOpen) && <span className="ml-auto">{isOpen ? <FaAngleUp /> : <FaAngleDown />}</span>}
            </div>
            {(!isCollapsed || isSidebarOpen) && isOpen && <div className="ml-6 text-gray-400">{children}</div>}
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
                                <img src={logo} alt="logo" className="w-8 h-8 object-contain" />
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 cursor-pointer" onClick={() => { navigate("/dashboard"); closeSidebar(); }}>
                                <img src={logo} alt="logo" className="w-8 h-8 object-contain" />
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
                        <div onClick={() => { navigate("/public-cloud/aws"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- AWS</div>
                        <div onClick={() => { navigate("/public-cloud/azure"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- Azure</div>
                        <div onClick={() => { navigate("/public-cloud/gcp"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- GCP</div>
                    </NavItem>

                    <NavItem
                        icon={<FaServer />}
                        label="Private Cloud"
                        dropdown
                        isOpen={openMenus.privateCloud}
                        onClick={() => toggleMenu("privateCloud")}
                    >
                        <div onClick={() => { navigate("/private-cloud/vmware"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- VMware</div>
                        <div onClick={() => { navigate("/private-cloud/openstack"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- OpenStack</div>
                    </NavItem>

                    <NavItem
                        icon={<SiKubernetes />}
                        label="Kubernetes"
                        dropdown
                        isOpen={openMenus.kubernetes}
                        onClick={() => toggleMenu("kubernetes")}
                    >
                        <div onClick={() => { navigate("/kubernetes/clusters"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- Clusters</div>
                        <div onClick={() => { navigate("/kubernetes/workloads"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- Workloads</div>
                        <div onClick={() => { navigate("/kubernetes/services"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- Services</div>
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
                        <div onClick={() => { navigate("/resources/templates"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- Templates</div>
                        <div onClick={() => { navigate("/resources/inventory"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- Inventory</div>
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
                        <div onClick={() => { navigate("/iam/users"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- Users & Groups</div>
                        <div onClick={() => { navigate("/iam/roles"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- Roles</div>
                        <div onClick={() => { navigate("/iam/policies"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- Policies</div>
                    </NavItem>

                    <NavItem
                        icon={<FaShieldAlt />}
                        label="Security"
                        dropdown
                        isOpen={openMenus.security}
                        onClick={() => toggleMenu("security")}
                    >
                        <div onClick={() => { navigate("/security/compliance"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- Compliance</div>
                        <div onClick={() => { navigate("/security/audit-logs"); closeSidebar(); }} className="text-md font-semibold mt-2 ml-5 mb-2 hover:text-green-300">- Audit Logs</div>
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