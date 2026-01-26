import React, { useState, useEffect } from 'react';
import { FaServer, FaDatabase, FaCloud } from 'react-icons/fa';
import azureService from '../../../api/services/azureService.ts';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Virtual Machine Launch Modal Component
const AzureVMLaunchModal = ({ show, onClose, onLaunch }) => {
    const [vmName, setVmName] = useState('');
    const [location, setLocation] = useState('centralindia');
    const [vmSize, setVmSize] = useState('Standard_B1s');
    const [adminUsername, setAdminUsername] = useState('azureuser');
    const [adminPassword, setAdminPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const vmSizes = [
        { name: 'Standard_B1s', description: '1 vCPU, 1 GB RAM - Basic' },
        { name: 'Standard_B2s', description: '2 vCPU, 4 GB RAM - Basic' },
        { name: 'Standard_D2s_v3', description: '2 vCPU, 8 GB RAM - General Purpose' },
        { name: 'Standard_D4s_v3', description: '4 vCPU, 16 GB RAM - General Purpose' },
        { name: 'Standard_E2s_v3', description: '2 vCPU, 16 GB RAM - Memory Optimized' }
    ];

    const locations = [
        { code: 'centralindia', display: 'Central India' },
        { code: 'uaenorth', display: 'UAE North' },
        { code: 'italynorth', display: 'Italy North' },
        { code: 'spaincentral', display: 'Spain Central' },
        { code: 'switzerlandnorth', display: 'Switzerland North' }
    ];

    const handleSubmit = async () => {
        if (!vmName || !adminPassword) {
            toast.error('Please fill in VM name and password');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                name: vmName,
                location: location,
                vm_size: vmSize
            };
            await onLaunch(payload);
            onClose();
            // Reset form
            setVmName('');
            setAdminPassword('');
        } catch (error) {
            console.error('Launch error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-xl font-semibold mb-4">Launch Azure Virtual Machine</h2>
                <div className="space-y-4">
                    {/* VM Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Virtual Machine Name
                        </label>
                        <input
                            type="text"
                            value={vmName}
                            onChange={(e) => setVmName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="e.g., my-azure-vm"
                            required
                        />
                    </div>

                    {/* Location Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Region/Location
                        </label>
                        <select
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                        >
                            {locations.map((loc) => (
                                <option key={loc.code} value={loc.code}>{loc.display}</option>
                            ))}
                        </select>
                    </div>

                    {/* VM Size Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            VM Size
                        </label>
                        <select
                            value={vmSize}
                            onChange={(e) => setVmSize(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                        >
                            {vmSizes.map((size) => (
                                <option key={size.name} value={size.name}>
                                    {size.name} - {size.description}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Admin Username */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Admin Username
                        </label>
                        <input
                            type="text"
                            value={adminUsername}
                            onChange={(e) => setAdminUsername(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="azureuser"
                            required
                        />
                    </div>

                    {/* Admin Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Admin Password
                        </label>
                        <input
                            type="password"
                            value={adminPassword}
                            onChange={(e) => setAdminPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter strong password"
                            required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Password must be 12+ characters with uppercase, lowercase, number, and special character
                        </p>
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button 
                        onClick={onClose} 
                        className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSubmit} 
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={loading || !vmName || !adminPassword}
                    >
                        {loading ? 'Launching...' : 'Launch'}
                    </button>
                </div>
            </div>
        </div>
    );
};

// Storage Account Create Modal Component
const AzureStorageCreateModal = ({ show, onClose, onCreate }) => {
    const [accountName, setAccountName] = useState('');
    const [location, setLocation] = useState('centralindia');
    const [sku, setSku] = useState('Standard_LRS');
    const [loading, setLoading] = useState(false);

    const locations = [
        { code: 'centralindia', display: 'Central India' },
        { code: 'uaenorth', display: 'UAE North' },
        { code: 'italynorth', display: 'Italy North' },
        { code: 'spaincentral', display: 'Spain Central' },
        { code: 'switzerlandnorth', display: 'Switzerland North' }
    ];

    const skus = [
        { name: 'Standard_LRS', description: 'Locally-redundant storage' },
        { name: 'Standard_GRS', description: 'Geo-redundant storage' },
        { name: 'Standard_RAGRS', description: 'Read-access geo-redundant storage' },
        { name: 'Premium_LRS', description: 'Premium locally-redundant storage' }
    ];

    const handleSubmit = async () => {
        if (!accountName) {
            toast.error('Please provide a storage account name');
            return;
        }

        // Validate storage account name
        if (!/^[a-z0-9]{3,24}$/.test(accountName)) {
            toast.error('Storage account name must be 3-24 lowercase letters and numbers only');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                name: accountName,
                location: location,
                sku: sku
            };
            await onCreate(payload);
            onClose();
            setAccountName('');
        } catch (error) {
            console.error('Create storage error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-xl font-semibold mb-4">Create Azure Storage Account</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Storage Account Name
                        </label>
                        <input 
                            type="text" 
                            value={accountName} 
                            onChange={(e) => setAccountName(e.target.value.toLowerCase())} 
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                            placeholder="mystorageaccount123"
                            pattern="[a-z0-9]{3,24}"
                            required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            3-24 lowercase letters and numbers only
                        </p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Region/Location
                        </label>
                        <select
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            {locations.map((loc) => (
                                <option key={loc.code} value={loc.code}>{loc.display}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Replication
                        </label>
                        <select
                            value={sku}
                            onChange={(e) => setSku(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            {skus.map((skuOption) => (
                                <option key={skuOption.name} value={skuOption.name}>
                                    {skuOption.name} - {skuOption.description}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button 
                        onClick={onClose} 
                        className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSubmit} 
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={loading || !accountName}
                    >
                        {loading ? 'Creating...' : 'Create'}
                    </button>
                </div>
            </div>
        </div>
    );
};

// SQL Database Create Modal Component (Placeholder)
const AzureSQLCreateModal = ({ show, onClose, onCreate }) => {
    const [databaseName, setDatabaseName] = useState('');
    const [serverName, setServerName] = useState('');
    const [adminUsername, setAdminUsername] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [location, setLocation] = useState('centralindia');

    const locations = [
        { code: 'centralindia', display: 'Central India' },
        { code: 'uaenorth', display: 'UAE North' },
        { code: 'italynorth', display: 'Italy North' },
        { code: 'spaincentral', display: 'Spain Central' },
        { code: 'switzerlandnorth', display: 'Switzerland North' }
    ];

    const handleSubmit = async () => {
        toast.info('Azure SQL Database creation is coming soon!');
        onClose();
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-xl font-semibold mb-4">Create Azure SQL Database</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Database Name</label>
                        <input 
                            type="text" 
                            value={databaseName} 
                            onChange={(e) => setDatabaseName(e.target.value)} 
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 placeholder-gray-400" 
                            placeholder="my-database" 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Server Name</label>
                        <input 
                            type="text" 
                            value={serverName} 
                            onChange={(e) => setServerName(e.target.value)} 
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 placeholder-gray-400" 
                            placeholder="my-sql-server" 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Admin Username</label>
                        <input 
                            type="text" 
                            value={adminUsername} 
                            onChange={(e) => setAdminUsername(e.target.value)} 
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 placeholder-gray-400" 
                            placeholder="sqladmin" 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Admin Password</label>
                        <input 
                            type="password" 
                            value={adminPassword} 
                            onChange={(e) => setAdminPassword(e.target.value)} 
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 placeholder-gray-400" 
                            placeholder="Enter strong password" 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Region</label>
                        <select
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900"
                        >
                            {locations.map((loc) => (
                                <option key={loc.code} value={loc.code}>{loc.display}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                    <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Create</button>
                </div>
            </div>
        </div>
    );
};

const PublicCloudAzure = () => {
    const [showVMModal, setShowVMModal] = useState(false);
    const [showStorageModal, setShowStorageModal] = useState(false);
    const [showSQLModal, setShowSQLModal] = useState(false);
    const [showManageVMModal, setShowManageVMModal] = useState(false);
    const [showManageStorageModal, setShowManageStorageModal] = useState(false);
    const [showManageSQLModal, setShowManageSQLModal] = useState(false);

    const handleLaunchVM = async (payload) => {
        try {
            const response = await azureService.createVirtualMachine(payload);
            if (response.status === 'pending') {
                toast.info(`VM '${payload.name}' is being created in the background. This may take 2-5 minutes. Refresh the 'Manage Instances' view to see the result.`, {
                    autoClose: 8000
                });
            } else {
                toast.success('Azure VM launched successfully!');
            }
        } catch (error) {
            toast.error(`Failed to launch Azure VM: ${error.response?.data?.detail || error.message}`);
        }
    };

    const handleCreateStorage = async (payload) => {
        try {
            const response = await azureService.createStorageAccount(payload);
            if (response.status === 'pending') {
                toast.info(`Storage account '${payload.name}' is being created in the background. This may take 30-60 seconds. Refresh the 'Manage Access' view to see the result.`, {
                    autoClose: 8000
                });
            } else {
                toast.success(`Storage account '${payload.name}' created successfully!`);
            }
        } catch (error) {
            toast.error(`Failed to create storage account: ${error.response?.data?.detail || error.message}`);
        }
    };

    const handleCreateSQL = async (payload) => {
        // Placeholder for SQL database creation
        toast.info('Azure SQL Database creation is coming soon!');
    };

    const handleManageVMs = () => {
        setShowManageVMModal(true);
    };

    const handleManageStorage = () => {
        setShowManageStorageModal(true);
    };

    const handleManageSQL = () => {
        setShowManageSQLModal(true);
    };

    const azureResources = [
        {
            title: 'Virtual Machines',
            description: 'Scalable virtual servers in the cloud',
            icon: <FaServer className="w-8 h-8" />,
            actions: [
                { name: 'Launch Instance', handler: () => setShowVMModal(true) },
                { name: 'Manage Instances', handler: handleManageVMs },
                { name: 'View Templates', handler: () => toast.info('View VM templates - Coming soon!') }
            ]
        },
        {
            title: 'Blob Storage',
            description: 'Scalable object storage for any type of data',
            icon: <FaCloud className="w-8 h-8" />,
            actions: [
                { name: 'Create Bucket', handler: () => setShowStorageModal(true) },
                { name: 'Upload Files', handler: () => toast.info('Upload files - Coming soon!') },
                { name: 'Manage Access', handler: handleManageStorage }
            ]
        },
        {
            title: 'SQL Databases',
            description: 'Managed relational databases in the cloud',
            icon: <FaDatabase className="w-8 h-8" />,
            actions: [
                { name: 'Create Database', handler: () => setShowSQLModal(true) },
                { name: 'Manage Instances', handler: handleManageSQL },
                { name: 'Configure Backups', handler: () => toast.info('Configure backups - Coming soon!') }
            ]
        }
    ];

    return (
        <div className="p-8 bg-gray-50 min-h-screen pt-20">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                    <h3 className="text-3xl font-bold text-gray-900">Available Resources</h3>
                    <p className="mt-2 text-lg text-gray-600">Select an Azure resource to provision and manage</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {azureResources.map((resource, index) => (
                        <div key={index} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden">
                            <div className="p-6">
                                <div className="flex items-center mb-4">
                                    <div className="text-blue-600 bg-blue-50 p-3 rounded-lg">
                                        {resource.icon}
                                    </div>
                                    <h2 className="text-xl font-semibold ml-4 text-gray-800">{resource.title}</h2>
                                </div>
                                <p className="text-gray-600 mb-6">{resource.description}</p>
                                <div className="space-y-3">
                                    {resource.actions.map((action, actionIndex) => (
                                        <button
                                            key={actionIndex}
                                            onClick={action.handler}
                                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors duration-200 flex items-center justify-between"
                                        >
                                            {action.name}
                                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <AzureVMLaunchModal show={showVMModal} onClose={() => setShowVMModal(false)} onLaunch={handleLaunchVM} />
            <AzureStorageCreateModal show={showStorageModal} onClose={() => setShowStorageModal(false)} onCreate={handleCreateStorage} />
            <AzureSQLCreateModal show={showSQLModal} onClose={() => setShowSQLModal(false)} onCreate={handleCreateSQL} />
            
            <ManageVMModal show={showManageVMModal} onClose={() => setShowManageVMModal(false)} />
            <ManageStorageModal show={showManageStorageModal} onClose={() => setShowManageStorageModal(false)} />
            <ManageSQLModal show={showManageSQLModal} onClose={() => setShowManageSQLModal(false)} />

            <ToastContainer position="bottom-right" autoClose={5000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
        </div>
    );
};

// Manage Virtual Machines Modal
const ManageVMModal = ({ show, onClose }) => {
    const [vms, setVms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchVMs = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await azureService.getVirtualMachines();
            setVms(data);
        } catch (err) {
            console.error('Error fetching VMs:', err);
            setError(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (show) {
            fetchVMs();
        }
    }, [show]);

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl max-h-[80vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Manage Azure Virtual Machines</h2>
                    <button
                        onClick={fetchVMs}
                        disabled={loading}
                        className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        {loading ? 'Refreshing...' : 'Refresh'}
                    </button>
                </div>
                {loading ? (
                    <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <p className="ml-3 text-gray-600">Loading virtual machines...</p>
                    </div>
                ) : error ? (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-700 font-medium">Error loading VMs</p>
                        <p className="text-red-600 text-sm mt-1">{error.message || 'Failed to fetch virtual machines'}</p>
                    </div>
                ) : vms.length > 0 ? (
                    <div className="space-y-4">
                        {vms.map((vm, index) => (
                            <div key={index} className="border border-gray-200 p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900">{vm.name}</h3>
                                        <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                                            <div><span className="font-medium text-gray-700">Location:</span> <span className="text-gray-600">{vm.location}</span></div>
                                            <div><span className="font-medium text-gray-700">VM Size:</span> <span className="text-gray-600">{vm.vm_size}</span></div>
                                            <div><span className="font-medium text-gray-700">OS Type:</span> <span className="text-gray-600">{vm.os_type || 'Linux'}</span></div>
                                            <div><span className="font-medium text-gray-700">Status:</span> <span className="text-green-600 font-medium">{vm.power_state || 'Running'}</span></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                        </svg>
                        <p className="mt-2 text-gray-600">No virtual machines found</p>
                        <p className="text-sm text-gray-500 mt-1">Create your first VM using the "Launch Instance" button</p>
                    </div>
                )}
                <div className="mt-6 flex justify-end">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Close</button>
                </div>
            </div>
        </div>
    );
};

// Manage Storage Accounts Modal
const ManageStorageModal = ({ show, onClose }) => {
    const [storageAccounts, setStorageAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchStorage = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await azureService.getStorageAccounts();
            setStorageAccounts(data);
        } catch (err) {
            console.error('Error fetching storage accounts:', err);
            setError(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (show) {
            fetchStorage();
        }
    }, [show]);

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl max-h-[80vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Manage Azure Storage Accounts</h2>
                    <button
                        onClick={fetchStorage}
                        disabled={loading}
                        className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        {loading ? 'Refreshing...' : 'Refresh'}
                    </button>
                </div>
                {loading ? (
                    <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <p className="ml-3 text-gray-600">Loading storage accounts...</p>
                    </div>
                ) : error ? (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-700 font-medium">Error loading storage accounts</p>
                        <p className="text-red-600 text-sm mt-1">{error.message || 'Failed to fetch storage accounts'}</p>
                    </div>
                ) : storageAccounts.length > 0 ? (
                    <div className="space-y-4">
                        {storageAccounts.map((account, index) => (
                            <div key={index} className="border border-gray-200 p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-900">{account.name}</h3>
                                        <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                                            <div><span className="font-medium text-gray-700">Location:</span> <span className="text-gray-600">{account.location}</span></div>
                                            <div><span className="font-medium text-gray-700">Kind:</span> <span className="text-gray-600">{account.kind}</span></div>
                                            <div><span className="font-medium text-gray-700">SKU:</span> <span className="text-gray-600">{account.sku}</span></div>
                                            <div><span className="font-medium text-gray-700">Status:</span> <span className="text-green-600 font-medium">{account.status}</span></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                        </svg>
                        <p className="mt-2 text-gray-600">No storage accounts found</p>
                        <p className="text-sm text-gray-500 mt-1">Create your first storage account using the "Create Bucket" button</p>
                    </div>
                )}
                <div className="mt-6 flex justify-end">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Close</button>
                </div>
            </div>
        </div>
    );
};

// Manage SQL Databases Modal (Placeholder)
const ManageSQLModal = ({ show, onClose }) => {
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
                <h2 className="text-xl font-semibold mb-4">Manage Azure SQL Databases</h2>
                <p className="text-gray-600 mb-4">Azure SQL Database management is coming soon!</p>
                <div className="mt-6 flex justify-end">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Close</button>
                </div>
            </div>
        </div>
    );
};

export default PublicCloudAzure;
