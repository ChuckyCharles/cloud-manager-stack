import React, { useEffect, useState } from 'react';
import { getKubernetesNodes } from '../../../api/services/kubernetesService';

const Clusters = () => {
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNodes = async () => {
      try {
        const data = await getKubernetesNodes();
        setNodes(data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchNodes();
  }, []);

  if (loading) {
    return <div className="p-4">Loading Kubernetes Nodes...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">Error loading Kubernetes Nodes: {error.message}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Kubernetes Clusters</h1>
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Kubernetes Nodes</h2>
        {
          nodes.length > 0 ? (
            <div className="grid gap-4">
              {nodes.map((node) => (
                <div key={node.name} className="border p-4 rounded-lg">
                  <h3 className="text-lg font-semibold">{node.name}</h3>
                  <p>Status: {node.status}</p>
                  <p>Roles: {node.roles.join(', ')}</p>
                  <p>Version: {node.kubernetes_version}</p>
                  <p>OS: {node.os_image}</p>
                  <p>Internal IP: {node.internal_ip || 'N/A'}</p>
                </div>
              ))}
            </div>
          ) : (
            <p>No Kubernetes nodes found or connected.</p>
          )
        }
      </div>
    </div>
  );
};

export default Clusters; 