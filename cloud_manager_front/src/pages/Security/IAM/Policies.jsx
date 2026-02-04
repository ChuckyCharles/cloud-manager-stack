import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { 
  FileText, 
  Settings, 
  Link2, 
  Shield, 
  Plus, 
  RefreshCw, 
  Trash2, 
  Eye, 
  EyeOff,
  ExternalLink,
  Clock,
  AlertCircle
} from 'lucide-react';
import CreatePolicyModal from '../../../components/Modals/CreatePolicyModal';
import { CM_EVENTS, policyStore } from '../../../utils/cmStore';
import { useTheme } from '../../../context/ThemeContext';

const formatDateTime = (iso) => {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const SeverityBadge = ({ severity, isDarkMode }) => {
  const styles = {
    low: isDarkMode 
      ? 'bg-gray-700 text-gray-300 border-gray-600' 
      : 'bg-gray-100 text-gray-700 border-gray-200',
    medium: isDarkMode 
      ? 'bg-yellow-900/50 text-yellow-300 border-yellow-700' 
      : 'bg-yellow-100 text-yellow-800 border-yellow-200',
    high: isDarkMode 
      ? 'bg-orange-900/50 text-orange-300 border-orange-700' 
      : 'bg-orange-100 text-orange-800 border-orange-200',
    critical: isDarkMode 
      ? 'bg-red-900/50 text-red-300 border-red-700' 
      : 'bg-red-100 text-red-800 border-red-200',
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[severity] || styles.medium}`}>
      {severity?.toUpperCase?.() || 'MEDIUM'}
    </span>
  );
};

const PolicyCard = ({ title, description, icon: Icon, isDarkMode, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`group relative overflow-hidden rounded-xl p-5 text-left transition-all duration-300 hover:scale-[1.02] ${
      isDarkMode 
        ? 'bg-gradient-to-br from-[#1a2942] to-[#111d32] border border-[#1e3a5f] hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10' 
        : 'bg-gradient-to-br from-white to-gray-50 border border-gray-200 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/10'
    }`}
  >
    <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg mb-3 ${
      isDarkMode ? 'bg-cyan-500/20 text-cyan-400' : 'bg-blue-100 text-blue-600'
    }`}>
      <Icon size={20} />
    </div>
    <h3 className={`font-semibold mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h3>
    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{description}</p>
    <div className={`absolute top-0 right-0 w-20 h-20 -mr-10 -mt-10 rounded-full opacity-10 transition-transform duration-300 group-hover:scale-150 ${
      isDarkMode ? 'bg-cyan-400' : 'bg-blue-400'
    }`} />
  </button>
);

const TemplateItem = ({ name, description, href, isDarkMode }) => (
  <div className={`flex items-center justify-between p-4 rounded-lg transition-all duration-200 ${
    isDarkMode 
      ? 'bg-[#1a2942]/50 hover:bg-[#1a2942]' 
      : 'bg-white hover:bg-gray-50'
  }`}>
    <div className="flex items-center gap-3">
      <div className={`w-2 h-2 rounded-full ${isDarkMode ? 'bg-cyan-400' : 'bg-blue-500'}`} />
      <div>
        <span className={`font-semibold ${isDarkMode ? 'text-cyan-400' : 'text-blue-600'}`}>{name}</span>
        <span className={`ml-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{description}</span>
      </div>
    </div>
    <a 
      href={href} 
      target="_blank" 
      rel="noopener noreferrer" 
      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
        isDarkMode 
          ? 'bg-[#111d32] text-cyan-400 hover:bg-cyan-500/20 border border-[#1e3a5f] hover:border-cyan-500/50' 
          : 'bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200'
      }`}
    >
      Reference
      <ExternalLink size={14} />
    </a>
  </div>
);

const IAMPolicies = () => {
  const { isDarkMode } = useTheme();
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
    <div className={`min-h-screen p-6 ${isDarkMode ? 'bg-[#0a1628]' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            IAM Policies Management
          </h1>
          <p className={`mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Create and manage access policies for your infrastructure resources.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 ${
              isDarkMode 
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-400 hover:to-blue-400 shadow-lg shadow-cyan-500/25' 
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-500/25'
            }`}
          >
            <Plus size={18} />
            Create Policy
          </button>
          <button
            type="button"
            onClick={refresh}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 ${
              isDarkMode 
                ? 'bg-[#1a2942] text-gray-300 hover:bg-[#243654] border border-[#1e3a5f]' 
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 shadow-sm'
            }`}
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`rounded-2xl p-6 mb-6 ${
        isDarkMode 
          ? 'bg-[#111d32] border border-[#1e3a5f]' 
          : 'bg-white border border-gray-200 shadow-sm'
      }`}>
        {/* Quick Actions */}
        <div className="mb-8">
          <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Quickly create custom policies in the navbar or here, then track and iterate on them below.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <PolicyCard 
              title="Policy Templates" 
              description="Manage policy templates" 
              icon={FileText} 
              isDarkMode={isDarkMode} 
            />
            <PolicyCard 
              title="Custom Policies" 
              description="Create and manage custom policies" 
              icon={Settings} 
              isDarkMode={isDarkMode} 
            />
            <PolicyCard 
              title="Policy Attachments" 
              description="Manage policy assignments" 
              icon={Link2} 
              isDarkMode={isDarkMode} 
            />
          </div>
        </div>

        {/* Policy Templates Section */}
        <div className={`rounded-xl p-6 mb-6 ${
          isDarkMode 
            ? 'bg-gradient-to-br from-[#1a2942] to-[#111d32] border border-[#1e3a5f]' 
            : 'bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200'
        }`}>
          <div className="flex items-center gap-3 mb-5">
            <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-cyan-500/20' : 'bg-blue-100'}`}>
              <Shield className={isDarkMode ? 'text-cyan-400' : 'text-blue-600'} size={20} />
            </div>
            <h2 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Common Policy Templates
            </h2>
          </div>
          <div className="space-y-3">
            <TemplateItem 
              name="CIS:" 
              description="Center for Internet Security Controls" 
              href="https://www.cisecurity.org/controls/cis-controls-list" 
              isDarkMode={isDarkMode} 
            />
            <TemplateItem 
              name="PCI-DSS:" 
              description="Payment Card Industry Data Security Standard" 
              href="https://www.pcisecuritystandards.org/pci_security/" 
              isDarkMode={isDarkMode} 
            />
            <TemplateItem 
              name="GDPR:" 
              description="General Data Protection Regulation" 
              href="https://gdpr-info.eu/" 
              isDarkMode={isDarkMode} 
            />
          </div>
        </div>

        {/* Custom Policies Section */}
        <div className={`rounded-xl p-6 ${
          isDarkMode 
            ? 'bg-gradient-to-br from-[#1a2942] to-[#111d32] border border-[#1e3a5f]' 
            : 'bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200'
        }`}>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-emerald-500/20' : 'bg-emerald-100'}`}>
                <Settings className={isDarkMode ? 'text-emerald-400' : 'text-emerald-600'} size={20} />
              </div>
              <div>
                <h2 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Custom Policies
                </h2>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {policyCountLabel}
                </p>
              </div>
            </div>
          </div>

          {policies.length === 0 ? (
            <div className={`flex flex-col items-center justify-center py-12 rounded-xl border-2 border-dashed ${
              isDarkMode ? 'border-[#1e3a5f] bg-[#0a1628]/50' : 'border-gray-200 bg-white/50'
            }`}>
              <AlertCircle className={`mb-3 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} size={40} />
              <p className={`text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Create a policy using <strong>Create Policy</strong> (top right or in the navbar).<br />
                Your policies will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {policies.map((p) => (
                <div 
                  key={p.id} 
                  className={`rounded-xl overflow-hidden transition-all duration-200 ${
                    isDarkMode 
                      ? 'bg-[#0a1628] border border-[#1e3a5f] hover:border-emerald-500/30' 
                      : 'bg-white border border-emerald-200 hover:border-emerald-300 hover:shadow-md'
                  }`}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className={`font-semibold text-lg ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {p.name}
                          </span>
                          <SeverityBadge severity={p.severity} isDarkMode={isDarkMode} />
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                            isDarkMode ? 'bg-[#1a2942] text-gray-400' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {(p.rules || []).length} rules
                          </span>
                        </div>
                        <div className={`flex items-center gap-1.5 text-xs mt-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                          <Clock size={12} />
                          Created: {formatDateTime(p.createdAt)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedPolicyId(expandedPolicyId === p.id ? null : p.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg font-medium transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-[#1a2942] text-gray-300 hover:bg-[#243654] border border-[#1e3a5f]' 
                              : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
                          }`}
                        >
                          {expandedPolicyId === p.id ? (
                            <><EyeOff size={14} /> Hide</>
                          ) : (
                            <><Eye size={14} /> View</>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            policyStore.remove(p.id);
                            toast.info('Policy removed');
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg font-medium transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-red-900/30 text-red-400 hover:bg-red-900/50 border border-red-800' 
                              : 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                          }`}
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>

                  {expandedPolicyId === p.id && (
                    <div className={`px-4 pb-4 pt-2 border-t ${
                      isDarkMode ? 'border-[#1e3a5f] bg-[#111d32]/50' : 'border-gray-100 bg-gray-50/50'
                    }`}>
                      {p.description && (
                        <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {p.description}
                        </p>
                      )}
                      {(p.rules || []).length > 0 && (
                        <div>
                          <div className={`text-xs font-semibold uppercase tracking-wide mb-3 ${
                            isDarkMode ? 'text-gray-500' : 'text-gray-500'
                          }`}>Rules</div>
                          <div className="space-y-2">
                            {(p.rules || []).map((r, idx) => (
                              <div 
                                key={idx} 
                                className={`flex flex-wrap items-center gap-2 p-3 rounded-lg ${
                                  isDarkMode ? 'bg-[#0a1628]' : 'bg-white'
                                }`}
                              >
                                <span className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                                  isDarkMode ? 'bg-cyan-500/20 text-cyan-400' : 'bg-blue-100 text-blue-700'
                                }`}>{r.resourceType}</span>
                                <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{r.condition}</span>
                                <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{r.operator}</span>
                                <span className={`text-xs font-mono px-2 py-1 rounded ${
                                  isDarkMode ? 'bg-[#1a2942] text-emerald-400' : 'bg-gray-100 text-gray-700'
                                }`}>{r.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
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
