import React, { useEffect, useState } from 'react';
import { getKubernetesDeployments, getKubernetesPods } from '../../../api/services/kubernetesService';

const KubernetesWorkloads = () => {
  const [deployments, setDeployments] = useState([]);
  const [pods, setPods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchWorkloads = async () => {
      try {
        const deploymentsData = await getKubernetesDeployments();
        setDeployments(deploymentsData);
        const podsData = await getKubernetesPods();
        setPods(podsData);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkloads();
  }, []);

  if (loading) {
    return <div className="p-4">Loading Kubernetes Workloads...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">Error loading Kubernetes Workloads: {error.message}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Kubernetes Workloads</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Deployments</h2>
            {
              deployments.length > 0 ? (
                <div className="grid gap-4">
                  {deployments.map((deployment) => (
                    <div key={deployment.name} className="border p-4 rounded-lg">
                      <h3 className="text-lg font-semibold">{deployment.name}</h3>
                      <p>Namespace: {deployment.namespace}</p>
                      <p>Replicas: {deployment.replicas}</p>
                      <p>Available Replicas: {deployment.available_replicas}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No Kubernetes deployments found.</p>
              )
            }
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Pods</h2>
            {
              pods.length > 0 ? (
                <div className="grid gap-4">
                  {pods.map((pod) => (
                    <div key={pod.name} className="border p-4 rounded-lg">
                      <h3 className="text-lg font-semibold">{pod.name}</h3>
                      <p>Namespace: {pod.namespace}</p>
                      <p>Status: {pod.status}</p>
                      <p>Node: {pod.node_name || 'N/A'}</p>
                      <p>IP: {pod.pod_ip || 'N/A'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No Kubernetes pods found.</p>
              )
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default KubernetesWorkloads; 