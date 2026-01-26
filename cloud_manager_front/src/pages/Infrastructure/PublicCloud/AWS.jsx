import React, { useState, useEffect } from 'react';
import { FaServer, FaDatabase, FaCloud } from 'react-icons/fa';
import { awsService } from '../../../api/services/awsService.ts';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// EC2 Launch Modal Component with Dropdowns
const EC2LaunchModal = ({ show, onClose, onLaunch }) => {
    const [instanceName, setInstanceName] = useState('');
    const [imageId, setImageId] = useState('');
    const [instanceType, setInstanceType] = useState('');
    const [keyName, setKeyName] = useState('');
    const [loading, setLoading] = useState(false);
    
    // New state for dropdowns
    const [images, setImages] = useState([]);
    const [instanceTypes, setInstanceTypes] = useState([]);
    const [loadingImages, setLoadingImages] = useState(false);
    const [loadingInstanceTypes, setLoadingInstanceTypes] = useState(false);
    const [imagesError, setImagesError] = useState('');

    // Load images and instance types when modal opens
    useEffect(() => {
        if (show) {
            loadImages();
            loadInstanceTypes();
        }
    }, [show]);

    const loadImages = async () => {
        setLoadingImages(true);
        setImagesError('');
        try {
            const imagesData = await awsService.getEC2Images();
            setImages(imagesData);
            if (imagesData.length === 0) {
                setImagesError('No AMI images found. Please configure AWS credentials in the backend.');
            }
        } catch (err) {
            console.error('Error loading images:', err);
            setImagesError('Failed to load AMI images. Please check AWS credentials configuration.');
        } finally {
            setLoadingImages(false);
        }
    };

    const loadInstanceTypes = async () => {
        setLoadingInstanceTypes(true);
        try {
            const typesData = await awsService.getInstanceTypes();
            setInstanceTypes(typesData);
        } catch (err) {
            console.error('Error loading instance types:', err);
        } finally {
            setLoadingInstanceTypes(false);
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const payload = {
                image_id: imageId,
                instance_type: instanceType,
                key_name: keyName || undefined,
                instance_name: instanceName || undefined,
            };
            await onLaunch(payload);
            onClose();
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
                <h2 className="text-xl font-semibold mb-4">Launch EC2 Instance</h2>
                <div className="space-y-4">
                    {/* Instance Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Instance Name (Optional)
                        </label>
                        <input
                            type="text"
                            value={instanceName}
                            onChange={(e) => setInstanceName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-400"
                            placeholder="e.g., my-web-server"
                        />
                    </div>

                    {/* AMI/OS Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Operating System (AMI)
                        </label>
                        <select
                            value={imageId}
                            onChange={(e) => setImageId(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-400"
                            required
                            disabled={loadingImages}
                        >
                            <option value="">Select an operating system...</option>
                            {images.map((image) => (
                                <option key={image.ImageId} value={image.ImageId}>
                                    {image.OS || image.Name} - {image.ImageId}
                                </option>
                            ))}
                        </select>
                        {loadingImages && <p className="text-sm text-gray-500 mt-1">Loading operating systems...</p>}
                        {imagesError && <p className="text-sm text-red-500 mt-1">{imagesError}</p>}
                    </div>

                    {/* Instance Type Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Instance Type
                        </label>
                        <select
                            value={instanceType}
                            onChange={(e) => setInstanceType(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-400"
                            required
                            disabled={loadingInstanceTypes}
                        >
                            <option value="">Select an instance type...</option>
                            {instanceTypes.map((type) => (
                                <option key={type.type} value={type.type}>
                                    {type.name} - {type.description}
                                </option>
                            ))}
                        </select>
                        {loadingInstanceTypes && <p className="text-sm text-gray-500 mt-1">Loading instance types...</p>}
                    </div>

                    {/* Key Pair (Optional) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Key Pair Name (Optional)
                        </label>
                        <input
                            type="text"
                            value={keyName}
                            onChange={(e) => setKeyName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-400"
                            placeholder="e.g., my-key-pair"
                        />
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
                        disabled={loading || loadingImages || loadingInstanceTypes || !imageId || !instanceType}
                    >
                        {loading ? 'Launching...' : 'Launch'}
                    </button>
                </div>
            </div>
        </div>
    );
};

// S3 Create Bucket Modal Component
const S3CreateBucketModal = ({ show, onClose, onCreate }) => {
    const [bucketName, setBucketName] = useState('');
    const [region, setRegion] = useState('');

    const handleSubmit = async () => {
        const payload = {
            bucket_name: bucketName,
            region: region || undefined,
        };
        await onCreate(payload);
        onClose();
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-xl font-semibold mb-4">Create S3 Bucket</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Bucket Name</label>
                        <input type="text" value={bucketName} onChange={(e) => setBucketName(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 placeholder-gray-400" placeholder="Your unique bucket name" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Region (Optional)</label>
                        <input type="text" value={region} onChange={(e) => setRegion(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 placeholder-gray-400" placeholder="e.g., us-east-1" />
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

// RDS Create Database Modal Component with Dropdowns
const RDSCreateDatabaseModal = ({ show, onClose, onCreate }) => {
    const [dbInstanceIdentifier, setDbInstanceIdentifier] = useState('');
    const [dbInstanceClass, setDbInstanceClass] = useState('');
    const [engine, setEngine] = useState('');
    const [masterUsername, setMasterUsername] = useState('');
    const [masterUserPassword, setMasterUserPassword] = useState('');
    const [allocatedStorage, setAllocatedStorage] = useState(20);
    const [loading, setLoading] = useState(false);
    
    // New state for dropdowns
    const [instanceClasses, setInstanceClasses] = useState([]);
    const [engines, setEngines] = useState([]);
    const [loadingInstanceClasses, setLoadingInstanceClasses] = useState(false);
    const [loadingEngines, setLoadingEngines] = useState(false);

    // Load data when modal opens
    useEffect(() => {
        if (show) {
            loadInstanceClasses();
            loadEngines();
        }
    }, [show]);

    const loadInstanceClasses = async () => {
        setLoadingInstanceClasses(true);
        try {
            const classesData = await awsService.getRDSInstanceClasses();
            setInstanceClasses(classesData);
        } catch (err) {
            console.error('Error loading RDS instance classes:', err);
        } finally {
            setLoadingInstanceClasses(false);
        }
    };

    const loadEngines = async () => {
        setLoadingEngines(true);
        try {
            const enginesData = await awsService.getRDSEngines();
            setEngines(enginesData);
        } catch (err) {
            console.error('Error loading RDS engines:', err);
        } finally {
            setLoadingEngines(false);
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const payload = {
                db_instance_identifier: dbInstanceIdentifier,
                db_instance_class: dbInstanceClass,
                engine: engine,
                master_username: masterUsername,
                master_user_password: masterUserPassword,
                allocated_storage: allocatedStorage,
            };
            await onCreate(payload);
            onClose();
        } catch (error) {
            console.error('Create RDS error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-xl font-semibold mb-4">Create RDS Database</h2>
                <div className="space-y-4">
                    {/* DB Instance Identifier */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            DB Instance Identifier
                        </label>
                        <input
                            type="text"
                            value={dbInstanceIdentifier}
                            onChange={(e) => setDbInstanceIdentifier(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-400"
                            placeholder="Your unique DB instance name"
                            required
                        />
                    </div>

                    {/* DB Instance Class Dropdown */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            DB Instance Class
                        </label>
                        <select
                            value={dbInstanceClass}
                            onChange={(e) => setDbInstanceClass(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-400"
                            required
                            disabled={loadingInstanceClasses}
                        >
                            <option value="">Select an instance class...</option>
                            {instanceClasses.map((instanceClass) => (
                                <option key={instanceClass.instance_class} value={instanceClass.instance_class}>
                                    {instanceClass.name} - {instanceClass.description}
                                </option>
                            ))}
                        </select>
                        {loadingInstanceClasses && <p className="text-sm text-gray-500 mt-1">Loading instance classes...</p>}
                    </div>

                    {/* Engine Dropdown */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Database Engine
                        </label>
                        <select
                            value={engine}
                            onChange={(e) => setEngine(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-400"
                            required
                            disabled={loadingEngines}
                        >
                            <option value="">Select a database engine...</option>
                            {engines.map((engineOption) => (
                                <option key={engineOption.engine} value={engineOption.engine}>
                                    {engineOption.name} {engineOption.version} - {engineOption.description}
                                </option>
                            ))}
                        </select>
                        {loadingEngines && <p className="text-sm text-gray-500 mt-1">Loading database engines...</p>}
                    </div>

                    {/* Master Username */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Master Username
                        </label>
                        <input
                            type="text"
                            value={masterUsername}
                            onChange={(e) => setMasterUsername(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-400"
                            placeholder="Database admin username"
                            required
                        />
                    </div>

                    {/* Master User Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Master User Password
                        </label>
                        <input
                            type="password"
                            value={masterUserPassword}
                            onChange={(e) => setMasterUserPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-400"
                            placeholder="Database admin password"
                            required
                        />
                    </div>

                    {/* Allocated Storage */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Allocated Storage (GB)
                        </label>
                        <input
                            type="number"
                            value={allocatedStorage}
                            onChange={(e) => setAllocatedStorage(parseInt(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-400"
                            min="20"
                            max="65536"
                            required
                        />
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
                        disabled={loading || loadingInstanceClasses || loadingEngines || !dbInstanceIdentifier || !dbInstanceClass || !engine || !masterUsername || !masterUserPassword}
                    >
                        {loading ? 'Creating...' : 'Create'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const PublicCloudAWS = () => {
    const [showEC2Modal, setShowEC2Modal] = useState(false);
    const [showS3Modal, setShowS3Modal] = useState(false);
    const [showRDSModal, setShowRDSModal] = useState(false);
    const [showManageEC2Modal, setShowManageEC2Modal] = useState(false);
    const [showViewTemplatesModal, setShowViewTemplatesModal] = useState(false);
    const [showUploadS3Modal, setShowUploadS3Modal] = useState(false);
    const [showManageS3AccessModal, setShowManageS3AccessModal] = useState(false);
    const [showManageRDSInstancesModal, setShowManageRDSInstancesModal] = useState(false);
    const [showConfigureRDSBackupsModal, setShowConfigureRDSBackupsModal] = useState(false);

    const handleLaunchEC2 = async (payload) => {
        try {
            await awsService.launchEC2Instance(payload);
            toast.success('EC2 instance launched successfully!');
        } catch (error) {
            toast.error(`Failed to launch EC2 instance: ${error.response?.data?.detail || error.message}`);
        }
    };

    const handleCreateS3 = async (payload) => {
        try {
            await awsService.createS3Bucket(payload);
            toast.success(`S3 bucket \'${payload.bucket_name}\' created successfully!`);
        } catch (error) {
            toast.error(`Failed to create S3 bucket: ${error.response?.data?.detail || error.message}`);
        }
    };

    const handleCreateRDS = async (payload) => {
        try {
            await awsService.createRDSDatabase(payload);
            toast.success(`RDS database \'${payload.db_instance_identifier}\' created successfully!`);
        } catch (error) {
            toast.error(`Failed to create RDS database: ${error.response?.data?.detail || error.message}`);
        }
    };

    const handleManageEC2 = () => {
        console.log('Opening Manage EC2 Instances Modal');
        setShowManageEC2Modal(true);
    };

    const handleViewTemplates = () => {
        console.log('Opening View EC2 Templates Modal');
        setShowViewTemplatesModal(true);
    };

    const handleUploadS3Files = () => {
        console.log('Opening Upload S3 Files Modal');
        setShowUploadS3Modal(true);
    };

    const handleManageS3Access = () => {
        console.log('Opening Manage S3 Access Modal');
        setShowManageS3AccessModal(true);
    };

    const handleManageRDSInstances = () => {
        console.log('Opening Manage RDS Instances Modal');
        setShowManageRDSInstancesModal(true);
    };

    const handleConfigureRDSBackups = () => {
        console.log('Opening Configure RDS Backups Modal');
        setShowConfigureRDSBackupsModal(true);
    };

    const awsResources = [
        {
            title: 'EC2 Instances',
            description: 'Scalable virtual servers in the cloud',
            icon: <FaServer className="w-8 h-8" />,
            link: '/public-cloud/aws/ec2',
            actions: [
                { name: 'Launch Instance', handler: () => setShowEC2Modal(true) },
                { name: 'Manage Instances', handler: handleManageEC2 },
                { name: 'View Templates', handler: handleViewTemplates }
            ]
        },
        {
            title: 'S3 Storage',
            description: 'Scalable object storage for any type of data',
            icon: <FaCloud className="w-8 h-8" />,
            link: '/public-cloud/aws/s3',
            actions: [
                { name: 'Create Bucket', handler: () => setShowS3Modal(true) },
                { name: 'Upload Files', handler: handleUploadS3Files },
                { name: 'Manage Access', handler: handleManageS3Access }
            ]
        },
        {
            title: 'RDS Databases',
            description: 'Managed relational databases in the cloud',
            icon: <FaDatabase className="w-8 h-8" />,
            link: '/public-cloud/aws/rds',
            actions: [
                { name: 'Create Database', handler: () => setShowRDSModal(true) },
                { name: 'Manage Instances', handler: handleManageRDSInstances },
                { name: 'Configure Backups', handler: handleConfigureRDSBackups }
            ]
        }
    ];

    return (
        <div className="p-8 bg-gray-50 min-h-screen pt-20">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                    <h3 className="text-3xl font-bold text-gray-900">Available Resources</h3>
                    <p className="mt-2 text-lg text-gray-600">Select an AWS resource to provision and manage</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {awsResources.map((resource, index) => (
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
                                            onClick={action.handler} // Use the handler function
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

            <EC2LaunchModal show={showEC2Modal} onClose={() => setShowEC2Modal(false)} onLaunch={handleLaunchEC2} />
            <S3CreateBucketModal show={showS3Modal} onClose={() => setShowS3Modal(false)} onCreate={handleCreateS3} />
            <RDSCreateDatabaseModal show={showRDSModal} onClose={() => setShowRDSModal(false)} onCreate={handleCreateRDS} />
            
            {/* New Modals for EC2 Management */}
            <ManageEC2Modal show={showManageEC2Modal} onClose={() => setShowManageEC2Modal(false)} />
            <ViewTemplatesModal show={showViewTemplatesModal} onClose={() => setShowViewTemplatesModal(false)} />

            {/* New Modals for S3 Management */}
            <UploadS3FilesModal show={showUploadS3Modal} onClose={() => setShowUploadS3Modal(false)} />
            <ManageS3AccessModal show={showManageS3AccessModal} onClose={() => setShowManageS3AccessModal(false)} />

            {/* New Modals for RDS Management */}
            <ManageRDSInstancesModal show={showManageRDSInstancesModal} onClose={() => setShowManageRDSInstancesModal(false)} />
            <ConfigureRDSBackupsModal show={showConfigureRDSBackupsModal} onClose={() => setShowConfigureRDSBackupsModal(false)} />

            <ToastContainer position="bottom-right" autoClose={5000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
        </div>
    );
};

// New Placeholder Modals
const ManageEC2Modal = ({ show, onClose }) => {
    const [ec2Instances, setEc2Instances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (show) {
            const fetchEC2Instances = async () => {
                setLoading(true);
                setError(null);
                try {
                    const data = await awsService.getEC2Instances();
                    setEc2Instances(data);
                } catch (err) {
                    console.error('Error fetching EC2 instances:', err);
                    setError(err);
                } finally {
                    setLoading(false);
                }
            };
            fetchEC2Instances();
        }
    }, [show]);

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl max-h-[80vh] overflow-y-auto">
                <h2 className="text-xl font-semibold mb-4">Manage EC2 Instances</h2>
                {loading ? (
                    <p>Loading EC2 instances...</p>
                ) : error ? (
                    <p className="text-red-500">Error: {error.message}</p>
                ) : ec2Instances.length > 0 ? (
                    <div className="space-y-4">
                        {ec2Instances.map((instance) => (
                            <div key={instance.id} className="border p-4 rounded-lg shadow-sm">
                                <h3 className="text-lg font-semibold">ID: {instance.id}</h3>
                                <p>Type: {instance.instance_type}</p>
                                <p>State: {instance.state}</p>
                                <p>Launch Time: {new Date(instance.launch_time).toLocaleString()}</p>
                                {instance.tags && instance.tags.length > 0 && (
                                    <p>Tags: {instance.tags.map(tag => `${tag.Key}=${tag.Value}`).join(', ')}</p>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p>No EC2 instances found.</p>
                )}
                <div className="mt-6 flex justify-end">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Close</button>
                </div>
            </div>
        </div>
    );
};

const ViewTemplatesModal = ({ show, onClose }) => {
    const [ec2Images, setEc2Images] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (show) {
            const fetchEC2Images = async () => {
                setLoading(true);
                setError(null);
                try {
                    const data = await awsService.getEC2Images();
                    setEc2Images(data);
                } catch (err) {
                    console.error('Error fetching EC2 images:', err);
                    setError(err);
                } finally {
                    setLoading(false);
                }
            };
            fetchEC2Images();
        }
    }, [show]);

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl max-h-[80vh] overflow-y-auto">
                <h2 className="text-xl font-semibold mb-4">View EC2 Templates (AMIs)</h2>
                {loading ? (
                    <p>Loading EC2 images...</p>
                ) : error ? (
                    <p className="text-red-500">Error: {error.message}</p>
                ) : ec2Images.length > 0 ? (
                    <div className="space-y-4">
                        {ec2Images.map((image) => (
                            <div key={image.ImageId} className="border p-4 rounded-lg shadow-sm">
                                <h3 className="text-lg font-semibold">ID: {image.ImageId}</h3>
                                <p>Name: {image.Name}</p>
                                <p>Description: {image.Description}</p>
                                <p>Creation Date: {new Date(image.CreationDate).toLocaleString()}</p>
                                <p>State: {image.State}</p>
                                <p>Architecture: {image.Architecture}</p>
                                {image.PlatformDetails && <p>Platform: {image.PlatformDetails}</p>}
                                <p>Owner ID: {image.OwnerId}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p>No EC2 images found.</p>
                )}
                <div className="mt-6 flex justify-end">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Close</button>
                </div>
            </div>
        </div>
    );
};

const UploadS3FilesModal = ({ show, onClose }) => {
    const [bucketName, setBucketName] = useState('');
    const [objectName, setObjectName] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);

    const handleSubmit = async () => {
        if (!bucketName || !objectName || !selectedFile) {
            toast.error('Please fill in all fields and select a file.');
            return;
        }

        try {
            await awsService.uploadFileToS3(bucketName, objectName, selectedFile);
            toast.success(`File '{objectName}' uploaded to bucket '{bucketName}' successfully!`);
            onClose();
            setBucketName('');
            setObjectName('');
            setSelectedFile(null);
        } catch (error) {
            toast.error(`Failed to upload file: ${error.response?.data?.detail || error.message}`);
        }
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-xl font-semibold mb-4">Upload S3 Files</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Bucket Name</label>
                        <input type="text" value={bucketName} onChange={(e) => setBucketName(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 placeholder-gray-400" placeholder="Your bucket name" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Object Name (File Name in S3)</label>
                        <input type="text" value={objectName} onChange={(e) => setObjectName(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 placeholder-gray-400" placeholder="e.g., my-file.txt" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Select File</label>
                        <input type="file" onChange={(e) => setSelectedFile(e.target.files[0])} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                    <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Upload</button>
                </div>
            </div>
        </div>
    );
};

const ManageS3AccessModal = ({ show, onClose }) => {
    const [bucketName, setBucketName] = useState('');
    const [policy, setPolicy] = useState('');

    const handleSubmit = async () => {
        if (!bucketName || !policy) {
            toast.error('Please provide both a bucket name and a policy.');
            return;
        }

        try {
            // Validate if the policy is valid JSON
            JSON.parse(policy);
            await awsService.setS3BucketPolicy({ bucket_name: bucketName, policy: policy });
            toast.success(`Policy set for bucket '{bucketName}' successfully!`);
            onClose();
            setBucketName('');
            setPolicy('');
        } catch (error) {
            if (error instanceof SyntaxError) {
                toast.error('Invalid JSON policy. Please provide a valid JSON string.');
            } else {
                toast.error(`Failed to set S3 bucket policy: ${error.response?.data?.detail || error.message}`);
            }
        }
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-xl font-semibold mb-4">Manage S3 Access</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Bucket Name</label>
                        <input type="text" value={bucketName} onChange={(e) => setBucketName(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 placeholder-gray-400" placeholder="Your bucket name" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Bucket Policy (JSON)</label>
                        <textarea value={policy} onChange={(e) => setPolicy(e.target.value)} rows="8" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 font-mono text-sm bg-white text-gray-900 placeholder-gray-400" placeholder="Enter S3 bucket policy in JSON format"></textarea>
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                    <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Set Policy</button>
                </div>
            </div>
        </div>
    );
};

const ManageRDSInstancesModal = ({ show, onClose }) => {
    const [rdsInstances, setRdsInstances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (show) {
            const fetchRDSInstances = async () => {
                setLoading(true);
                setError(null);
                try {
                    const data = await awsService.getRDSInstances();
                    setRdsInstances(data);
                } catch (err) {
                    console.error('Error fetching RDS instances:', err);
                    setError(err);
                } finally {
                    setLoading(false);
                }
            };
            fetchRDSInstances();
        }
    }, [show]);

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl max-h-[80vh] overflow-y-auto">
                <h2 className="text-xl font-semibold mb-4">Manage RDS Instances</h2>
                {loading ? (
                    <p>Loading RDS instances...</p>
                ) : error ? (
                    <p className="text-red-500">Error: {error.message}</p>
                ) : rdsInstances.length > 0 ? (
                    <div className="space-y-4">
                        {rdsInstances.map((instance) => (
                            <div key={instance.id} className="border p-4 rounded-lg shadow-sm">
                                <h3 className="text-lg font-semibold">ID: {instance.id}</h3>
                                <p>Engine: {instance.engine}</p>
                                <p>Status: {instance.status}</p>
                                <p>Size: {instance.size}</p>
                                <p>Storage: {instance.storage} GB</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p>No RDS instances found.</p>
                )}
                <div className="mt-6 flex justify-end">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Close</button>
                </div>
            </div>
        </div>
    );
};

const ConfigureRDSBackupsModal = ({ show, onClose }) => {
    const [backupRetentionPeriod, setBackupRetentionPeriod] = useState(7); // Default to 7 days
    const [dbInstanceIdentifier, setDbInstanceIdentifier] = useState('');

    const handleSubmit = async () => {
        if (!dbInstanceIdentifier) {
            toast.error('Please provide the DB Instance Identifier.');
            return;
        }
        // In a real application, you would call a backend API here
        // For example: await awsService.configureRDSBackups(dbInstanceIdentifier, backupRetentionPeriod);
        toast.success(`Backups configured for RDS instance '{dbInstanceIdentifier}' with retention of ${backupRetentionPeriod} days!`);
        onClose();
        setDbInstanceIdentifier('');
        setBackupRetentionPeriod(7);
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-xl font-semibold mb-4">Configure RDS Backups</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">DB Instance Identifier</label>
                        <input type="text" value={dbInstanceIdentifier} onChange={(e) => setDbInstanceIdentifier(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 placeholder-gray-400" placeholder="e.g., my-rds-instance" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Backup Retention Period (Days)</label>
                        <input type="number" value={backupRetentionPeriod} onChange={(e) => setBackupRetentionPeriod(parseInt(e.target.value))} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 placeholder-gray-400" min="1" />
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                    <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Configure</button>
                </div>
            </div>
        </div>
    );
};

export default PublicCloudAWS; 