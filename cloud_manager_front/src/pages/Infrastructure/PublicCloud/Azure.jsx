import React, { useState, useEffect } from 'react';
import { FaServer, FaDatabase, FaCloud } from 'react-icons/fa';
import { azureService } from '../../../api/services/azureService';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

/* ============================
   AZURE VM LAUNCH MODAL
============================ */
const AzureVMLaunchModal = ({ show, onClose, onLaunch }) => {
    const [vmName, setVmName] = useState('');
    const [image, setImage] = useState('');
    const [vmSize, setVmSize] = useState('');
    const [adminUsername, setAdminUsername] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [images, setImages] = useState([]);
    const [sizes, setSizes] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (show) {
            azureService.getVMImages().then(setImages);
            azureService.getVMSizes().then(setSizes);
        }
    }, [show]);

    const handleSubmit = async () => {
        setLoading(true);
        try {
            await onLaunch({
                vm_name: vmName,
                image,
                vm_size: vmSize,
                admin_username: adminUsername,
                admin_password: adminPassword
            });
            onClose();
        } catch (e) {
            toast.error(e.message);
        } finally {
            setLoading(false);
        }
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-full max-w-md">
                <h2 className="text-xl font-semibold mb-4">Launch Azure Virtual Machine</h2>

                <input className="input" placeholder="VM Name" value={vmName} onChange={e => setVmName(e.target.value)} />
                <select className="input" value={image} onChange={e => setImage(e.target.value)}>
                    <option value="">Select Image</option>
                    {images.map(img => (
                        <option key={img.id} value={img.id}>{img.name}</option>
                    ))}
                </select>
                <select className="input" value={vmSize} onChange={e => setVmSize(e.target.value)}>
                    <option value="">Select VM Size</option>
                    {sizes.map(s => (
                        <option key={s.name} value={s.name}>{s.name}</option>
                    ))}
                </select>
                <input className="input" placeholder="Admin Username" value={adminUsername} onChange={e => setAdminUsername(e.target.value)} />
                <input type="password" className="input" placeholder="Admin Password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} />

                <div className="flex justify-end mt-4 space-x-2">
                    <button onClick={onClose} className="btn-secondary">Cancel</button>
                    <button onClick={handleSubmit} className="btn-primary" disabled={loading}>
                        {loading ? 'Launching...' : 'Launch'}
                    </button>
                </div>
            </div>
        </div>
    );
};

/* ============================
   STORAGE ACCOUNT MODAL
============================ */
const CreateStorageModal = ({ show, onClose, onCreate }) => {
    const [name, setName] = useState('');
    const [region, setRegion] = useState('');

    if (!show) return null;

    return (
        <div className="modal">
            <div className="modal-box">
                <h2>Create Azure Storage Account</h2>
                <input className="input" placeholder="Storage Account Name" value={name} onChange={e => setName(e.target.value)} />
                <input className="input" placeholder="Region (e.g. eastus)" value={region} onChange={e => setRegion(e.target.value)} />
                <button className="btn-primary" onClick={() => onCreate({ name, region })}>Create</button>
            </div>
        </div>
    );
};

/* ============================
   SQL DATABASE MODAL
============================ */
const CreateSQLDatabaseModal = ({ show, onClose, onCreate }) => {
    const [dbName, setDbName] = useState('');
    const [adminUser, setAdminUser] = useState('');
    const [adminPassword, setAdminPassword] = useState('');

    if (!show) return null;

    return (
        <div className="modal">
            <div className="modal-box">
                <h2>Create Azure SQL Database</h2>
                <input className="input" placeholder="Database Name" value={dbName} onChange={e => setDbName(e.target.value)} />
                <input className="input" placeholder="Admin Username" value={adminUser} onChange={e => setAdminUser(e.target.value)} />
                <input type="password" className="input" placeholder="Admin Password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} />
                <button className="btn-primary" onClick={() => onCreate({ dbName, adminUser, adminPassword })}>
                    Create
                </button>
            </div>
        </div>
    );
};

/* ============================
   MAIN AZURE DASHBOARD
============================ */
const PublicCloudAzure = () => {
    const [showVM, setShowVM] = useState(false);
    const [showStorage, setShowStorage] = useState(false);
    const [showDB, setShowDB] = useState(false);

    return (
        <div className="p-8 pt-20 bg-gray-50 min-h-screen">
            <h1 className="text-3xl font-bold mb-6">Azure Public Cloud Resources</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <ResourceCard
                    title="Virtual Machines"
                    icon={<FaServer />}
                    actions={[{ label: 'Launch VM', action: () => setShowVM(true) }]}
                />
                <ResourceCard
                    title="Blob Storage"
                    icon={<FaCloud />}
                    actions={[{ label: 'Create Storage Account', action: () => setShowStorage(true) }]}
                />
                <ResourceCard
                    title="SQL Databases"
                    icon={<FaDatabase />}
                    actions={[{ label: 'Create Database', action: () => setShowDB(true) }]}
                />
            </div>

            <AzureVMLaunchModal
                show={showVM}
                onClose={() => setShowVM(false)}
                onLaunch={payload => azureService.launchVM(payload).then(() => toast.success('VM launched'))}
            />

            <CreateStorageModal
                show={showStorage}
                onClose={() => setShowStorage(false)}
                onCreate={payload => azureService.createStorageAccount(payload).then(() => toast.success('Storage account created'))}
            />

            <CreateSQLDatabaseModal
                show={showDB}
                onClose={() => setShowDB(false)}
                onCreate={payload => azureService.createSQLDatabase(payload).then(() => toast.success('SQL Database created'))}
            />

            <ToastContainer position="bottom-right" />
        </div>
    );
};

/* ============================
   RESOURCE CARD
============================ */
const ResourceCard = ({ title, icon, actions }) => (
    <div className="bg-white p-6 rounded-xl shadow">
        <div className="flex items-center mb-4">
            <div className="text-blue-600 text-2xl">{icon}</div>
            <h2 className="ml-4 text-xl font-semibold">{title}</h2>
        </div>
        {actions.map((a, i) => (
            <button key={i} onClick={a.action} className="btn-outline w-full mb-2">
                {a.label}
            </button>
        ))}
    </div>
);

export default PublicCloudAzure;
