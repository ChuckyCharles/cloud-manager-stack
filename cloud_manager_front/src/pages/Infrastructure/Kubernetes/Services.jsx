import React, { useEffect, useState } from 'react';
import { getKubernetesServices } from '../../../api/services/kubernetesService';

const KubernetesServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const data = await getKubernetesServices();
        setServices(data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  if (loading) {
    return <div className="p-4">Loading Kubernetes Services...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">Error loading Kubernetes Services: {error.message}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Kubernetes Services</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Services Overview</h2>
            {
              services.length > 0 ? (
                <div className="grid gap-4">
                  {services.map((service) => (
                    <div key={service.name} className="border p-4 rounded-lg">
                      <h3 className="text-lg font-semibold">{service.name}</h3>
                      <p>Namespace: {service.namespace}</p>
                      <p>Type: {service.type}</p>
                      <p>Cluster IP: {service.cluster_ip || 'N/A'}</p>
                      <p>External IPs: {service.external_ips && service.external_ips.length > 0 ? service.external_ips.join(', ') : 'N/A'}</p>
                      <p>Ports: {service.ports.map(p => `${p.port}/${p.protocol}`).join(', ')}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No Kubernetes services found.</p>
              )
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default KubernetesServices; 