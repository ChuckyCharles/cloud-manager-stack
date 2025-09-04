import React, { useEffect, useState } from 'react';
import { getCloudTemplates, getKubernetesTemplates, getCustomTemplates } from '../../api/services/templateService.ts';

const ResourceTemplates = () => {
  const [cloudTemplates, setCloudTemplates] = useState([]);
  const [kubernetesTemplates, setKubernetesTemplates] = useState([]);
  const [customTemplates, setCustomTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const cloudData = await getCloudTemplates();
        setCloudTemplates(cloudData);
        const k8sData = await getKubernetesTemplates();
        setKubernetesTemplates(k8sData);
        const customData = await getCustomTemplates();
        setCustomTemplates(customData);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="p-4">Loading Infrastructure Templates...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">Error loading Infrastructure Templates: {error.message}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Resource Templates</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Cloud Templates</h2>
            {
              cloudTemplates.length > 0 ? (
                <div className="grid gap-4">
                  {cloudTemplates.map((template) => (
                    <div key={template.id} className="border p-4 rounded-lg">
                      <h3 className="text-lg font-semibold">{template.name}</h3>
                      <p>Platform: {template.platform}</p>
                      <p>Description: {template.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No cloud templates found.</p>
              )
            }
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Kubernetes Templates</h2>
            {
              kubernetesTemplates.length > 0 ? (
                <div className="grid gap-4">
                  {kubernetesTemplates.map((template) => (
                    <div key={template.id} className="border p-4 rounded-lg">
                      <h3 className="text-lg font-semibold">{template.name}</h3>
                      <p>Kubernetes Version: {template.k8s_version}</p>
                      <p>Description: {template.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No Kubernetes templates found.</p>
              )
            }
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-2">Custom Templates</h2>
            {
              customTemplates.length > 0 ? (
                <div className="grid gap-4">
                  {customTemplates.map((template) => (
                    <div key={template.id} className="border p-4 rounded-lg">
                      <h3 className="text-lg font-semibold">{template.name}</h3>
                      <p>Type: {template.template_type}</p>
                      <p>Description: {template.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No custom templates found.</p>
              )
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceTemplates; 