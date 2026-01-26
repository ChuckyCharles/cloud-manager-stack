import React, { useState, useEffect } from 'react';
import { awsService, AWSResourceDiscovery, AWSCredentials } from '../api/services/awsService';
import LaunchEC2Form from './LaunchEC2Form';

const AWSResources: React.FC = () => {
    const [resources, setResources] = useState<AWSResourceDiscovery | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [credentials, setCredentials] = useState<AWSCredentials>({
        access_key_id: '',
        secret_access_key: '',
        region: 'us-east-1'
    });
    const [vpcs, setVPCs] = useState<VPC[]>([]);

    const handleCredentialSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await awsService.setCredentials(credentials);
            await fetchResources();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to set credentials');
        } finally {
            setLoading(false);
        }
    };

    const fetchResources = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await awsService.discoverResources();
            setResources(data);
            const vpcsData = await awsService.getVPCs();
            setVPCs(vpcsData);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch resources');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold mb-4">AWS Resources</h2>
            
            {/* Credentials Form */}
            <form onSubmit={handleCredentialSubmit} className="mb-6 p-4 bg-gray-100 rounded">
                <h3 className="text-lg font-semibold mb-3">AWS Credentials</h3>
                <div className="space-y-3">
                    <div>
                        <label className="block text-sm font-medium">Access Key ID</label>
                        <input
                            type="text"
                            value={credentials.access_key_id}
                            onChange={(e) => setCredentials(prev => ({ ...prev, access_key_id: e.target.value }))}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Secret Access Key</label>
                        <input
                            type="password"
                            value={credentials.secret_access_key}
                            onChange={(e) => setCredentials(prev => ({ ...prev, secret_access_key: e.target.value }))}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Region</label>
                        <input
                            type="text"
                            value={credentials.region}
                            onChange={(e) => setCredentials(prev => ({ ...prev, region: e.target.value }))}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-blue-300"
                    >
                        {loading ? 'Loading...' : 'Connect to AWS'}
                    </button>
                </div>
            </form>

            {/* Error Display */}
            {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
                    {error}
                </div>
            )}

            {/* Resources Display */}
            {resources && (
                <div className="space-y-6">
                    {/* Launch EC2 Instance Form */}
                    <LaunchEC2Form />
                    {/* EC2 Instances */}
                    <div>
                        <h3 className="text-lg font-semibold mb-2">EC2 Instances</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {resources.ec2_instances.map(instance => (
                                <div key={instance.id} className="p-4 bg-white rounded shadow">
                                    <p><strong>ID:</strong> {instance.id}</p>
                                    <p><strong>Type:</strong> {instance.type}</p>
                                    <p><strong>State:</strong> {instance.state}</p>
                                    <p><strong>Launch Time:</strong> {new Date(instance.launch_time).toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* S3 Buckets */}
                    <div>
                        <h3 className="text-lg font-semibold mb-2">S3 Buckets</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {resources.s3_buckets.map(bucket => (
                                <div key={bucket.name} className="p-4 bg-white rounded shadow">
                                    <p><strong>Name:</strong> {bucket.name}</p>
                                    <p><strong>Region:</strong> {bucket.region}</p>
                                    <p><strong>Created:</strong> {new Date(bucket.creation_date).toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* RDS Instances */}
                    <div>
                        <h3 className="text-lg font-semibold mb-2">RDS Instances</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {resources.rds_instances.map(instance => (
                                <div key={instance.id} className="p-4 bg-white rounded shadow">
                                    <p><strong>ID:</strong> {instance.id}</p>
                                    <p><strong>Engine:</strong> {instance.engine}</p>
                                    <p><strong>Status:</strong> {instance.status}</p>
                                    <p><strong>Size:</strong> {instance.size}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Lambda Functions */}
                    <div>
                        <h3 className="text-lg font-semibold mb-2">Lambda Functions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {resources.lambda_functions.map(func => (
                                <div key={func.name} className="p-4 bg-white rounded shadow">
                                    <p><strong>Name:</strong> {func.name}</p>
                                    <p><strong>Runtime:</strong> {func.runtime}</p>
                                    <p><strong>Memory:</strong> {func.memory_size}MB</p>
                                    <p><strong>Timeout:</strong> {func.timeout}s</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* VPC Networks */}
                    <div>
                        <h3 className="text-lg font-semibold mb-2">VPC Networks</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {vpcs.map(vpc => (
                                <div key={vpc.id} className="p-4 bg-white rounded shadow">
                                    <p><strong>ID:</strong> {vpc.id}</p>
                                    <p><strong>State:</strong> {vpc.state}</p>
                                    <p><strong>CIDR Block:</strong> {vpc.cidr_block}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AWSResources; 