import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import CreatePolicyModal from '../../../components/Modals/CreatePolicyModal';
import { CM_EVENTS, policyStore } from '../../../utils/cmStore';

const formatDateTime = (iso) => {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const SeverityBadge = ({ severity }) => {
  const styles = {
    low: 'bg-gray-100 text-gray-700',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-orange-100 text-orange-800',
    critical: 'bg-red-100 text-red-800',
  };

  return (
    <span className={`px-2 py-1 rounded text-xs font-semibold ${styles[severity] || styles.medium}`}>
      {severity?.toUpperCase?.() || 'MEDIUM'}
    </span>
  );
};

const IAMPolicies = () => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [policies, setPolicies] = useState([]);
  const [expandedPolicyId, setExpandedPolicyId] = useState(null);

  const refresh = () => {
    const items = policyStore.list();
    setPolicies(items);
  };

  useEffect(() => {
    refresh();
    const handler = () => refresh();
    window.addEventListener(CM_EVENTS.POLICIES_UPDATED, handler);
    return () => window.removeEventListener(CM_EVENTS.POLICIES_UPDATED, handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const policyCountLabel = useMemo(() => {
    if (policies.length === 0) return 'No custom policies yet';
    if (policies.length === 1) return '1 custom policy';
    return `${policies.length} custom policies`;
  }, [policies.length]);

  return (
    <div className="p-4">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold">IAM Policies Management</h1>
          <p className="text-gray-600 mt-1">Create and manage access policies for your infrastructure resources.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Create Policy
          </button>
          <button
            type="button"
            onClick={refresh}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Policy Management</h2>
            <p className="text-gray-600">
              Quickly create custom policies in the navbar or here, then track and iterate on them below.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <div className="border rounded-lg p-4 flex flex-col items-start bg-gray-50 hover:shadow-md transition">
              <h3 className="font-medium mb-2 flex items-center"><span className="mr-2">📄</span>Policy Templates</h3>
              <p className="text-sm text-gray-500">Manage policy templates</p>
            </div>
            <div className="border rounded-lg p-4 flex flex-col items-start bg-gray-50 hover:shadow-md transition">
              <h3 className="font-medium mb-2 flex items-center"><span className="mr-2">🛠️</span>Custom Policies</h3>
              <p className="text-sm text-gray-500">Create and manage custom policies</p>
            </div>
            <div className="border rounded-lg p-4 flex flex-col items-start bg-gray-50 hover:shadow-md transition">
              <h3 className="font-medium mb-2 flex items-center"><span className="mr-2">🔗</span>Policy Attachments</h3>
              <p className="text-sm text-gray-500">Manage policy assignments</p>
            </div>
          </div>

          {/* Policy Templates Section */}
          <div className="mt-8">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4 flex items-center text-blue-900"><span className="mr-2">📄</span>Common Policy Templates</h2>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <span className="font-bold text-blue-700 mr-2">CIS:</span>
                  <span className="flex-1">Center for Internet Security Controls</span>
                  <a href="https://www.cisecurity.org/controls/cis-controls-list" target="_blank" rel="noopener noreferrer" className="ml-3 px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition">Reference</a>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-blue-700 mr-2">PCI-DSS:</span>
                  <span className="flex-1">Payment Card Industry Data Security Standard</span>
                  <a href="https://www.pcisecuritystandards.org/pci_security/" target="_blank" rel="noopener noreferrer" className="ml-3 px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition">Reference</a>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-blue-700 mr-2">GDPR:</span>
                  <span className="flex-1">General Data Protection Regulation</span>
                  <a href="https://gdpr-info.eu/" target="_blank" rel="noopener noreferrer" className="ml-3 px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition">Reference</a>
                </li>
              </ul>
            </div>
          </div>

          {/* Custom Policies Section */}
          <div className="mt-8">
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-lg font-semibold flex items-center text-green-900"><span className="mr-2">🛠️</span>Custom Policies</h2>
                  <p className="text-sm text-green-800 mt-1">{policyCountLabel}</p>
                </div>
              </div>

              {policies.length === 0 ? (
                <div className="text-sm text-gray-600">
                  Create a policy using <strong>Create Policy</strong> (top right or in the navbar). Your policies will appear here.
                </div>
              ) : (
                <ul className="space-y-3">
                  {policies.map((p) => (
                    <li key={p.id} className="bg-white border border-green-200 rounded-lg p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-gray-900 truncate">{p.name}</span>
                            <SeverityBadge severity={p.severity} />
                            <span className="text-xs text-gray-500">{(p.rules || []).length} rules</span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">Created: {formatDateTime(p.createdAt)}</div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setExpandedPolicyId(expandedPolicyId === p.id ? null : p.id)}
                            className="px-3 py-1.5 text-sm border rounded hover:bg-gray-50"
                          >
                            {expandedPolicyId === p.id ? 'Hide' : 'View'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              policyStore.remove(p.id);
                              toast.info('Policy removed');
                            }}
                            className="px-3 py-1.5 text-sm border border-red-200 text-red-700 rounded hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {expandedPolicyId === p.id && (
                        <div className="mt-4 border-t pt-3">
                          <div className="text-sm text-gray-700 mb-3">{p.description}</div>
                          {(p.rules || []).length > 0 && (
                            <div className="space-y-2">
                              <div className="text-xs font-semibold text-gray-600 uppercase">Rules</div>
                              <ul className="text-sm text-gray-700 space-y-1">
                                {(p.rules || []).map((r, idx) => (
                                  <li key={idx} className="flex flex-wrap items-center gap-2">
                                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">{r.resourceType}</span>
                                    <span className="text-xs text-gray-500">{r.condition}</span>
                                    <span className="text-xs text-gray-500">{r.operator}</span>
                                    <span className="text-xs font-mono bg-gray-50 px-2 py-0.5 rounded">{r.value}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      <CreatePolicyModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={() => {
          setIsCreateOpen(false);
        }}
      />
    </div>
  );
};

export default IAMPolicies;
