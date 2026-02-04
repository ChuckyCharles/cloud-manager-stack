import React, { useState } from 'react';
import {
  Server,
  HardDrive,
  Network,
  Cpu,
  MemoryStick,
  Play,
  Pause,
  Square,
  RefreshCw,
  Plus,
  MoreVertical,
  Database,
  Activity,
  Cloud,
  Globe,
  Shield,
  Layers,
  Key,
  Image,
  Terminal,
  Router,
  Lock,
  Unlock,
  ExternalLink,
  Box
} from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';

// Mock Data for OpenStack
const mockInstances = [
  {
    id: 'i-a1b2c3d4',
    name: 'api-gateway-prod',
    status: 'ACTIVE',
    image_name: 'Ubuntu 22.04 LTS',
    flavor_name: 'm1.large',
    vcpus: 4,
    memory_mb: 8192,
    disk_gb: 80,
    ip_addresses: ['10.0.1.15', '192.168.100.15'],
    availability_zone: 'nova-az1',
    created: '2025-12-15T10:30:00Z',
    key_name: 'prod-keypair',
    security_groups: ['default', 'web-servers']
  },
  {
    id: 'i-e5f6g7h8',
    name: 'database-primary',
    status: 'ACTIVE',
    image_name: 'CentOS 9 Stream',
    flavor_name: 'm1.xlarge',
    vcpus: 8,
    memory_mb: 16384,
    disk_gb: 160,
    ip_addresses: ['10.0.1.20'],
    availability_zone: 'nova-az1',
    created: '2025-11-20T08:15:00Z',
    key_name: 'db-keypair',
    security_groups: ['default', 'database-servers']
  },
  {
    id: 'i-i9j0k1l2',
    name: 'worker-node-01',
    status: 'ACTIVE',
    image_name: 'Fedora CoreOS 39',
    flavor_name: 'm1.medium',
    vcpus: 2,
    memory_mb: 4096,
    disk_gb: 40,
    ip_addresses: ['10.0.2.101'],
    availability_zone: 'nova-az2',
    created: '2026-01-05T14:45:00Z',
    key_name: 'k8s-keypair',
    security_groups: ['default', 'k8s-workers']
  },
  {
    id: 'i-m3n4o5p6',
    name: 'staging-webserver',
    status: 'SHUTOFF',
    image_name: 'Debian 12',
    flavor_name: 'm1.small',
    vcpus: 1,
    memory_mb: 2048,
    disk_gb: 20,
    ip_addresses: ['10.0.3.50'],
    availability_zone: 'nova-az1',
    created: '2026-01-20T09:00:00Z',
    key_name: 'staging-keypair',
    security_groups: ['default']
  },
  {
    id: 'i-q7r8s9t0',
    name: 'monitoring-stack',
    status: 'ACTIVE',
    image_name: 'Ubuntu 22.04 LTS',
    flavor_name: 'm1.large',
    vcpus: 4,
    memory_mb: 8192,
    disk_gb: 100,
    ip_addresses: ['10.0.1.100', '192.168.100.100'],
    availability_zone: 'nova-az2',
    created: '2025-10-10T16:20:00Z',
    key_name: 'monitoring-keypair',
    security_groups: ['default', 'monitoring']
  }
];

const mockVolumes = [
  {
    id: 'vol-001',
    name: 'database-data-vol',
    status: 'in-use',
    size_gb: 500,
    volume_type: 'SSD',
    attached_to: 'database-primary',
    device: '/dev/vdb',
    bootable: false,
    encrypted: true,
    availability_zone: 'nova-az1',
    created: '2025-11-20T08:10:00Z'
  },
  {
    id: 'vol-002',
    name: 'api-logs-vol',
    status: 'in-use',
    size_gb: 100,
    volume_type: 'Standard',
    attached_to: 'api-gateway-prod',
    device: '/dev/vdb',
    bootable: false,
    encrypted: false,
    availability_zone: 'nova-az1',
    created: '2025-12-15T10:25:00Z'
  },
  {
    id: 'vol-003',
    name: 'backup-volume',
    status: 'available',
    size_gb: 1000,
    volume_type: 'Standard',
    attached_to: null,
    device: null,
    bootable: false,
    encrypted: true,
    availability_zone: 'nova-az2',
    created: '2026-01-01T00:00:00Z'
  },
  {
    id: 'vol-004',
    name: 'monitoring-data',
    status: 'in-use',
    size_gb: 200,
    volume_type: 'SSD',
    attached_to: 'monitoring-stack',
    device: '/dev/vdb',
    bootable: false,
    encrypted: false,
    availability_zone: 'nova-az2',
    created: '2025-10-10T16:15:00Z'
  }
];

const mockNetworks = [
  {
    id: 'net-001',
    name: 'production-network',
    status: 'ACTIVE',
    shared: false,
    router_external: false,
    subnets: [
      { name: 'prod-subnet-1', cidr: '10.0.1.0/24', gateway: '10.0.1.1', dhcp: true }
    ],
    mtu: 1500,
    port_security: true
  },
  {
    id: 'net-002',
    name: 'kubernetes-network',
    status: 'ACTIVE',
    shared: false,
    router_external: false,
    subnets: [
      { name: 'k8s-subnet', cidr: '10.0.2.0/24', gateway: '10.0.2.1', dhcp: true }
    ],
    mtu: 1450,
    port_security: true
  },
  {
    id: 'net-003',
    name: 'staging-network',
    status: 'ACTIVE',
    shared: false,
    router_external: false,
    subnets: [
      { name: 'staging-subnet', cidr: '10.0.3.0/24', gateway: '10.0.3.1', dhcp: true }
    ],
    mtu: 1500,
    port_security: true
  },
  {
    id: 'net-004',
    name: 'external-network',
    status: 'ACTIVE',
    shared: true,
    router_external: true,
    subnets: [
      { name: 'external-subnet', cidr: '192.168.100.0/24', gateway: '192.168.100.1', dhcp: false }
    ],
    mtu: 1500,
    port_security: false
  }
];

const mockImages = [
  { id: 'img-001', name: 'Ubuntu 22.04 LTS', status: 'active', size_gb: 2.5, format: 'qcow2', visibility: 'public', min_disk: 10 },
  { id: 'img-002', name: 'CentOS 9 Stream', status: 'active', size_gb: 1.8, format: 'qcow2', visibility: 'public', min_disk: 10 },
  { id: 'img-003', name: 'Debian 12', status: 'active', size_gb: 2.0, format: 'qcow2', visibility: 'public', min_disk: 10 },
  { id: 'img-004', name: 'Fedora CoreOS 39', status: 'active', size_gb: 0.8, format: 'qcow2', visibility: 'public', min_disk: 10 },
  { id: 'img-005', name: 'Windows Server 2022', status: 'active', size_gb: 12.5, format: 'qcow2', visibility: 'private', min_disk: 40 },
  { id: 'img-006', name: 'Custom App Image', status: 'active', size_gb: 5.2, format: 'qcow2', visibility: 'private', min_disk: 20 }
];

const mockFlavors = [
  { id: 'f-001', name: 'm1.tiny', vcpus: 1, ram_mb: 512, disk_gb: 1, public: true },
  { id: 'f-002', name: 'm1.small', vcpus: 1, ram_mb: 2048, disk_gb: 20, public: true },
  { id: 'f-003', name: 'm1.medium', vcpus: 2, ram_mb: 4096, disk_gb: 40, public: true },
  { id: 'f-004', name: 'm1.large', vcpus: 4, ram_mb: 8192, disk_gb: 80, public: true },
  { id: 'f-005', name: 'm1.xlarge', vcpus: 8, ram_mb: 16384, disk_gb: 160, public: true }
];

const mockSecurityGroups = [
  { id: 'sg-001', name: 'default', description: 'Default security group', rules_count: 4 },
  { id: 'sg-002', name: 'web-servers', description: 'Allow HTTP/HTTPS traffic', rules_count: 6 },
  { id: 'sg-003', name: 'database-servers', description: 'Allow database ports', rules_count: 3 },
  { id: 'sg-004', name: 'k8s-workers', description: 'Kubernetes worker nodes', rules_count: 8 },
  { id: 'sg-005', name: 'monitoring', description: 'Monitoring stack access', rules_count: 5 }
];

// Components
const StatusBadge = ({ status, isDarkMode }) => {
  const statusLower = status.toLowerCase();
  const statusConfig = {
    active: { bg: isDarkMode ? 'bg-green-900/50' : 'bg-green-100', text: isDarkMode ? 'text-green-400' : 'text-green-700', dot: 'bg-green-500' },
    shutoff: { bg: isDarkMode ? 'bg-gray-700' : 'bg-gray-100', text: isDarkMode ? 'text-gray-400' : 'text-gray-600', dot: 'bg-gray-500' },
    'in-use': { bg: isDarkMode ? 'bg-blue-900/50' : 'bg-blue-100', text: isDarkMode ? 'text-blue-400' : 'text-blue-700', dot: 'bg-blue-500' },
    available: { bg: isDarkMode ? 'bg-emerald-900/50' : 'bg-emerald-100', text: isDarkMode ? 'text-emerald-400' : 'text-emerald-700', dot: 'bg-emerald-500' },
    error: { bg: isDarkMode ? 'bg-red-900/50' : 'bg-red-100', text: isDarkMode ? 'text-red-400' : 'text-red-700', dot: 'bg-red-500' },
    building: { bg: isDarkMode ? 'bg-yellow-900/50' : 'bg-yellow-100', text: isDarkMode ? 'text-yellow-400' : 'text-yellow-700', dot: 'bg-yellow-500' },
  };
  const config = statusConfig[statusLower] || statusConfig.available;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {status}
    </span>
  );
};

const TabButton = ({ active, onClick, children, icon: Icon, isDarkMode, count }) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
      active
        ? isDarkMode
          ? 'bg-orange-500/20 text-orange-400 border border-orange-500/50'
          : 'bg-orange-100 text-orange-700 border border-orange-200'
        : isDarkMode
          ? 'text-gray-400 hover:bg-[#1a2942] hover:text-gray-300'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`}
  >
    {Icon && <Icon size={16} />}
    {children}
    {count !== undefined && (
      <span className={`ml-1 px-1.5 py-0.5 rounded text-xs ${
        active
          ? isDarkMode ? 'bg-orange-500/30' : 'bg-orange-200'
          : isDarkMode ? 'bg-[#1a2942]' : 'bg-gray-200'
      }`}>
        {count}
      </span>
    )}
  </button>
);

const StatCard = ({ title, value, subtitle, icon: Icon, color, isDarkMode }) => {
  const colors = {
    orange: isDarkMode ? 'bg-orange-500/20 text-orange-400' : 'bg-orange-100 text-orange-600',
    blue: isDarkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600',
    green: isDarkMode ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-600',
    purple: isDarkMode ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-600',
  };

  return (
    <div className={`rounded-xl p-4 ${
      isDarkMode
        ? 'bg-gradient-to-br from-[#1a2942] to-[#111d32] border border-[#1e3a5f]'
        : 'bg-white border border-gray-200 shadow-sm'
    }`}>
      <div className="flex items-center justify-between">
        <div className={`p-2 rounded-lg ${colors[color]}`}>
          <Icon size={20} />
        </div>
      </div>
      <div className="mt-3">
        <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{value}</p>
        <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{title}</p>
        {subtitle && <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>{subtitle}</p>}
      </div>
    </div>
  );
};

const OpenStack = () => {
  const { isDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState('instances');

  const activeInstances = mockInstances.filter(i => i.status === 'ACTIVE').length;
  const totalVCPUs = mockInstances.reduce((acc, i) => acc + i.vcpus, 0);
  const totalStorage = mockVolumes.reduce((acc, v) => acc + v.size_gb, 0);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className={`min-h-screen p-6 ${isDarkMode ? 'bg-[#0a1628]' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-gradient-to-br from-orange-500/20 to-red-500/20' : 'bg-gradient-to-br from-orange-100 to-red-100'}`}>
            <Cloud className={isDarkMode ? 'text-orange-400' : 'text-orange-600'} size={32} />
          </div>
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              OpenStack
            </h1>
            <p className={`mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Manage your OpenStack cloud infrastructure
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 ${
            isDarkMode
              ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-400 hover:to-red-400 shadow-lg shadow-orange-500/25'
              : 'bg-gradient-to-r from-orange-600 to-red-600 text-white hover:from-orange-500 hover:to-red-500 shadow-lg shadow-orange-500/25'
          }`}>
            <Plus size={18} />
            Launch Instance
          </button>
          <button className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 ${
            isDarkMode
              ? 'bg-[#1a2942] text-gray-300 hover:bg-[#243654] border border-[#1e3a5f]'
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 shadow-sm'
          }`}>
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Instances" value={mockInstances.length} subtitle={`${activeInstances} active`} icon={Server} color="orange" isDarkMode={isDarkMode} />
        <StatCard title="Total vCPUs" value={totalVCPUs} subtitle="Allocated" icon={Cpu} color="blue" isDarkMode={isDarkMode} />
        <StatCard title="Volumes" value={mockVolumes.length} subtitle={`${totalStorage} GB total`} icon={HardDrive} color="purple" isDarkMode={isDarkMode} />
        <StatCard title="Networks" value={mockNetworks.length} subtitle={`${mockNetworks.filter(n => n.router_external).length} external`} icon={Network} color="green" isDarkMode={isDarkMode} />
      </div>

      {/* Tabs */}
      <div className={`rounded-2xl p-6 ${isDarkMode ? 'bg-[#111d32] border border-[#1e3a5f]' : 'bg-white border border-gray-200 shadow-sm'}`}>
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          <TabButton active={activeTab === 'instances'} onClick={() => setActiveTab('instances')} icon={Server} isDarkMode={isDarkMode} count={mockInstances.length}>
            Compute (Nova)
          </TabButton>
          <TabButton active={activeTab === 'volumes'} onClick={() => setActiveTab('volumes')} icon={HardDrive} isDarkMode={isDarkMode} count={mockVolumes.length}>
            Block Storage (Cinder)
          </TabButton>
          <TabButton active={activeTab === 'networks'} onClick={() => setActiveTab('networks')} icon={Network} isDarkMode={isDarkMode} count={mockNetworks.length}>
            Networking (Neutron)
          </TabButton>
          <TabButton active={activeTab === 'images'} onClick={() => setActiveTab('images')} icon={Image} isDarkMode={isDarkMode} count={mockImages.length}>
            Images (Glance)
          </TabButton>
          <TabButton active={activeTab === 'security'} onClick={() => setActiveTab('security')} icon={Shield} isDarkMode={isDarkMode} count={mockSecurityGroups.length}>
            Security Groups
          </TabButton>
        </div>

        {/* Instances Tab */}
        {activeTab === 'instances' && (
          <div className="space-y-4">
            {mockInstances.map((instance) => (
              <div
                key={instance.id}
                className={`rounded-xl p-5 transition-all duration-200 ${
                  isDarkMode
                    ? 'bg-[#0a1628] border border-[#1e3a5f] hover:border-orange-500/30'
                    : 'bg-gray-50 border border-gray-200 hover:border-orange-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${
                      instance.status === 'ACTIVE'
                        ? isDarkMode ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-600'
                        : isDarkMode ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-500'
                    }`}>
                      <Server size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {instance.name}
                        </h3>
                        <StatusBadge status={instance.status} isDarkMode={isDarkMode} />
                      </div>
                      <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {instance.image_name} • {instance.flavor_name} • {instance.availability_zone}
                      </p>
                      <div className="flex items-center gap-4 mt-3">
                        <div className={`flex items-center gap-1.5 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          <Cpu size={14} />
                          {instance.vcpus} vCPU
                        </div>
                        <div className={`flex items-center gap-1.5 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          <MemoryStick size={14} />
                          {Math.round(instance.memory_mb / 1024)} GB
                        </div>
                        <div className={`flex items-center gap-1.5 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          <HardDrive size={14} />
                          {instance.disk_gb} GB
                        </div>
                        <div className={`flex items-center gap-1.5 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          <Network size={14} />
                          {instance.ip_addresses[0]}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        {instance.security_groups.map((sg) => (
                          <span key={sg} className={`px-2 py-0.5 rounded text-xs ${isDarkMode ? 'bg-[#1a2942] text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
                            {sg}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {instance.status === 'ACTIVE' ? (
                      <>
                        <button className={`p-2 rounded-lg transition-colors ${
                          isDarkMode ? 'hover:bg-yellow-500/20 text-yellow-400' : 'hover:bg-yellow-100 text-yellow-600'
                        }`} title="Pause">
                          <Pause size={16} />
                        </button>
                        <button className={`p-2 rounded-lg transition-colors ${
                          isDarkMode ? 'hover:bg-red-500/20 text-red-400' : 'hover:bg-red-100 text-red-600'
                        }`} title="Stop">
                          <Square size={16} />
                        </button>
                      </>
                    ) : (
                      <button className={`p-2 rounded-lg transition-colors ${
                        isDarkMode ? 'hover:bg-green-500/20 text-green-400' : 'hover:bg-green-100 text-green-600'
                      }`} title="Start">
                        <Play size={16} />
                      </button>
                    )}
                    <button className={`p-2 rounded-lg transition-colors ${
                      isDarkMode ? 'hover:bg-blue-500/20 text-blue-400' : 'hover:bg-blue-100 text-blue-600'
                    }`} title="Console">
                      <Terminal size={16} />
                    </button>
                    <button className={`p-2 rounded-lg transition-colors ${
                      isDarkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-200 text-gray-600'
                    }`} title="More">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Volumes Tab */}
        {activeTab === 'volumes' && (
          <div className="space-y-4">
            {mockVolumes.map((volume) => (
              <div
                key={volume.id}
                className={`rounded-xl p-5 ${
                  isDarkMode
                    ? 'bg-[#0a1628] border border-[#1e3a5f]'
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-600'}`}>
                      <Database size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {volume.name}
                        </h3>
                        <StatusBadge status={volume.status} isDarkMode={isDarkMode} />
                        {volume.encrypted && (
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs ${
                            isDarkMode ? 'bg-green-900/50 text-green-400' : 'bg-green-100 text-green-700'
                          }`}>
                            <Lock size={10} />
                            Encrypted
                          </span>
                        )}
                      </div>
                      <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {volume.volume_type} • {volume.availability_zone}
                      </p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Size: <span className="font-semibold">{volume.size_gb} GB</span>
                        </span>
                        {volume.attached_to && (
                          <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            Attached to: <span className="font-semibold">{volume.attached_to}</span> ({volume.device})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {volume.size_gb} GB
                    </p>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                      Created {formatDate(volume.created)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Networks Tab */}
        {activeTab === 'networks' && (
          <div className="space-y-4">
            {mockNetworks.map((network) => (
              <div
                key={network.id}
                className={`rounded-xl p-5 ${
                  isDarkMode
                    ? 'bg-[#0a1628] border border-[#1e3a5f]'
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${
                      network.router_external
                        ? isDarkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'
                        : isDarkMode ? 'bg-cyan-500/20 text-cyan-400' : 'bg-cyan-100 text-cyan-600'
                    }`}>
                      {network.router_external ? <Globe size={24} /> : <Network size={24} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {network.name}
                        </h3>
                        <StatusBadge status={network.status} isDarkMode={isDarkMode} />
                        {network.router_external && (
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs ${
                            isDarkMode ? 'bg-blue-900/50 text-blue-400' : 'bg-blue-100 text-blue-700'
                          }`}>
                            <ExternalLink size={10} />
                            External
                          </span>
                        )}
                        {network.shared && (
                          <span className={`px-2 py-0.5 rounded text-xs ${
                            isDarkMode ? 'bg-[#1a2942] text-gray-400' : 'bg-gray-100 text-gray-600'
                          }`}>
                            Shared
                          </span>
                        )}
                      </div>
                      <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        MTU: {network.mtu} • Port Security: {network.port_security ? 'Enabled' : 'Disabled'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Subnets */}
                <div className={`rounded-lg p-4 ${isDarkMode ? 'bg-[#111d32]' : 'bg-white'}`}>
                  <h4 className={`text-sm font-semibold mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Subnets</h4>
                  <div className="space-y-2">
                    {network.subnets.map((subnet, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{subnet.name}</span>
                          <span className={`font-mono text-sm ${isDarkMode ? 'text-cyan-400' : 'text-blue-600'}`}>{subnet.cidr}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            Gateway: {subnet.gateway}
                          </span>
                          <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            DHCP: {subnet.dhcp ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Images Tab */}
        {activeTab === 'images' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {mockImages.map((image) => (
              <div
                key={image.id}
                className={`rounded-xl p-5 ${
                  isDarkMode
                    ? 'bg-[#0a1628] border border-[#1e3a5f]'
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-orange-500/20' : 'bg-orange-100'}`}>
                    <Box className={isDarkMode ? 'text-orange-400' : 'text-orange-600'} size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{image.name}</h3>
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        image.visibility === 'public'
                          ? isDarkMode ? 'bg-green-900/50 text-green-400' : 'bg-green-100 text-green-700'
                          : isDarkMode ? 'bg-[#1a2942] text-gray-400' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {image.visibility}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2">
                      <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Size: {image.size_gb} GB</span>
                      <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Format: {image.format}</span>
                      <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Min Disk: {image.min_disk} GB</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Security Groups Tab */}
        {activeTab === 'security' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {mockSecurityGroups.map((sg) => (
              <div
                key={sg.id}
                className={`rounded-xl p-5 ${
                  isDarkMode
                    ? 'bg-[#0a1628] border border-[#1e3a5f]'
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-red-500/20' : 'bg-red-100'}`}>
                    <Shield className={isDarkMode ? 'text-red-400' : 'text-red-600'} size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{sg.name}</h3>
                      <span className={`px-2 py-0.5 rounded text-xs ${isDarkMode ? 'bg-[#1a2942] text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
                        {sg.rules_count} rules
                      </span>
                    </div>
                    <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{sg.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OpenStack;
