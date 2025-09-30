import React, { useState } from 'react';
import { FaServer, FaDatabase, FaCloud } from 'react-icons/fa';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Azure VM Create Modal Component
const AzureVMCreateModal = ({ show, onClose, onCreate }) => {
    const [name, setName] = useState('');
    const [location, setLocation] = useState('East US');
    const [vmSize, setVmSize] = useState('Standard_DS1_v2');

    const handleSubmit = async () => {
        const payload = {
            name: name,
            location: location,
            vm_size: vmSize,
        };
        await onCreate(payload);
        onClose();
        setName('');
        setLocation('East US');
        setVmSize('Standard_DS1_v2');
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-xl font-semibold mb-4">Create Azure Virtual Machine</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">VM Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" placeholder="Your VM name" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Location</label>
                        <select value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                            <option value="East US">East US</option>
                            <option value="West US">West US</option>
                            <option value="Central US">Central US</option>
                            <option value="North Europe">North Europe</option>
                            <option value="West Europe">West Europe</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">VM Size</label>
                        <select value={vmSize} onChange={(e) => setVmSize(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                            <option value="Standard_DS1_v2">Standard_DS1_v2</option>
                            <option value="Standard_DS2_v2">Standard_DS2_v2</option>
                            <option value="Standard_B1s">Standard_B1s</option>
                            <option value="Standard_B2s">Standard_B2s</option>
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

// Azure Storage Create Modal Component
const AzureStorageCreateModal = ({ show, onClose, onCreate }) => {
    const [name, setName] = useState('');
    const [location, setLocation] = useState('East US');
    const [sku, setSku] = useState('Standard_LRS');

    const handleSubmit = async () => {
        const payload = {
            name: name,
            location: location,
            sku: sku,
        };
        await onCreate(payload);
        onClose();
        setName('');
        setLocation('East US');
        setSku('Standard_LRS');
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-xl font-semibold mb-4">Create Azure Storage Account</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Storage Account Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" placeholder="Your storage account name" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Location</label>
                        <select value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                            <option value="East US">East US</option>
                            <option value="West US">West US</option>
                            <option value="Central US">Central US</option>
                            <option value="North Europe">North Europe</option>
                            <option value="West Europe">West Europe</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">SKU</label>
                        <select value={sku} onChange={(e) => setSku(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                            <option value="Standard_LRS">Standard_LRS</option>
                            <option value="Standard_GRS">Standard_GRS</option>
                            <option value="Premium_LRS">Premium_LRS</option>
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

function PublicCloudAzure() {
    const [showVMModal, setShowVMModal] = useState(false);
    const [showStorageModal, setShowStorageModal] = useState(false);
    const [showDatabaseModal, setShowDatabaseModal] = useState(false);

    const handleCreateVM = async (payload) => {
        try {
            console.log('[DEBUG] Sending VM creation request:', payload);
            
            // Note: This will return 501 until Azure SDK is installed
            const response = await fetch('/api/v1/azure/virtual-machines/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });
            
            console.log('[DEBUG] Response status:', response.status);
            console.log('[DEBUG] Response headers:', Object.fromEntries(response.headers.entries()));
            
            // Get response text first to debug what we're actually receiving
            const responseText = await response.text();
            console.log('[DEBUG] Raw response text:', responseText);
            
            if (response.status === 501) {
                toast.warning('Azure SDK not installed. Please install Azure SDK to create resources.');
                return;
            }
            
            if (!response.ok) {
                let error;
                try {
                    // Try to parse as JSON
                    error = JSON.parse(responseText);
                } catch (parseError) {
                    console.error('[DEBUG] Failed to parse error response as JSON:', parseError);
                    console.error('[DEBUG] Response was:', responseText);
                    throw new Error(`Server returned non-JSON response: ${responseText.substring(0, 200)}...`);
                }
                throw new Error(error.detail || 'Failed to create VM');
            }
            
            // Try to parse success response
            let result;
            try {
                result = JSON.parse(responseText);
            } catch (parseError) {
                console.error('[DEBUG] Failed to parse success response as JSON:', parseError);
                console.error('[DEBUG] Response was:', responseText);
                throw new Error(`Server returned non-JSON response: ${responseText.substring(0, 200)}...`);
            }
            
            console.log('[DEBUG] Parsed response:', result);
            toast.success(`Azure VM '${payload.name}' created successfully!`);
        } catch (error) {
            console.error('[DEBUG] VM creation error:', error);
            toast.error(`Failed to create Azure VM: ${error.message}`);
        }
    };

    const handleCreateStorage = async (payload) => {
        try {
            console.log('[DEBUG] Sending Storage creation request:', payload);
            
            // Note: This will return 501 until Azure SDK is installed
            const response = await fetch('/api/v1/azure/storage/create-account', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });
            
            console.log('[DEBUG] Storage Response status:', response.status);
            console.log('[DEBUG] Storage Response headers:', Object.fromEntries(response.headers.entries()));
            
            // Get response text first to debug what we're actually receiving
            const responseText = await response.text();
            console.log('[DEBUG] Storage Raw response text:', responseText);
            
            if (response.status === 501) {
                toast.warning('Azure SDK not installed. Please install Azure SDK to create resources.');
                return;
            }
            
            if (!response.ok) {
                let error;
                try {
                    // Try to parse as JSON
                    error = JSON.parse(responseText);
                } catch (parseError) {
                    console.error('[DEBUG] Failed to parse storage error response as JSON:', parseError);
                    console.error('[DEBUG] Storage Response was:', responseText);
                    throw new Error(`Server returned non-JSON response: ${responseText.substring(0, 200)}...`);
                }
                throw new Error(error.detail || 'Failed to create storage account');
            }
            
            // Try to parse success response
            let result;
            try {
                result = JSON.parse(responseText);
            } catch (parseError) {
                console.error('[DEBUG] Failed to parse storage success response as JSON:', parseError);
                console.error('[DEBUG] Storage Response was:', responseText);
                throw new Error(`Server returned non-JSON response: ${responseText.substring(0, 200)}...`);
            }
            
            console.log('[DEBUG] Storage Parsed response:', result);
            toast.success(`Azure Storage Account '${payload.name}' created successfully!`);
        } catch (error) {
            console.error('[DEBUG] Storage creation error:', error);
            toast.error(`Failed to create Azure Storage Account: ${error.message}`);
        }
    };

    const handleCreateDatabase = () => {
        toast.info('Azure SQL Database creation coming soon!');
    };

    const azureResources = [
        {
            title: 'Virtual Machines',
            description: 'Scalable cloud computing with Windows and Linux VMs',
            icon: <FaServer className="w-8 h-8" />,
            link: '/public-cloud/azure/vm',
            actions: [
                { name: 'Create VM', handler: () => setShowVMModal(true) },
                { name: 'Manage VMs', handler: () => toast.info('Manage VMs coming soon!') },
                { name: 'Scale Sets', handler: () => toast.info('Scale Sets coming soon!') }
            ]
        },
        {
            title: 'Azure Storage',
            description: 'Secure cloud storage for files, data, and applications',
            icon: <FaCloud className="w-8 h-8" />,
            link: '/public-cloud/azure/storage',
            actions: [
                { name: 'Create Storage Account', handler: () => setShowStorageModal(true) },
                { name: 'Manage Blobs', handler: () => toast.info('Manage Blobs coming soon!') },
                { name: 'Configure Access', handler: () => toast.info('Configure Access coming soon!') }
            ]
        },
        {
            title: 'Azure SQL',
            description: 'Managed SQL databases with enterprise features',
            icon: <FaDatabase className="w-8 h-8" />,
            link: '/public-cloud/azure/sql',
            actions: [
                { name: 'Create Database', handler: handleCreateDatabase },
                { name: 'Configure Backups', handler: () => toast.info('Configure Backups coming soon!') },
                { name: 'Scale Resources', handler: () => toast.info('Scale Resources coming soon!') }
            ]
        }
    ];

    return (
        <div className="p-8 bg-gray-50 min-h-screen pt-20">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Available Resources</h1>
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

            <AzureVMCreateModal show={showVMModal} onClose={() => setShowVMModal(false)} onCreate={handleCreateVM} />
            <AzureStorageCreateModal show={showStorageModal} onClose={() => setShowStorageModal(false)} onCreate={handleCreateStorage} />

            <ToastContainer position="bottom-right" autoClose={5000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
        </div>
    );
}

export default PublicCloudAzure;