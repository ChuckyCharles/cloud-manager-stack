import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Server,
  HardDrive,
  Database,
  Network,
  Cloud,
  Box,
  Layers,
  RefreshCw,
  Search,
  Filter,
  ExternalLink,
  MoreVertical,
  CheckCircle,
  AlertCircle,
  Clock,
  Cpu,
  MemoryStick,
  Globe,
  Shield,
  Activity,
  TrendingUp,
  ArrowUpRight,
  ChevronRight
} from 'lucide-react';
import { FaAws } from 'react-icons/fa';
import { VscAzure } from 'react-icons/vsc';
import { SiGooglecloud, SiVmware, SiOpenstack } from 'react-icons/si';
import { useTheme } from '../../context/ThemeContext';

// Mock inventory data representing multi-cloud resources
const mockInventoryData = {
  summary: {
    totalResources: 247,
    activeResources: 198,
    totalCost: 12450.00,
    healthyPercent: 94
  },
  resources: [
    // AWS Resources
    { id: 'aws-ec2-001', name: 'prod-api-server-01', type: 'Compute', service: 'EC2', provider: 'aws', region: 'us-east-1', status: 'running', cost: 156.00, specs: '4 vCPU, 16GB RAM' },
    { id: 'aws-ec2-002', name: 'prod-api-server-02', type: 'Compute', service: 'EC2', provider: 'aws', region: 'us-east-1', status: 'running', cost: 156.00, specs: '4 vCPU, 16GB RAM' },
    { id: 'aws-rds-001', name: 'prod-database-primary', type: 'Database', service: 'RDS', provider: 'aws', region: 'us-east-1', status: 'available', cost: 420.00, specs: 'db.r5.large, 500GB' },
    { id: 'aws-s3-001', name: 'prod-assets-bucket', type: 'Storage', service: 'S3', provider: 'aws', region: 'us-east-1', status: 'active', cost: 45.00, specs: '2.5 TB' },
    { id: 'aws-s3-002', name: 'prod-backups-bucket', type: 'Storage', service: 'S3', provider: 'aws', region: 'us-west-2', status: 'active', cost: 89.00, specs: '8.2 TB' },
    { id: 'aws-lambda-001', name: 'image-processor', type: 'Serverless', service: 'Lambda', provider: 'aws', region: 'us-east-1', status: 'active', cost: 12.00, specs: '512MB, 1M invocations' },
    { id: 'aws-elb-001', name: 'prod-load-balancer', type: 'Network', service: 'ELB', provider: 'aws', region: 'us-east-1', status: 'active', cost: 28.00, specs: 'Application LB' },
    // Azure Resources
    { id: 'azure-vm-001', name: 'staging-web-server', type: 'Compute', service: 'Virtual Machine', provider: 'azure', region: 'East US', status: 'running', cost: 180.00, specs: 'D4s_v3, 16GB RAM' },
    { id: 'azure-vm-002', name: 'dev-test-server', type: 'Compute', service: 'Virtual Machine', provider: 'azure', region: 'West Europe', status: 'stopped', cost: 0, specs: 'B2s, 4GB RAM' },
    { id: 'azure-sql-001', name: 'staging-sqldb', type: 'Database', service: 'SQL Database', provider: 'azure', region: 'East US', status: 'online', cost: 250.00, specs: 'S3, 100 DTU' },
    { id: 'azure-blob-001', name: 'media-storage', type: 'Storage', service: 'Blob Storage', provider: 'azure', region: 'East US', status: 'active', cost: 65.00, specs: '1.8 TB' },
    { id: 'azure-aks-001', name: 'staging-k8s-cluster', type: 'Kubernetes', service: 'AKS', provider: 'azure', region: 'East US', status: 'running', cost: 320.00, specs: '3 nodes, D2s_v3' },
    // GCP Resources
    { id: 'gcp-gce-001', name: 'analytics-worker-01', type: 'Compute', service: 'Compute Engine', provider: 'gcp', region: 'us-central1', status: 'running', cost: 142.00, specs: 'n2-standard-4' },
    { id: 'gcp-gce-002', name: 'analytics-worker-02', type: 'Compute', service: 'Compute Engine', provider: 'gcp', region: 'us-central1', status: 'running', cost: 142.00, specs: 'n2-standard-4' },
    { id: 'gcp-gcs-001', name: 'data-lake-bucket', type: 'Storage', service: 'Cloud Storage', provider: 'gcp', region: 'us-central1', status: 'active', cost: 78.00, specs: '5.4 TB' },
    { id: 'gcp-bq-001', name: 'analytics-warehouse', type: 'Database', service: 'BigQuery', provider: 'gcp', region: 'US', status: 'active', cost: 520.00, specs: '12 TB processed' },
    { id: 'gcp-gke-001', name: 'prod-gke-cluster', type: 'Kubernetes', service: 'GKE', provider: 'gcp', region: 'us-central1', status: 'running', cost: 480.00, specs: '5 nodes, e2-standard-4' },
    // VMware Resources
    { id: 'vmw-vm-001', name: 'legacy-erp-server', type: 'Compute', service: 'vSphere VM', provider: 'vmware', region: 'DC-East', status: 'running', cost: 0, specs: '8 vCPU, 32GB RAM' },
    { id: 'vmw-vm-002', name: 'file-server-01', type: 'Compute', service: 'vSphere VM', provider: 'vmware', region: 'DC-East', status: 'running', cost: 0, specs: '4 vCPU, 16GB RAM' },
    { id: 'vmw-ds-001', name: 'datastore-ssd-01', type: 'Storage', service: 'Datastore', provider: 'vmware', region: 'DC-East', status: 'healthy', cost: 0, specs: '2 TB SSD' },
    // OpenStack Resources
    { id: 'os-inst-001', name: 'internal-api-gateway', type: 'Compute', service: 'Nova Instance', provider: 'openstack', region: 'RegionOne', status: 'ACTIVE', cost: 0, specs: 'm1.large' },
    { id: 'os-vol-001', name: 'persistent-data-vol', type: 'Storage', service: 'Cinder Volume', provider: 'openstack', region: 'RegionOne', status: 'in-use', cost: 0, specs: '500 GB' },
  ]
};

const getProviderIcon = (provider, size = 16) => {
  const icons = {
    aws: <FaAws size={size} className="text-[#FF9900]" />,
    azure: <VscAzure size={size} className="text-[#0078D4]" />,
    gcp: <SiGooglecloud size={size} className="text-[#4285F4]" />,
    vmware: <SiVmware size={size} className="text-[#607078]" />,
    openstack: <SiOpenstack size={size} className="text-[#ED1944]" />,
  };
  return icons[provider] || <Cloud size={size} />;
};

const getProviderColor = (provider, isDarkMode) => {
  const colors = {
    aws: isDarkMode ? 'bg-orange-500/20 border-orange-500/30' : 'bg-orange-50 border-orange-200',
    azure: isDarkMode ? 'bg-blue-500/20 border-blue-500/30' : 'bg-blue-50 border-blue-200',
    gcp: isDarkMode ? 'bg-red-500/20 border-red-500/30' : 'bg-red-50 border-red-200',
    vmware: isDarkMode ? 'bg-gray-500/20 border-gray-500/30' : 'bg-gray-50 border-gray-200',
    openstack: isDarkMode ? 'bg-pink-500/20 border-pink-500/30' : 'bg-pink-50 border-pink-200',
  };
  return colors[provider] || (isDarkMode ? 'bg-gray-500/20' : 'bg-gray-50');
};

const getTypeIcon = (type) => {
  const icons = {
    Compute: Server,
    Storage: HardDrive,
    Database: Database,
    Network: Network,
    Serverless: Box,
    Kubernetes: Layers,
  };
  return icons[type] || Cloud;
};

const StatusBadge = ({ status, isDarkMode }) => {
  const statusLower = status?.toLowerCase();
  const isHealthy = ['running', 'active', 'available', 'online', 'healthy', 'in-use'].includes(statusLower);
  const isStopped = ['stopped', 'deallocated', 'terminated'].includes(statusLower);

  if (isHealthy) {
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
        isDarkMode ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-700'
      }`}>
        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
        {status}
      </span>
    );
  }
  if (isStopped) {
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
        isDarkMode ? 'bg-gray-500/20 text-gray-400' : 'bg-gray-100 text-gray-600'
      }`}>
        <span className="w-1.5 h-1.5 rounded-full bg-gray-500" />
        {status}
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
      isDarkMode ? 'bg-yellow-500/20 text-yellow-400' : 'bg-yellow-100 text-yellow-700'
    }`}>
      <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
      {status}
    </span>
  );
};

const StatCard = ({ title, value, subtitle, icon: Icon, color, trend, isDarkMode }) => {
  const colors = {
    cyan: isDarkMode ? 'bg-cyan-500/20 text-cyan-400' : 'bg-cyan-100 text-cyan-600',
    green: isDarkMode ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-600',
    purple: isDarkMode ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-600',
    orange: isDarkMode ? 'bg-orange-500/20 text-orange-400' : 'bg-orange-100 text-orange-600',
  };

  return (
    <div className={`rounded-xl p-5 ${
      isDarkMode
        ? 'bg-gradient-to-br from-[#1a2942] to-[#111d32] border border-[#1e3a5f]'
        : 'bg-white border border-gray-200 shadow-sm'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2 rounded-lg ${colors[color]}`}>
          <Icon size={20} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium ${
            trend > 0 ? 'text-green-500' : 'text-red-500'
          }`}>
            <TrendingUp size={12} />
            {trend > 0 ? '+' : ''}{trend}%
          </div>
        )}
      </div>
      <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{value}</p>
      <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{title}</p>
      {subtitle && <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>{subtitle}</p>}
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

const ResourceInventory = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const [activeProvider, setActiveProvider] = useState('all');
  const [activeType, setActiveType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredResources = useMemo(() => {
    let resources = mockInventoryData.resources;
    
    if (activeProvider !== 'all') {
      resources = resources.filter(r => r.provider === activeProvider);
    }
    if (activeType !== 'all') {
      resources = resources.filter(r => r.type === activeType);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      resources = resources.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.service.toLowerCase().includes(q) ||
        r.region.toLowerCase().includes(q)
      );
    }
    return resources;
  }, [activeProvider, activeType, searchQuery]);

  const providerCounts = useMemo(() => ({
    all: mockInventoryData.resources.length,
    aws: mockInventoryData.resources.filter(r => r.provider === 'aws').length,
    azure: mockInventoryData.resources.filter(r => r.provider === 'azure').length,
    gcp: mockInventoryData.resources.filter(r => r.provider === 'gcp').length,
    vmware: mockInventoryData.resources.filter(r => r.provider === 'vmware').length,
    openstack: mockInventoryData.resources.filter(r => r.provider === 'openstack').length,
  }), []);

  const typeCounts = useMemo(() => ({
    all: mockInventoryData.resources.length,
    Compute: mockInventoryData.resources.filter(r => r.type === 'Compute').length,
    Storage: mockInventoryData.resources.filter(r => r.type === 'Storage').length,
    Database: mockInventoryData.resources.filter(r => r.type === 'Database').length,
    Network: mockInventoryData.resources.filter(r => r.type === 'Network').length,
    Kubernetes: mockInventoryData.resources.filter(r => r.type === 'Kubernetes').length,
    Serverless: mockInventoryData.resources.filter(r => r.type === 'Serverless').length,
  }), []);

  return (
    <div className={`min-h-screen p-6 ${isDarkMode ? 'bg-[#0a1628]' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20' : 'bg-gradient-to-br from-purple-100 to-pink-100'}`}>
            <Layers className={isDarkMode ? 'text-purple-400' : 'text-purple-600'} size={32} />
          </div>
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Resource Inventory
            </h1>
            <p className={`mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Unified view of all cloud and on-premise resources
            </p>
          </div>
        </div>

        <button className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 ${
          isDarkMode
            ? 'bg-[#1a2942] text-gray-300 hover:bg-[#243654] border border-[#1e3a5f]'
            : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 shadow-sm'
        }`}>
          <RefreshCw size={18} />
          Sync Resources
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Resources" value={mockInventoryData.summary.totalResources} subtitle="Across all providers" icon={Layers} color="cyan" isDarkMode={isDarkMode} />
        <StatCard title="Active Resources" value={mockInventoryData.summary.activeResources} subtitle="Currently running" icon={Activity} color="green" trend={5} isDarkMode={isDarkMode} />
        <StatCard title="Monthly Cost" value={`$${mockInventoryData.summary.totalCost.toLocaleString()}`} subtitle="Estimated spend" icon={TrendingUp} color="purple" isDarkMode={isDarkMode} />
        <StatCard title="Health Score" value={`${mockInventoryData.summary.healthyPercent}%`} subtitle="Resources healthy" icon={Shield} color="orange" isDarkMode={isDarkMode} />
      </div>

      {/* Main Content */}
      <div className={`rounded-2xl p-6 ${isDarkMode ? 'bg-[#111d32] border border-[#1e3a5f]' : 'bg-white border border-gray-200 shadow-sm'}`}>
        {/* Filters Row */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          {/* Provider Filter */}
          <div className="flex items-center gap-2">
            <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Provider:</span>
            <div className="flex items-center gap-1">
              {['all', 'aws', 'azure', 'gcp', 'vmware', 'openstack'].map((provider) => (
                <button
                  key={provider}
                  onClick={() => setActiveProvider(provider)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                    activeProvider === provider
                      ? isDarkMode
                        ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
                        : 'bg-blue-100 text-blue-700 border border-blue-200'
                      : isDarkMode
                        ? 'text-gray-400 hover:bg-[#1a2942] border border-transparent'
                        : 'text-gray-600 hover:bg-gray-100 border border-transparent'
                  }`}
                >
                  {provider !== 'all' && getProviderIcon(provider, 12)}
                  {provider === 'all' ? 'All' : provider.toUpperCase()}
                  <span className={`px-1.5 py-0.5 rounded text-xs ${
                    activeProvider === provider
                      ? isDarkMode ? 'bg-cyan-500/30' : 'bg-blue-200'
                      : isDarkMode ? 'bg-[#0a1628]' : 'bg-gray-200'
                  }`}>
                    {providerCounts[provider]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1" />

          {/* Search */}
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            isDarkMode ? 'bg-[#0a1628] border border-[#1e3a5f]' : 'bg-gray-50 border border-gray-200'
          }`}>
            <Search size={16} className={isDarkMode ? 'text-gray-500' : 'text-gray-400'} />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`bg-transparent border-none outline-none text-sm w-48 ${
                isDarkMode ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
              }`}
            />
          </div>
        </div>

        {/* Type Tabs */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          <TabButton active={activeType === 'all'} onClick={() => setActiveType('all')} icon={Layers} count={typeCounts.all} isDarkMode={isDarkMode}>
            All Types
          </TabButton>
          <TabButton active={activeType === 'Compute'} onClick={() => setActiveType('Compute')} icon={Server} count={typeCounts.Compute} isDarkMode={isDarkMode}>
            Compute
          </TabButton>
          <TabButton active={activeType === 'Storage'} onClick={() => setActiveType('Storage')} icon={HardDrive} count={typeCounts.Storage} isDarkMode={isDarkMode}>
            Storage
          </TabButton>
          <TabButton active={activeType === 'Database'} onClick={() => setActiveType('Database')} icon={Database} count={typeCounts.Database} isDarkMode={isDarkMode}>
            Database
          </TabButton>
          <TabButton active={activeType === 'Kubernetes'} onClick={() => setActiveType('Kubernetes')} icon={Layers} count={typeCounts.Kubernetes} isDarkMode={isDarkMode}>
            Kubernetes
          </TabButton>
        </div>

        {/* Resources Table */}
        <div className={`rounded-xl overflow-hidden border ${
          isDarkMode ? 'border-[#1e3a5f]' : 'border-gray-200'
        }`}>
          {/* Table Header */}
          <div className={`grid grid-cols-12 gap-4 px-5 py-3 text-xs font-semibold uppercase tracking-wide ${
            isDarkMode ? 'bg-[#0a1628] text-gray-500' : 'bg-gray-50 text-gray-500'
          }`}>
            <div className="col-span-4">Resource</div>
            <div className="col-span-2">Provider</div>
            <div className="col-span-2">Region</div>
            <div className="col-span-1">Status</div>
            <div className="col-span-2">Specs</div>
            <div className="col-span-1 text-right">Cost</div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-gray-200 dark:divide-[#1e3a5f]">
            {filteredResources.length === 0 ? (
              <div className={`flex flex-col items-center justify-center py-16 ${
                isDarkMode ? 'text-gray-500' : 'text-gray-400'
              }`}>
                <Search size={40} className="mb-3 opacity-50" />
                <p className="text-lg font-medium">No resources found</p>
                <p className="text-sm">Try adjusting your filters</p>
              </div>
            ) : (
              filteredResources.map((resource) => {
                const TypeIcon = getTypeIcon(resource.type);
                return (
                  <div
                    key={resource.id}
                    className={`grid grid-cols-12 gap-4 px-5 py-4 items-center transition-colors ${
                      isDarkMode ? 'hover:bg-[#1a2942]/50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="col-span-4 flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        isDarkMode ? 'bg-[#1a2942]' : 'bg-gray-100'
                      }`}>
                        <TypeIcon size={18} className={isDarkMode ? 'text-gray-400' : 'text-gray-600'} />
                      </div>
                      <div>
                        <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {resource.name}
                        </p>
                        <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                          {resource.service}
                        </p>
                      </div>
                    </div>
                    <div className="col-span-2">
                      <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border ${
                        getProviderColor(resource.provider, isDarkMode)
                      }`}>
                        {getProviderIcon(resource.provider, 14)}
                        <span className={`text-xs font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          {resource.provider.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="col-span-2">
                      <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {resource.region}
                      </span>
                    </div>
                    <div className="col-span-1">
                      <StatusBadge status={resource.status} isDarkMode={isDarkMode} />
                    </div>
                    <div className="col-span-2">
                      <span className={`text-xs font-mono ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                        {resource.specs}
                      </span>
                    </div>
                    <div className="col-span-1 text-right">
                      <span className={`text-sm font-semibold ${
                        resource.cost > 0
                          ? isDarkMode ? 'text-white' : 'text-gray-900'
                          : isDarkMode ? 'text-gray-500' : 'text-gray-400'
                      }`}>
                        {resource.cost > 0 ? `$${resource.cost.toFixed(2)}` : '-'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Results count */}
        <div className={`mt-4 text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
          Showing {filteredResources.length} of {mockInventoryData.resources.length} resources
        </div>
      </div>
    </div>
  );
};

export default ResourceInventory;
