import React, { useState, useEffect } from 'react';
import { FaServer, FaDatabase, FaCloud, FaPlus, FaTimes } from 'react-icons/fa';
import { gcpService } from '../../../api/services/gcpService';

function PublicCloudGCP() {
    const [showInstanceModal, setShowInstanceModal] = useState(false);
    const [showBucketModal, setShowBucketModal] = useState(false);
    const [showSqlModal, setShowSqlModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Instance creation state
    const [instanceForm, setInstanceForm] = useState({
        name: '',
        zone: 'us-central1-a',
        machine_type: 'e2-micro',
        image_family: 'debian-11'
    });

    // Bucket creation state
    const [bucketForm, setBucketForm] = useState({
        name: '',
        location: 'US'
    });

    // SQL creation state
    const [sqlForm, setSqlForm] = useState({
        name: '',
        database_version: 'POSTGRES_13',
        tier: 'db-f1-micro',
        region: 'us-central1'
    });

    // Dropdown data
    const [zones, setZones] = useState([]);
    const [machineTypes, setMachineTypes] = useState([]);
    const [images, setImages] = useState([]);
    const [loadingZones, setLoadingZones] = useState(false);
    const [loadingMachineTypes, setLoadingMachineTypes] = useState(false);
    const [loadingImages, setLoadingImages] = useState(false);

    // Load zones on component mount
    useEffect(() => {
        loadZones();
    }, []);

    // Load machine types when zone changes
    useEffect(() => {
        if (instanceForm.zone) {
            loadMachineTypes(instanceForm.zone);
        }
    }, [instanceForm.zone]);

    // Load images on component mount
    useEffect(() => {
        loadImages();
    }, []);

    const loadZones = async () => {
        setLoadingZones(true);
        try {
            const zonesData = await gcpService.getZones();
            setZones(zonesData);
        } catch (error) {
            console.error('Error loading zones:', error);
        } finally {
            setLoadingZones(false);
        }
    };

    const loadMachineTypes = async (zone) => {
        setLoadingMachineTypes(true);
        try {
            const machineTypesData = await gcpService.getMachineTypes(zone);
            setMachineTypes(machineTypesData);
        } catch (error) {
            console.error('Error loading machine types:', error);
        } finally {
            setLoadingMachineTypes(false);
        }
    };

    const loadImages = async () => {
        setLoadingImages(true);
        try {
            const imagesData = await gcpService.getImages();
            setImages(imagesData);
        } catch (error) {
            console.error('Error loading images:', error);
        } finally {
            setLoadingImages(false);
        }
    };

    const handleInstanceSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const result = await gcpService.createInstance(instanceForm);
            setSuccess(result.message);
            setShowInstanceModal(false);
            setInstanceForm({ name: '', zone: 'us-central1-a', machine_type: 'e2-micro', image_family: 'debian-11' });
        } catch (error) {
            setError(error.response?.data?.detail || 'Failed to create GCP instance');
        } finally {
            setLoading(false);
        }
    };

    const handleBucketSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const result = await gcpService.createStorageBucket(bucketForm);
            setSuccess(result.message);
            setShowBucketModal(false);
            setBucketForm({ name: '', location: 'US' });
        } catch (error) {
            setError(error.response?.data?.detail || 'Failed to create GCP storage bucket');
        } finally {
            setLoading(false);
        }
    };

    const handleSqlSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const result = await gcpService.createSqlInstance(sqlForm);
            setSuccess(result.message);
            setShowSqlModal(false);
            setSqlForm({ name: '', database_version: 'POSTGRES_13', tier: 'db-f1-micro', region: 'us-central1' });
        } catch (error) {
            setError(error.response?.data?.detail || 'Failed to create Cloud SQL instance');
        } finally {
            setLoading(false);
        }
    };

    const gcpResources = [
        {
            title: 'Compute Engine',
            description: 'High-performance virtual machines in Google Cloud',
            icon: <FaServer className="w-8 h-8" />,
            actions: [
                { name: 'Create Instance', onClick: () => setShowInstanceModal(true) },
                { name: 'Manage VMs', onClick: () => {} },
                { name: 'Instance Groups', onClick: () => {} }
            ]
        },
        {
            title: 'Cloud Storage',
            description: 'Object storage for companies of all sizes',
            icon: <FaCloud className="w-8 h-8" />,
            actions: [
                { name: 'Create Bucket', onClick: () => setShowBucketModal(true) },
                { name: 'Upload Objects', onClick: () => {} },
                { name: 'Set Permissions', onClick: () => {} }
            ]
        },
        {
            title: 'Cloud SQL',
            description: 'Fully managed relational database service',
            icon: <FaDatabase className="w-8 h-8" />,
            actions: [
                { name: 'Create Instance', onClick: () => setShowSqlModal(true) },
                { name: 'Configure Backups', onClick: () => {} },
                { name: 'Manage Access', onClick: () => {} }
            ]
        }
    ];

    return (
        <div className="p-8 bg-gray-50 min-h-screen pt-20">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Google Cloud Platform</h1>
                    <p className="mt-2 text-lg text-gray-600">Provision and manage Google Cloud resources</p>
                </div>

                {/* Success/Error Messages */}
                {success && (
                    <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                        {success}
                    </div>
                )}
                {error && (
                    <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {gcpResources.map((resource, index) => (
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
                                            onClick={action.onClick}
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

                {/* GCP Instance Creation Modal */}
                {showInstanceModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold">Create GCP Instance</h3>
                                <button
                                    onClick={() => setShowInstanceModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <FaTimes />
                                </button>
                            </div>
                            <form onSubmit={handleInstanceSubmit}>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Instance Name
                                        </label>
                                        <input
                                            type="text"
                                            value={instanceForm.name}
                                            onChange={(e) => setInstanceForm({...instanceForm, name: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
                                            placeholder="Enter instance name"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Zone
                                        </label>
                                        <select
                                            value={instanceForm.zone}
                                            onChange={(e) => setInstanceForm({...instanceForm, zone: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
                                            disabled={loadingZones}
                                        >
                                            {loadingZones ? (
                                                <option>Loading zones...</option>
                                            ) : zones.length > 0 ? (
                                                zones.map((zone, index) => (
                                                    <option key={`${zone.name}-${index}`} value={zone.name}>
                                                        {zone.name} - {zone.description}
                                                    </option>
                                                ))
                                            ) : (
                                                <option>No zones available</option>
                                            )}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Machine Type
                                        </label>
                                        <select
                                            value={instanceForm.machine_type}
                                            onChange={(e) => setInstanceForm({...instanceForm, machine_type: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
                                            disabled={loadingMachineTypes}
                                        >
                                            {loadingMachineTypes ? (
                                                <option>Loading machine types...</option>
                                            ) : machineTypes.length > 0 ? (
                                                machineTypes.map((type, index) => (
                                                    <option key={`${type.name}-${index}`} value={type.name}>
                                                        {type.name} - {type.description}
                                                    </option>
                                                ))
                                            ) : (
                                                <option>No machine types available</option>
                                            )}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Image Family
                                        </label>
                                        <select
                                            value={instanceForm.image_family}
                                            onChange={(e) => setInstanceForm({...instanceForm, image_family: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
                                            disabled={loadingImages}
                                        >
                                            {loadingImages ? (
                                                <option>Loading images...</option>
                                            ) : images.length > 0 ? (
                                                images.map((image, index) => (
                                                    <option key={`${image.family}-${index}`} value={image.family}>
                                                        {image.family} - {image.description}
                                                    </option>
                                                ))
                                            ) : (
                                                <option>No images available</option>
                                            )}
                                        </select>
                                    </div>
                                </div>
                                <div className="flex justify-end space-x-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowInstanceModal(false)}
                                        className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {loading ? 'Creating...' : 'Create Instance'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* GCP Storage Bucket Creation Modal */}
                {showBucketModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold">Create GCP Storage Bucket</h3>
                                <button
                                    onClick={() => setShowBucketModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <FaTimes />
                                </button>
                            </div>
                            <form onSubmit={handleBucketSubmit}>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Bucket Name
                                        </label>
                                        <input
                                            type="text"
                                            value={bucketForm.name}
                                            onChange={(e) => setBucketForm({...bucketForm, name: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
                                            placeholder="Enter bucket name"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Location
                                        </label>
                                        <select
                                            value={bucketForm.location}
                                            onChange={(e) => setBucketForm({...bucketForm, location: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
                                        >
                                            <option value="US">US (Multi-region)</option>
                                            <option value="EU">EU (Multi-region)</option>
                                            <option value="ASIA">Asia (Multi-region)</option>
                                            <option value="us-central1">US Central</option>
                                            <option value="us-east1">US East</option>
                                            <option value="us-west1">US West</option>
                                            <option value="europe-west1">Europe West</option>
                                            <option value="asia-east1">Asia East</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="flex justify-end space-x-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowBucketModal(false)}
                                        className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {loading ? 'Creating...' : 'Create Bucket'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Cloud SQL Instance Creation Modal */}
                {showSqlModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold">Create Cloud SQL Instance</h3>
                                <button
                                    onClick={() => setShowSqlModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <FaTimes />
                                </button>
                            </div>
                            <form onSubmit={handleSqlSubmit}>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Instance Name
                                        </label>
                                        <input
                                            type="text"
                                            value={sqlForm.name}
                                            onChange={(e) => setSqlForm({...sqlForm, name: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
                                            placeholder="Enter SQL instance name"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Database Version
                                        </label>
                                        <select
                                            value={sqlForm.database_version}
                                            onChange={(e) => setSqlForm({...sqlForm, database_version: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
                                        >
                                            <option value="POSTGRES_13">PostgreSQL 13</option>
                                            <option value="POSTGRES_14">PostgreSQL 14</option>
                                            <option value="POSTGRES_15">PostgreSQL 15</option>
                                            <option value="MYSQL_8_0">MySQL 8.0</option>
                                            <option value="MYSQL_5_7">MySQL 5.7</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Instance Tier
                                        </label>
                                        <select
                                            value={sqlForm.tier}
                                            onChange={(e) => setSqlForm({...sqlForm, tier: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
                                        >
                                            <option value="db-f1-micro">db-f1-micro (1 vCPU, 0.6 GB RAM)</option>
                                            <option value="db-g1-small">db-g1-small (1 vCPU, 1.7 GB RAM)</option>
                                            <option value="db-n1-standard-1">db-n1-standard-1 (1 vCPU, 3.75 GB RAM)</option>
                                            <option value="db-n1-standard-2">db-n1-standard-2 (2 vCPU, 7.5 GB RAM)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Region
                                        </label>
                                        <select
                                            value={sqlForm.region}
                                            onChange={(e) => setSqlForm({...sqlForm, region: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
                                        >
                                            <option value="us-central1">US Central</option>
                                            <option value="us-east1">US East</option>
                                            <option value="us-west1">US West</option>
                                            <option value="europe-west1">Europe West</option>
                                            <option value="asia-east1">Asia East</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="flex justify-end space-x-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowSqlModal(false)}
                                        className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {loading ? 'Creating...' : 'Create SQL Instance'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default PublicCloudGCP; 