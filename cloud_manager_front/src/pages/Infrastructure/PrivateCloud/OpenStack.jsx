import React, { useEffect, useState } from 'react';
import { getOpenStackInstances, getOpenStackVolumes, getOpenStackNetworks } from '../../../api/services/openstackService';

const OpenStack = () => {
  const [instances, setInstances] = useState([]);
  const [volumes, setVolumes] = useState([]);
  const [networks, setNetworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const instancesData = await getOpenStackInstances();
        setInstances(instancesData);
        const volumesData = await getOpenStackVolumes();
        setVolumes(volumesData);
        const networksData = await getOpenStackNetworks();
        setNetworks(networksData);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="p-4">Loading OpenStack Resources...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">Error loading OpenStack Resources: {error.message}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">OpenStack Infrastructure Management</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Compute (Nova)</h2>
            {
              instances.length > 0 ? (
                <div className="grid gap-4">
                  {instances.map((instance) => (
                    <div key={instance.id} className="border p-4 rounded-lg">
                      <h3 className="text-lg font-semibold">{instance.name}</h3>
                      <p>Status: {instance.status}</p>
                      <p>Image: {instance.image_name}</p>
                      <p>Flavor: {instance.flavor_name}</p>
                      <p>Power State: {instance.power_state}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No OpenStack instances found.</p>
              )
            }
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Storage (Swift/Cinder)</h2>
            {
              volumes.length > 0 ? (
                <div className="grid gap-4">
                  {volumes.map((volume) => (
                    <div key={volume.id} className="border p-4 rounded-lg">
                      <h3 className="text-lg font-semibold">{volume.name}</h3>
                      <p>Status: {volume.status}</p>
                      <p>Size: {volume.size_gb} GB</p>
                      <p>Attachments: {volume.attachments.length > 0 ? volume.attachments.map(a => a.device).join(', ') : 'None'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No OpenStack volumes found.</p>
              )
            }
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Networking (Neutron)</h2>
            {
              networks.length > 0 ? (
                <div className="grid gap-4">
                  {networks.map((network) => (
                    <div key={network.id} className="border p-4 rounded-lg">
                      <h3 className="text-lg font-semibold">{network.name}</h3>
                      <p>Status: {network.status}</p>
                      <p>Shared: {network.shared ? 'Yes' : 'No'}</p>
                      <p>External: {network.router_external ? 'Yes' : 'No'}</p>
                      <p>Subnets: {network.subnets.join(', ')}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No OpenStack networks found.</p>
              )
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpenStack; 