import React from 'react';
import { FaServer, FaDatabase, FaCloud } from 'react-icons/fa';

function PublicCloudAzure() {
    const azureResources = [
        {
            title: 'Virtual Machines',
            description: 'Scalable cloud computing with Windows and Linux VMs',
            icon: <FaServer className="w-8 h-8" />,
            link: '/public-cloud/azure/vm',
            actions: ['Create VM', 'Manage VMs', 'Scale Sets']
        },
        {
            title: 'Azure Storage',
            description: 'Secure cloud storage for files, data, and applications',
            icon: <FaCloud className="w-8 h-8" />,
            link: '/public-cloud/azure/storage',
            actions: ['Create Storage Account', 'Manage Blobs', 'Configure Access']
        },
        {
            title: 'Azure SQL',
            description: 'Managed SQL databases with enterprise features',
            icon: <FaDatabase className="w-8 h-8" />,
            link: '/public-cloud/azure/sql',
            actions: ['Create Database', 'Configure Backups', 'Scale Resources']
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
                                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors duration-200 flex items-center justify-between"
                                        >
                                            {action}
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
        </div>
    );
}

export default PublicCloudAzure; 