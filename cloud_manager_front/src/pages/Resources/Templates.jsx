import React, { useEffect, useMemo, useState } from 'react';
import {
  getCloudTemplates,
  getKubernetesTemplates,
  getCustomTemplates,
  getTemplateContent,
  getTemplateDownloadUrl,
} from '../../api/services/templateService';

const guessLanguage = (filename) => {
  const lower = String(filename || '').toLowerCase();
  if (lower.endsWith('.tf')) return 'hcl';
  if (lower.endsWith('.json')) return 'json';
  if (lower.endsWith('.yml') || lower.endsWith('.yaml')) return 'yaml';
  return 'text';
};

const usageHint = (filename) => {
  const lower = String(filename || '').toLowerCase();
  if (lower.endsWith('.tf') || lower.startsWith('terraform-')) {
    return 'Terraform: terraform init && terraform apply';
  }
  if (lower.startsWith('ansible-') || lower.includes('ansible')) {
    return 'Ansible: ansible-playbook <file> -i <hosts>'; 
  }
  if (lower.startsWith('k8s-') || lower.includes('k8s')) {
    return 'Kubernetes: kubectl apply -f <file>';
  }
  return 'Download and adapt this template to your environment.';
};

const TemplateCard = ({ template, subtitle }) => {
  const filename = template.filename || template.id;
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onToggle = async () => {
    const next = !open;
    setOpen(next);
    if (!next) return;
    if (content) return;

    setLoading(true);
    setError('');
    try {
      const text = await getTemplateContent(filename);
      setContent(text);
    } catch (e) {
      setError(e?.response?.data?.detail || e?.message || 'Failed to load template content');
    } finally {
      setLoading(false);
    }
  };

  const downloadUrl = getTemplateDownloadUrl(filename);
  const lang = guessLanguage(filename);

  return (
    <div className="border rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full text-left p-4 bg-white hover:bg-gray-50 flex items-start justify-between gap-4"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold">{template.name}</h3>
            {subtitle && (
              <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700">
                {subtitle}
              </span>
            )}
            <span className="text-xs px-2 py-1 rounded bg-gray-900 text-white">
              {lang.toUpperCase()}
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-1">{template.description || 'Template file'}</p>
          <p className="text-xs text-gray-400 mt-1 font-mono">{filename}</p>
        </div>
        <div className="text-sm text-gray-500">{open ? 'Hide' : 'Preview'}</div>
      </button>

      {open && (
        <div className="p-4 bg-gray-50 border-t">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <p className="text-xs text-gray-600">
              <span className="font-semibold">Usage:</span> {usageHint(filename)}
            </p>
            <div className="flex items-center gap-2">
              <a
                className="text-sm px-3 py-1.5 border rounded bg-white hover:bg-gray-100"
                href={downloadUrl}
                target="_blank"
                rel="noreferrer"
              >
                Download
              </a>
              <button
                type="button"
                className="text-sm px-3 py-1.5 border rounded bg-white hover:bg-gray-100"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(content || '');
                  } catch {
                    // ignore
                  }
                }}
                disabled={!content}
              >
                Copy
              </button>
            </div>
          </div>

          {loading ? (
            <div className="text-sm text-gray-500">Loading template…</div>
          ) : error ? (
            <div className="text-sm text-red-600">{error}</div>
          ) : (
            <pre className="text-xs bg-black text-green-100 p-4 rounded-lg overflow-x-auto whitespace-pre">
              {content}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};

const ResourceTemplates = () => {
  const [cloudTemplates, setCloudTemplates] = useState([]);
  const [kubernetesTemplates, setKubernetesTemplates] = useState([]);
  const [customTemplates, setCustomTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('cloud');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cloudData, k8sData, customData] = await Promise.all([
          getCloudTemplates(),
          getKubernetesTemplates(),
          getCustomTemplates(),
        ]);
        setCloudTemplates(cloudData || []);
        setKubernetesTemplates(k8sData || []);
        setCustomTemplates(customData || []);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const items = useMemo(() => {
    if (tab === 'cloud') return cloudTemplates;
    if (tab === 'k8s') return kubernetesTemplates;
    if (tab === 'custom') return customTemplates;
    return [];
  }, [tab, cloudTemplates, kubernetesTemplates, customTemplates]);

  const subtitleFor = (t) => {
    if (tab === 'cloud') return t.platform;
    if (tab === 'k8s') return `K8s ${t.k8s_version || '1.x'}`;
    if (tab === 'custom') return t.template_type;
    return '';
  };

  if (loading) {
    return <div className="p-4">Loading Resource Templates…</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">Error loading templates: {error.message}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Resource Templates</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            type="button"
            onClick={() => setTab('cloud')}
            className={`px-3 py-2 rounded border text-sm ${tab === 'cloud' ? 'bg-gray-900 text-white' : 'bg-white hover:bg-gray-50'}`}
          >
            Cloud
          </button>
          <button
            type="button"
            onClick={() => setTab('k8s')}
            className={`px-3 py-2 rounded border text-sm ${tab === 'k8s' ? 'bg-gray-900 text-white' : 'bg-white hover:bg-gray-50'}`}
          >
            Kubernetes
          </button>
          <button
            type="button"
            onClick={() => setTab('custom')}
            className={`px-3 py-2 rounded border text-sm ${tab === 'custom' ? 'bg-gray-900 text-white' : 'bg-white hover:bg-gray-50'}`}
          >
            Custom
          </button>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-gray-500">No templates found.</p>
        ) : (
          <div className="grid gap-3">
            {items.map((t) => (
              <TemplateCard key={t.id} template={t} subtitle={subtitleFor(t)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResourceTemplates;
