import React, { useState } from 'react';
import { FaTimes, FaAws, FaCloud, FaServer, FaDocker } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const AddResourceModal = ({ isOpen, onClose }) => {
    const [selectedTab, setSelectedTab] = useState('public');
    const navigate = useNavigate();

    if (!isOpen) return null;

    const publicCloudProviders = [
        {
            name: 'AWS',
            icon: <FaAws className="text-4xl text-orange-500" />,
            description: 'Amazon Web Services',
            path: '/infrastructure/public-cloud/aws'
        },
        {
            name: 'Azure',
            icon: <FaCloud className="text-4xl text-blue-500" />,
            description: 'Microsoft Azure',
            path: '/infrastructure/public-cloud/azure'
        },
        {
            name: 'GCP',
            icon: <FaCloud className="text-4xl text-yellow-500" />,
            description: 'Google Cloud Platform',
            path: '/infrastructure/public-cloud/gcp'
        }
    ];

    const privateCloudProviders = [
        {
            name: 'VMware',
            icon: <FaServer className="text-4xl text-gray-600" />,
            description: 'VMware vSphere/vCenter',
            path: '/infrastructure/private-cloud/vmware'
        },
        {
            name: 'OpenStack',
            icon: <FaCloud className="text-4xl text-red-600" />,
            description: 'OpenStack Infrastructure',
            path: '/infrastructure/private-cloud/openstack'
        },
        {
            name: 'Kubernetes',
            icon: <FaDocker className="text-4xl text-blue-600" />,
            description: 'Kubernetes Clusters',
            path: '/infrastructure/private-cloud/kubernetes'
        }
    ];

    const handleProviderSelect = (path) => {
        navigate(path);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-white">Add Resource</h2>
                    <button
                        onClick={onClose}
                        className="text-white hover:text-gray-200 transition-colors"
                    >
                        <FaTimes size={24} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200">
                    <button
                        onClick={() => setSelectedTab('public')}
                        className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                            selectedTab === 'public'
                                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                                : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                        }`}
                    >
                        Public Cloud
                    </button>
                    <button
                        onClick={() => setSelectedTab('private')}
                        className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                            selectedTab === 'private'
                                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                                : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                        }`}
                    >
                        Private Cloud
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {(selectedTab === 'public' ? publicCloudProviders : privateCloudProviders).map((provider) => (
                            <button
                                key={provider.name}
                                onClick={() => handleProviderSelect(provider.path)}
                                className="group relative p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:shadow-xl transition-all duration-300 bg-white"
                            >
                                <div className="flex flex-col items-center text-center space-y-4">
                                    <div className="transform group-hover:scale-110 transition-transform duration-300">
                                        {provider.icon}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                                            {provider.name}
                                        </h3>
                                        <p className="text-sm text-gray-600">
                                            {provider.description}
                                        </p>
                                    </div>
                                    <div className="absolute inset-0 bg-blue-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl -z-10"></div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-4 flex justify-end border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddResourceModal;
