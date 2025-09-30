import React, { useState, useEffect } from 'react';
import { awsService, EC2LaunchRequest, EC2Image, InstanceType } from '../api/services/awsService';

const LaunchEC2Form: React.FC = () => {
    const [form, setForm] = useState<EC2LaunchRequest>({
        image_id: '',
        instance_type: '',
        min_count: 1,
        max_count: 1,
        key_name: ''
    });
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [submitFired, setSubmitFired] = useState(false);
    
    // New state for dropdowns
    const [images, setImages] = useState<EC2Image[]>([]);
    const [instanceTypes, setInstanceTypes] = useState<InstanceType[]>([]);
    const [loadingImages, setLoadingImages] = useState(false);
    const [loadingInstanceTypes, setLoadingInstanceTypes] = useState(false);

    // Load images and instance types on component mount
    useEffect(() => {
        loadImages();
        loadInstanceTypes();
    }, []);

    const loadImages = async () => {
        setLoadingImages(true);
        try {
            const imagesData = await awsService.getEC2Images();
            setImages(imagesData);
        } catch (err: any) {
            console.error('Error loading images:', err);
            setError('Failed to load AMI images');
        } finally {
            setLoadingImages(false);
        }
    };

    const loadInstanceTypes = async () => {
        setLoadingInstanceTypes(true);
        try {
            const typesData = await awsService.getInstanceTypes();
            setInstanceTypes(typesData);
        } catch (err: any) {
            console.error('Error loading instance types:', err);
            setError('Failed to load instance types');
        } finally {
            setLoadingInstanceTypes(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitFired(true);
        setLoading(true);
        setError(null);
        console.log('Form submitted', form);
        try {
            const res = await awsService.launchEC2Instance(form);
            setResult(res);
        } catch (err: any) {
            setError(err.message || 'Failed to launch instance');
            console.error('Launch error:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mb-4 p-6 bg-white rounded-lg shadow-md">
            <h4 className="text-xl font-semibold mb-4 text-gray-800">Launch EC2 Instance</h4>
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* AMI/OS Selection */}
                <div>
                    <label htmlFor="image_id" className="block text-sm font-medium text-gray-700 mb-2">
                        Operating System (AMI)
                    </label>
                    <select
                        name="image_id"
                        value={form.image_id}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                </div>

                {/* Instance Type Selection */}
                <div>
                    <label htmlFor="instance_type" className="block text-sm font-medium text-gray-700 mb-2">
                        Instance Type
                    </label>
                    <select
                        name="instance_type"
                        value={form.instance_type}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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

                {/* Instance Count */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="min_count" className="block text-sm font-medium text-gray-700 mb-2">
                            Min Count
                        </label>
                        <input
                            name="min_count"
                            type="number"
                            value={form.min_count}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            min={1}
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="max_count" className="block text-sm font-medium text-gray-700 mb-2">
                            Max Count
                        </label>
                        <input
                            name="max_count"
                            type="number"
                            value={form.max_count}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            min={1}
                            required
                        />
                    </div>
                </div>

                {/* Key Pair (Optional) */}
                <div>
                    <label htmlFor="key_name" className="block text-sm font-medium text-gray-700 mb-2">
                        Key Pair Name (Optional)
                    </label>
                    <input
                        name="key_name"
                        type="text"
                        placeholder="e.g., my-key-pair"
                        value={form.key_name}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                {/* Submit Button */}
                <div className="flex justify-end space-x-3">
                    <button
                        type="button"
                        className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                        onClick={() => setForm({ image_id: '', instance_type: '', min_count: 1, max_count: 1, key_name: '' })}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={loading || loadingImages || loadingInstanceTypes}
                    >
                        {loading ? 'Launching...' : 'Launch Instance'}
                    </button>
                </div>

                {/* Status Messages */}
                {!submitFired && <div className="text-yellow-600 text-sm mt-2">(Debug) Form submit handler has not fired yet.</div>}
                {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
                {result && <div className="text-green-600 text-sm mt-2">Instance launched! ID: {result[0]?.InstanceId}</div>}
            </form>
        </div>
    );
};

export default LaunchEC2Form; 