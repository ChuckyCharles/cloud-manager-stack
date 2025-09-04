import React, { useEffect, useState } from 'react';
import { getVMwareVirtualMachines, getVMwareDatastores, getVMwareNetworks } from '../../../api/services/vmwareService';

const VMware = () => {
  const [virtualMachines, setVirtualMachines] = useState([]);
  const [datastores, setDatastores] = useState([]);
  const [networks, setNetworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const vmData = await getVMwareVirtualMachines();
        setVirtualMachines(vmData);
        const dsData = await getVMwareDatastores();
        setDatastores(dsData);
        const netData = await getVMwareNetworks();
        setNetworks(netData);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="p-4">Loading VMware Resources...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">Error loading VMware Resources: {error.message}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">VMware Infrastructure Management</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Virtual Machines</h2>
            {
              virtualMachines.length > 0 ? (
                <div className="grid gap-4">
                  {virtualMachines.map((vm) => (
                    <div key={vm.name} className="border p-4 rounded-lg">
                      <h3 className="text-lg font-semibold">{vm.name}</h3>
                      <p>Status: {vm.status}</p>
                      <p>CPU: {vm.cpu}</p>
                      <p>Memory: {vm.memory_gb} GB</p>
                      <p>OS: {vm.guest_os}</p>
                      <p>IP Address: {vm.ip_address || 'N/A'}</p>
                      <p>Power State: {vm.power_state}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No virtual machines found.</p>
              )
            }
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Datastores</h2>
            {
              datastores.length > 0 ? (
                <div className="grid gap-4">
                  {datastores.map((ds) => (
                    <div key={ds.name} className="border p-4 rounded-lg">
                      <h3 className="text-lg font-semibold">{ds.name}</h3>
                      <p>Capacity: {ds.capacity_gb} GB</p>
                      <p>Free Space: {ds.free_space_gb} GB</p>
                      <p>Type: {ds.type}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No datastores found.</p>
              )
            }
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Networks</h2>
            {
              networks.length > 0 ? (
                <div className="grid gap-4">
                  {networks.map((net) => (
                    <div key={net.name} className="border p-4 rounded-lg">
                      <h3 className="text-lg font-semibold">{net.name}</h3>
                      <p>Type: {net.type}</p>
                      <p>VLAN ID: {net.vlan_id || 'N/A'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No networks found.</p>
              )
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default VMware; 