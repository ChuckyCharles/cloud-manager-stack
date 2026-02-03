import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AWSResources from '../../components/AWSResources';
import azureService from '../../api/services/azureService';
import { gcpService } from '../../api/services/gcpService';
import {
  getKubernetesNodes,
  getKubernetesPods,
  getKubernetesDeployments,
  getKubernetesServices,
} from '../../api/services/kubernetesService';

const Panel = ({ title, subtitle, actions, children }) => (
  <div className="border rounded-lg p-4 w-full bg-white">
    <div className="flex items-start justify-between gap-4">
      <div>
        <h3 className="font-semibold">{title}</h3>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
    <div className="mt-4">{children}</div>
  </div>
);

const Stat = ({ label, value }) => (
  <div className="border rounded-lg p-3 bg-gray-50">
    <div className="text-xs text-gray-500">{label}</div>
    <div className="text-lg font-semibold text-gray-900">{value}</div>
  </div>
);

const AzureInventory = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [vms, setVms] = useState([]);
  const [storage, setStorage] = useState([]);

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const [vmData, storageData] = await Promise.all([
        azureService.getVirtualMachines(),
        azureService.getStorageAccounts(),
      ]);
      setVms(vmData || []);
      setStorage(storageData || []);
    } catch (e) {
      setError(e?.response?.data?.detail || e?.message || 'Failed to load Azure inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Virtual Machines" value={vms.length} />
        <Stat label="Storage Accounts" value={storage.length} />
      </div>

      {error && <div className="text-sm text-red-600">{error}</div>}
      {loading ? (
        <div className="text-sm text-gray-500">Loading…</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="border rounded-lg p-3">
            <div className="text-sm font-semibold mb-2">VMs</div>
            {vms.length === 0 ? (
              <div className="text-sm text-gray-500">No VMs found (or credentials not configured).</div>
            ) : (
              <ul className="text-sm text-gray-700 space-y-1">
                {vms.slice(0, 6).map((vm, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2">
                    <span className="font-medium">{vm.name}</span>
                    <span className="text-xs text-gray-500">{vm.power_state || vm.status || 'unknown'}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border rounded-lg p-3">
            <div className="text-sm font-semibold mb-2">Storage</div>
            {storage.length === 0 ? (
              <div className="text-sm text-gray-500">No storage accounts found.</div>
            ) : (
              <ul className="text-sm text-gray-700 space-y-1">
                {storage.slice(0, 6).map((sa, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2">
                    <span className="font-medium">{sa.name}</span>
                    <span className="text-xs text-gray-500">{sa.location}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={refresh}
        className="text-sm px-3 py-2 border rounded hover:bg-gray-50"
        disabled={loading}
      >
        Refresh Azure
      </button>
    </div>
  );
};

const GCPInventory = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [instances, setInstances] = useState([]);
  const [buckets, setBuckets] = useState([]);

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const [instanceData, bucketData] = await Promise.all([
        gcpService.getInstances(),
        gcpService.getStorageBuckets(),
      ]);
      setInstances(instanceData || []);
      setBuckets(bucketData || []);
    } catch (e) {
      setError(e?.response?.data?.detail || e?.message || 'Failed to load GCP inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Compute Instances" value={instances.length} />
        <Stat label="Storage Buckets" value={buckets.length} />
      </div>

      {error && <div className="text-sm text-red-600">{error}</div>}
      {loading ? (
        <div className="text-sm text-gray-500">Loading…</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="border rounded-lg p-3">
            <div className="text-sm font-semibold mb-2">Instances</div>
            {instances.length === 0 ? (
              <div className="text-sm text-gray-500">No instances found.</div>
            ) : (
              <ul className="text-sm text-gray-700 space-y-1">
                {instances.slice(0, 6).map((vm, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2">
                    <span className="font-medium">{vm.name}</span>
                    <span className="text-xs text-gray-500">{vm.status || 'unknown'}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border rounded-lg p-3">
            <div className="text-sm font-semibold mb-2">Buckets</div>
            {buckets.length === 0 ? (
              <div className="text-sm text-gray-500">No buckets found.</div>
            ) : (
              <ul className="text-sm text-gray-700 space-y-1">
                {buckets.slice(0, 6).map((b, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2">
                    <span className="font-medium">{b.name}</span>
                    <span className="text-xs text-gray-500">{b.location}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={refresh}
        className="text-sm px-3 py-2 border rounded hover:bg-gray-50"
        disabled={loading}
      >
        Refresh GCP
      </button>
    </div>
  );
};

const KubernetesInventory = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [nodes, setNodes] = useState([]);
  const [pods, setPods] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [services, setServices] = useState([]);

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const [n, p, d, s] = await Promise.all([
        getKubernetesNodes(),
        getKubernetesPods(),
        getKubernetesDeployments(),
        getKubernetesServices(),
      ]);
      setNodes(n || []);
      setPods(p || []);
      setDeployments(d || []);
      setServices(s || []);
    } catch (e) {
      setError(e?.response?.data?.detail || e?.message || 'Failed to load Kubernetes inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Nodes" value={nodes.length} />
        <Stat label="Pods" value={pods.length} />
        <Stat label="Deployments" value={deployments.length} />
        <Stat label="Services" value={services.length} />
      </div>

      {error && <div className="text-sm text-red-600">{error}</div>}
      {loading ? (
        <div className="text-sm text-gray-500">Loading…</div>
      ) : (
        <div className="border rounded-lg p-3">
          <div className="text-sm font-semibold mb-2">Node Status</div>
          {nodes.length === 0 ? (
            <div className="text-sm text-gray-500">No nodes found (check kubeconfig/server config).</div>
          ) : (
            <ul className="text-sm text-gray-700 space-y-1">
              {nodes.slice(0, 8).map((n, idx) => (
                <li key={idx} className="flex items-center justify-between gap-2">
                  <span className="font-medium">{n.name || n.metadata?.name}</span>
                  <span className="text-xs text-gray-500">{n.status || n.conditions?.[0]?.type || 'unknown'}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={refresh}
        className="text-sm px-3 py-2 border rounded hover:bg-gray-50"
        disabled={loading}
      >
        Refresh Kubernetes
      </button>
    </div>
  );
};

const ResourceInventory = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState('aws');

  const tabLabel = useMemo(() => {
    if (tab === 'aws') return 'AWS';
    if (tab === 'azure') return 'Azure';
    if (tab === 'gcp') return 'GCP';
    if (tab === 'k8s') return 'Kubernetes';
    return '';
  }, [tab]);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-2">Resource Inventory</h1>
      <p className="text-gray-600 mb-4">
        A live view of your connected resources. Use the provider pages to configure credentials and manage resources.
      </p>

      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <button
            type="button"
            className={`px-3 py-2 rounded border text-sm ${tab === 'aws' ? 'bg-gray-900 text-white' : 'bg-white hover:bg-gray-50'}`}
            onClick={() => setTab('aws')}
          >
            AWS
          </button>
          <button
            type="button"
            className={`px-3 py-2 rounded border text-sm ${tab === 'azure' ? 'bg-gray-900 text-white' : 'bg-white hover:bg-gray-50'}`}
            onClick={() => setTab('azure')}
          >
            Azure
          </button>
          <button
            type="button"
            className={`px-3 py-2 rounded border text-sm ${tab === 'gcp' ? 'bg-gray-900 text-white' : 'bg-white hover:bg-gray-50'}`}
            onClick={() => setTab('gcp')}
          >
            GCP
          </button>
          <button
            type="button"
            className={`px-3 py-2 rounded border text-sm ${tab === 'k8s' ? 'bg-gray-900 text-white' : 'bg-white hover:bg-gray-50'}`}
            onClick={() => setTab('k8s')}
          >
            Kubernetes
          </button>

          <div className="flex-1" />

          <button
            type="button"
            className="px-3 py-2 rounded border text-sm bg-white hover:bg-gray-50"
            onClick={() => {
              if (tab === 'aws') navigate('/public-cloud/aws');
              if (tab === 'azure') navigate('/public-cloud/azure');
              if (tab === 'gcp') navigate('/public-cloud/gcp');
              if (tab === 'k8s') navigate('/kubernetes/clusters');
            }}
          >
            Open {tabLabel} page
          </button>
        </div>

        {tab === 'aws' && (
          <Panel
            title="AWS Inventory"
            subtitle="Connect with credentials to discover EC2, S3, RDS, Lambda and networking."
          >
            <AWSResources />
          </Panel>
        )}

        {tab === 'azure' && (
          <Panel title="Azure Inventory" subtitle="VMs and Storage Accounts (requires Azure credentials configured in backend).">
            <AzureInventory />
          </Panel>
        )}

        {tab === 'gcp' && (
          <Panel title="GCP Inventory" subtitle="Compute instances and storage buckets (requires service account configured).">
            <GCPInventory />
          </Panel>
        )}

        {tab === 'k8s' && (
          <Panel title="Kubernetes Inventory" subtitle="Nodes, pods, deployments and services from your configured cluster.">
            <KubernetesInventory />
          </Panel>
        )}
      </div>
    </div>
  );
};

export default ResourceInventory;
