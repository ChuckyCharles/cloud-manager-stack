import React, { useState } from 'react';
import { awsService, EC2LaunchRequest } from '../api/services/awsService';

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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
        <form onSubmit={handleSubmit} className="mb-4 p-4 bg-gray-50 rounded">
            <h4 className="font-semibold mb-2">Launch EC2 Instance</h4>
            <input name="image_id" placeholder="AMI ID" value={form.image_id} onChange={handleChange} className="mb-2 block w-full" required />
            <input name="instance_type" placeholder="Instance Type" value={form.instance_type} onChange={handleChange} className="mb-2 block w-full" required />
            <input name="min_count" type="number" placeholder="Min Count" value={form.min_count} onChange={handleChange} className="mb-2 block w-full" min={1} />
            <input name="max_count" type="number" placeholder="Max Count" value={form.max_count} onChange={handleChange} className="mb-2 block w-full" min={1} />
            <input name="key_name" placeholder="Key Pair Name (optional)" value={form.key_name} onChange={handleChange} className="mb-2 block w-full" />
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded" disabled={loading}>
                {loading ? 'Launching...' : 'Launch Instance'}
            </button>
            {!submitFired && <div className="text-yellow-600 mt-2">(Debug) Form submit handler has not fired yet.</div>}
            {error && <div className="text-red-600 mt-2">{error}</div>}
            {result && <div className="text-green-600 mt-2">Instance launched! ID: {result[0]?.InstanceId}</div>}
        </form>
    );
};

export default LaunchEC2Form; 