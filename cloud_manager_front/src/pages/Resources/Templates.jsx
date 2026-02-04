import React, { useEffect, useMemo, useState } from 'react';
import {
  FileCode,
  Cloud,
  Container,
  Settings,
  Download,
  Copy,
  ChevronDown,
  ChevronUp,
  Terminal,
  Play,
  FileText,
  Layers,
  RefreshCw,
  Plus,
  Search,
  Filter,
  Code,
  ExternalLink,
  CheckCircle
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import {
  getCloudTemplates,
  getKubernetesTemplates,
  getCustomTemplates,
  getTemplateContent,
  getTemplateDownloadUrl,
} from '../../api/services/templateService';

const guessLanguage = (filename) => {
  const lower = String(filename || '').toLowerCase();
  if (lower.endsWith('.tf')) return 'terraform';
  if (lower.endsWith('.json')) return 'json';
  if (lower.endsWith('.yml') || lower.endsWith('.yaml')) return 'yaml';
  if (lower.endsWith('.sh')) return 'bash';
  if (lower.endsWith('.py')) return 'python';
  return 'text';
};

const getLangColor = (lang, isDarkMode) => {
  const colors = {
    terraform: isDarkMode ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' : 'bg-purple-100 text-purple-700 border-purple-200',
    json: isDarkMode ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' : 'bg-yellow-100 text-yellow-700 border-yellow-200',
    yaml: isDarkMode ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-green-100 text-green-700 border-green-200',
    bash: isDarkMode ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : 'bg-orange-100 text-orange-700 border-orange-200',
    python: isDarkMode ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 'bg-blue-100 text-blue-700 border-blue-200',
    text: isDarkMode ? 'bg-gray-500/20 text-gray-400 border-gray-500/30' : 'bg-gray-100 text-gray-700 border-gray-200',
  };
  return colors[lang] || colors.text;
};

const usageHint = (filename) => {
  const lower = String(filename || '').toLowerCase();
  if (lower.endsWith('.tf') || lower.startsWith('terraform-')) {
    return { cmd: 'terraform init && terraform apply', tool: 'Terraform' };
  }
  if (lower.startsWith('ansible-') || lower.includes('ansible')) {
    return { cmd: 'ansible-playbook <file> -i <hosts>', tool: 'Ansible' };
  }
  if (lower.startsWith('k8s-') || lower.includes('k8s') || lower.endsWith('.yaml') || lower.endsWith('.yml')) {
    return { cmd: 'kubectl apply -f <file>', tool: 'Kubernetes' };
  }
  return { cmd: 'Download and customize', tool: 'Generic' };
};

const TemplateCard = ({ template, subtitle, isDarkMode }) => {
  const filename = template.filename || template.id;
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const downloadUrl = getTemplateDownloadUrl(filename);
  const lang = guessLanguage(filename);
  const usage = usageHint(filename);

  return (
    <div className={`rounded-xl overflow-hidden transition-all duration-200 ${
      isDarkMode
        ? 'bg-[#0a1628] border border-[#1e3a5f] hover:border-cyan-500/30'
        : 'bg-white border border-gray-200 hover:border-blue-300 hover:shadow-md'
    }`}>
      <button
        type="button"
        onClick={onToggle}
        className={`w-full text-left p-5 flex items-start justify-between gap-4 transition-colors ${
          isDarkMode ? 'hover:bg-[#111d32]' : 'hover:bg-gray-50'
        }`}
      >
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-lg ${
            isDarkMode ? 'bg-cyan-500/20 text-cyan-400' : 'bg-blue-100 text-blue-600'
          }`}>
            <FileCode size={24} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {template.name}
              </h3>
              {subtitle && (
                <span className={`text-xs px-2.5 py-1 rounded-full border ${
                  isDarkMode ? 'bg-[#1a2942] text-gray-400 border-[#1e3a5f]' : 'bg-gray-100 text-gray-600 border-gray-200'
                }`}>
                  {subtitle}
                </span>
              )}
              <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${getLangColor(lang, isDarkMode)}`}>
                {lang.toUpperCase()}
              </span>
            </div>
            <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {template.description || 'Infrastructure template file'}
            </p>
            <p className={`text-xs mt-2 font-mono ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              {filename}
            </p>
          </div>
        </div>
        <div className={`flex items-center gap-2 text-sm font-medium ${
          isDarkMode ? 'text-cyan-400' : 'text-blue-600'
        }`}>
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          {open ? 'Hide' : 'Preview'}
        </div>
      </button>

      {open && (
        <div className={`p-5 border-t ${
          isDarkMode ? 'bg-[#111d32] border-[#1e3a5f]' : 'bg-gray-50 border-gray-200'
        }`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
              isDarkMode ? 'bg-[#0a1628]' : 'bg-white border border-gray-200'
            }`}>
              <Terminal size={14} className={isDarkMode ? 'text-green-400' : 'text-green-600'} />
              <span className={`text-xs font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {usage.tool}:
              </span>
              <code className={`text-xs font-mono ${isDarkMode ? 'text-cyan-400' : 'text-blue-600'}`}>
                {usage.cmd}
              </code>
            </div>
            <div className="flex items-center gap-2">
              <a
                className={`inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg font-medium transition-all ${
                  isDarkMode
                    ? 'bg-[#1a2942] text-gray-300 hover:bg-[#243654] border border-[#1e3a5f]'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
                href={downloadUrl}
                target="_blank"
                rel="noreferrer"
              >
                <Download size={14} />
                Download
              </a>
              <button
                type="button"
                className={`inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg font-medium transition-all ${
                  copied
                    ? isDarkMode
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'bg-green-100 text-green-700 border border-green-200'
                    : isDarkMode
                      ? 'bg-[#1a2942] text-gray-300 hover:bg-[#243654] border border-[#1e3a5f]'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
                onClick={handleCopy}
                disabled={!content}
              >
                {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          {loading ? (
            <div className={`flex items-center justify-center py-8 ${
              isDarkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              <RefreshCw size={20} className="animate-spin mr-2" />
              Loading template…
            </div>
          ) : error ? (
            <div className="text-sm text-red-500 py-4">{error}</div>
          ) : (
            <pre className={`text-xs p-4 rounded-xl overflow-x-auto ${
              isDarkMode
                ? 'bg-[#0a1628] text-green-400 border border-[#1e3a5f]'
                : 'bg-gray-900 text-green-400'
            }`}>
              {content}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};

const TabButton = ({ active, onClick, children, icon: Icon, count, isDarkMode }) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
      active
        ? isDarkMode
          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
          : 'bg-blue-100 text-blue-700 border border-blue-200'
        : isDarkMode
          ? 'text-gray-400 hover:bg-[#1a2942] hover:text-gray-300 border border-transparent'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-transparent'
    }`}
  >
    {Icon && <Icon size={16} />}
    {children}
    {count !== undefined && (
      <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${
        active
          ? isDarkMode ? 'bg-cyan-500/30' : 'bg-blue-200'
          : isDarkMode ? 'bg-[#1a2942]' : 'bg-gray-200'
      }`}>
        {count}
      </span>
    )}
  </button>
);

const ResourceTemplates = () => {
  const { isDarkMode } = useTheme();
  const [cloudTemplates, setCloudTemplates] = useState([]);
  const [kubernetesTemplates, setKubernetesTemplates] = useState([]);
  const [customTemplates, setCustomTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('cloud');
  const [searchQuery, setSearchQuery] = useState('');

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
    let list = [];
    if (tab === 'cloud') list = cloudTemplates;
    else if (tab === 'k8s') list = kubernetesTemplates;
    else if (tab === 'custom') list = customTemplates;
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(t => 
        t.name?.toLowerCase().includes(q) || 
        t.description?.toLowerCase().includes(q) ||
        t.filename?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [tab, cloudTemplates, kubernetesTemplates, customTemplates, searchQuery]);

  const subtitleFor = (t) => {
    if (tab === 'cloud') return t.platform;
    if (tab === 'k8s') return `K8s ${t.k8s_version || '1.x'}`;
    if (tab === 'custom') return t.template_type;
    return '';
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-[#0a1628]' : 'bg-gray-50'}`}>
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className={`w-8 h-8 animate-spin ${isDarkMode ? 'text-cyan-400' : 'text-blue-600'}`} />
          <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Loading templates…</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-6 ${isDarkMode ? 'bg-[#0a1628]' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20' : 'bg-gradient-to-br from-blue-100 to-indigo-100'}`}>
            <Layers className={isDarkMode ? 'text-cyan-400' : 'text-blue-600'} size={32} />
          </div>
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Resource Templates
            </h1>
            <p className={`mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Infrastructure as Code templates for cloud provisioning
            </p>
          </div>
        </div>

        <button className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 ${
          isDarkMode
            ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-400 hover:to-blue-400 shadow-lg shadow-cyan-500/25'
            : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-500/25'
        }`}>
          <Plus size={18} />
          Upload Template
        </button>
      </div>

      {/* Main Content */}
      <div className={`rounded-2xl p-6 ${isDarkMode ? 'bg-[#111d32] border border-[#1e3a5f]' : 'bg-white border border-gray-200 shadow-sm'}`}>
        {/* Tabs and Search */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <TabButton active={tab === 'cloud'} onClick={() => setTab('cloud')} icon={Cloud} count={cloudTemplates.length} isDarkMode={isDarkMode}>
              Cloud
            </TabButton>
            <TabButton active={tab === 'k8s'} onClick={() => setTab('k8s')} icon={Container} count={kubernetesTemplates.length} isDarkMode={isDarkMode}>
              Kubernetes
            </TabButton>
            <TabButton active={tab === 'custom'} onClick={() => setTab('custom')} icon={Settings} count={customTemplates.length} isDarkMode={isDarkMode}>
              Custom
            </TabButton>
          </div>

          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            isDarkMode ? 'bg-[#0a1628] border border-[#1e3a5f]' : 'bg-gray-50 border border-gray-200'
          }`}>
            <Search size={16} className={isDarkMode ? 'text-gray-500' : 'text-gray-400'} />
            <input
              type="text"
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`bg-transparent border-none outline-none text-sm w-48 ${
                isDarkMode ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
              }`}
            />
          </div>
        </div>

        {error ? (
          <div className="text-center py-12">
            <p className="text-red-500">Error loading templates: {error.message}</p>
          </div>
        ) : items.length === 0 ? (
          <div className={`flex flex-col items-center justify-center py-16 rounded-xl border-2 border-dashed ${
            isDarkMode ? 'border-[#1e3a5f] bg-[#0a1628]/50' : 'border-gray-200 bg-gray-50/50'
          }`}>
            <FileText className={`mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`} size={48} />
            <p className={`text-lg font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {searchQuery ? 'No templates match your search' : 'No templates found'}
            </p>
            <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              {searchQuery ? 'Try a different search term' : 'Upload a template to get started'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((t) => (
              <TemplateCard key={t.id} template={t} subtitle={subtitleFor(t)} isDarkMode={isDarkMode} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResourceTemplates;
