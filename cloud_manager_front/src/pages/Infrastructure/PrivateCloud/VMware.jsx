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
  Settings,
  MoreVertical,
  Monitor,
  Database,
  Activity,
  Layers,
  CheckCircle,
  AlertCircle,
  Clock,
  Trash2,
  Edit,
  Power,
  Terminal
} from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';

// Mock Data
const mockVirtualMachines = [
  {
    id: 'vm-001',
    name: 'web-server-prod-01',
    status: 'running',
    cpu: 4,
    memory_gb: 16,
    storage_gb: 100,
    guest_os: 'Ubuntu 22.04 LTS',
    ip_address: '192.168.1.101',
    host: 'esxi-host-01.local',
    uptime: '15 days, 4 hours',
    cpu_usage: 45,
    memory_usage: 62,
    snapshots: 2
  },
  {
    id: 'vm-002',
    name: 'db-server-prod-01',
    status: 'running',
    cpu: 8,
    memory_gb: 32,
    storage_gb: 500,
    guest_os: 'CentOS 8',
    ip_address: '192.168.1.102',
    host: 'esxi-host-02.local',
    uptime: '30 days, 12 hours',
    cpu_usage: 78,
    memory_usage: 85,
    snapshots: 3
  },
  {
    id: 'vm-003',
    name: 'app-server-staging',
    status: 'stopped',
    cpu: 2,
    memory_gb: 8,
    storage_gb: 50,
    guest_os: 'Windows Server 2022',
    ip_address: '192.168.1.103',
    host: 'esxi-host-01.local',
    uptime: '-',
    cpu_usage: 0,
    memory_usage: 0,
    snapshots: 1
  },
  {
    id: 'vm-004',
    name: 'kubernetes-node-01',
    status: 'running',
    cpu: 8,
    memory_gb: 32,
    storage_gb: 200,
    guest_os: 'Flatcar Container Linux',
    ip_address: '192.168.1.110',
    host: 'esxi-host-03.local',
    uptime: '45 days, 8 hours',
    cpu_usage: 55,
    memory_usage: 70,
    snapshots: 0
  },
  {
    id: 'vm-005',
    name: 'monitoring-server',
    status: 'running',
    cpu: 4,
    memory_gb: 16,
    storage_gb: 150,
    guest_os: 'Debian 12',
    ip_address: '192.168.1.120',
    host: 'esxi-host-02.local',
    uptime: '60 days, 2 hours',
    cpu_usage: 25,
    memory_usage: 40,
    snapshots: 1
  }
];

const mockDatastores = [
  {
    id: 'ds-001',
    name: 'datastore-ssd-01',
    type: 'VMFS 6',
    capacity_gb: 2000,
    free_space_gb: 850,
    provisioned_gb: 1800,
    vms_count: 12,
    status: 'healthy',
    storage_type: 'SSD'
  },
  {
    id: 'ds-002',
    name: 'datastore-hdd-01',
    type: 'VMFS 6',
    capacity_gb: 10000,
    free_space_gb: 4200,
    provisioned_gb: 7500,
    vms_count: 25,
    status: 'healthy',
    storage_type: 'HDD'
  },
  {
    id: 'ds-003',
    name: 'datastore-nfs-backup',
    type: 'NFS',
    capacity_gb: 5000,
    free_space_gb: 3800,
    provisioned_gb: 1200,
    vms_count: 0,
    status: 'healthy',
    storage_type: 'NFS'
  },
  {
    id: 'ds-004',
    name: 'datastore-vsan-01',
    type: 'vSAN',
    capacity_gb: 8000,
    free_space_gb: 2100,
    provisioned_gb: 6500,
    vms_count: 18,
    status: 'warning',
    storage_type: 'vSAN'
  }
];

const mockNetworks = [
  {
    id: 'net-001',
    name: 'VM Network - Production',
    type: 'Standard',
    vlan_id: 100,
    vms_connected: 15,
    status: 'active',
    switch: 'vSwitch0'
  },
  {
    id: 'net-002',
    name: 'VM Network - Development',
    type: 'Standard',
    vlan_id: 200,
    vms_connected: 8,
    status: 'active',
    switch: 'vSwitch0'
  },
  {
    id: 'net-003',
    name: 'DPortGroup-Management',
    type: 'Distributed',
    vlan_id: 10,
    vms_connected: 5,
    status: 'active',
    switch: 'dvSwitch-Datacenter'
  },
  {
    id: 'net-004',
    name: 'DPortGroup-Storage',
    type: 'Distributed',
    vlan_id: 50,
    vms_connected: 20,
    status: 'active',
    switch: 'dvSwitch-Datacenter'
  },
  {
    id: 'net-005',
    name: 'VM Network - DMZ',
    type: 'Standard',
    vlan_id: 300,
    vms_connected: 3,
    status: 'active',
    switch: 'vSwitch1'
  }
];

const mockHosts = [
  {
    id: 'host-001',
    name: 'esxi-host-01.local',
    status: 'connected',
    cpu_cores: 32,
    memory_gb: 256,
    vms_running: 8,
    cpu_usage: 52,
    memory_usage: 68,
    version: 'ESXi 8.0 Update 2'
  },
  {
    id: 'host-002',
    name: 'esxi-host-02.local',
    status: 'connected',
    cpu_cores: 32,
    memory_gb: 256,
    vms_running: 10,
    cpu_usage: 65,
    memory_usage: 75,
    version: 'ESXi 8.0 Update 2'
  },
  {
    id: 'host-003',
    name: 'esxi-host-03.local',
    status: 'connected',
    cpu_cores: 64,
    memory_gb: 512,
    vms_running: 15,
    cpu_usage: 45,
    memory_usage: 58,
    version: 'ESXi 8.0 Update 2'
  }
];

// Components
const StatusBadge = ({ status, isDarkMode }) => {
  const statusConfig = {
    running: { bg: isDarkMode ? 'bg-green-900/50' : 'bg-green-100', text: isDarkMode ? 'text-green-400' : 'text-green-700', dot: 'bg-green-500' },
    stopped: { bg: isDarkMode ? 'bg-gray-700' : 'bg-gray-100', text: isDarkMode ? 'text-gray-400' : 'text-gray-600', dot: 'bg-gray-500' },
    suspended: { bg: isDarkMode ? 'bg-yellow-900/50' : 'bg-yellow-100', text: isDarkMode ? 'text-yellow-400' : 'text-yellow-700', dot: 'bg-yellow-500' },
    healthy: { bg: isDarkMode ? 'bg-green-900/50' : 'bg-green-100', text: isDarkMode ? 'text-green-400' : 'text-green-700', dot: 'bg-green-500' },
    warning: { bg: isDarkMode ? 'bg-yellow-900/50' : 'bg-yellow-100', text: isDarkMode ? 'text-yellow-400' : 'text-yellow-700', dot: 'bg-yellow-500' },
    active: { bg: isDarkMode ? 'bg-blue-900/50' : 'bg-blue-100', text: isDarkMode ? 'text-blue-400' : 'text-blue-700', dot: 'bg-blue-500' },
    connected: { bg: isDarkMode ? 'bg-green-900/50' : 'bg-green-100', text: isDarkMode ? 'text-green-400' : 'text-green-700', dot: 'bg-green-500' },
  };
  const config = statusConfig[status] || statusConfig.stopped;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

const UsageBar = ({ value, isDarkMode, color = 'cyan' }) => {
  const colors = {
    cyan: isDarkMode ? 'bg-cyan-500' : 'bg-cyan-600',
    purple: isDarkMode ? 'bg-purple-500' : 'bg-purple-600',
    green: isDarkMode ? 'bg-green-500' : 'bg-green-600',
    yellow: isDarkMode ? 'bg-yellow-500' : 'bg-yellow-600',
    red: isDarkMode ? 'bg-red-500' : 'bg-red-600',
  };
  const barColor = value > 80 ? colors.red : value > 60 ? colors.yellow : colors[color];

  return (
    <div className={`w-full h-2 rounded-full ${isDarkMode ? 'bg-[#1a2942]' : 'bg-gray-200'}`}>
      <div className={`h-2 rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${value}%` }} />
    </div>
  );
};

const TabButton = ({ active, onClick, children, icon: Icon, isDarkMode }) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
      active
        ? isDarkMode
          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
          : 'bg-blue-100 text-blue-700 border border-blue-200'
        : isDarkMode
          ? 'text-gray-400 hover:bg-[#1a2942] hover:text-gray-300'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`}
  >
    {Icon && <Icon size={16} />}
    {children}
  </button>
);

const StatCard = ({ title, value, icon: Icon, trend, isDarkMode }) => (
  <div className={`rounded-xl p-4 ${
    isDarkMode 
      ? 'bg-gradient-to-br from-[#1a2942] to-[#111d32] border border-[#1e3a5f]' 
      : 'bg-white border border-gray-200 shadow-sm'
  }`}>
    <div className="flex items-center justify-between">
      <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-cyan-500/20' : 'bg-blue-100'}`}>
        <Icon className={isDarkMode ? 'text-cyan-400' : 'text-blue-600'} size={20} />
      </div>
      {trend && (
        <span className={`text-xs font-medium ${trend > 0 ? 'text-green-500' : 'text-red-500'}`}>
          {trend > 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
    <div className="mt-3">
      <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{value}</p>
      <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{title}</p>
    </div>
  </div>
);

const VMware = () => {
  const { isDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState('vms');
  const [selectedVM, setSelectedVM] = useState(null);

  const totalVMs = mockVirtualMachines.length;
  const runningVMs = mockVirtualMachines.filter(vm => vm.status === 'running').length;
  const totalStorage = mockDatastores.reduce((acc, ds) => acc + ds.capacity_gb, 0);
  const usedStorage = mockDatastores.reduce((acc, ds) => acc + (ds.capacity_gb - ds.free_space_gb), 0);

  return (
    <div className={`min-h-screen p-6 ${isDarkMode ? 'bg-[#0a1628]' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-gradient-to-br from-green-500/20 to-emerald-500/20' : 'bg-gradient-to-br from-green-100 to-emerald-100'}`}>
            <Layers className={isDarkMode ? 'text-green-400' : 'text-green-600'} size={32} />
          </div>
          <div>
            <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              VMware vSphere
            </h1>
            <p className={`mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Manage your VMware virtual infrastructure
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 ${
            isDarkMode 
              ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-400 hover:to-emerald-400 shadow-lg shadow-green-500/25' 
              : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-500 hover:to-emerald-500 shadow-lg shadow-green-500/25'
          }`}>
            <Plus size={18} />
            Create VM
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
        <StatCard title="Virtual Machines" value={totalVMs} icon={Server} isDarkMode={isDarkMode} />
        <StatCard title="Running VMs" value={runningVMs} icon={Activity} trend={5} isDarkMode={isDarkMode} />
        <StatCard title="ESXi Hosts" value={mockHosts.length} icon={Monitor} isDarkMode={isDarkMode} />
        <StatCard title="Storage Used" value={`${Math.round(usedStorage/1000)}TB / ${Math.round(totalStorage/1000)}TB`} icon={HardDrive} isDarkMode={isDarkMode} />
      </div>

      {/* Tabs */}
      <div className={`rounded-2xl p-6 ${isDarkMode ? 'bg-[#111d32] border border-[#1e3a5f]' : 'bg-white border border-gray-200 shadow-sm'}`}>
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          <TabButton active={activeTab === 'vms'} onClick={() => setActiveTab('vms')} icon={Server} isDarkMode={isDarkMode}>
            Virtual Machines ({mockVirtualMachines.length})
          </TabButton>
          <TabButton active={activeTab === 'hosts'} onClick={() => setActiveTab('hosts')} icon={Monitor} isDarkMode={isDarkMode}>
            ESXi Hosts ({mockHosts.length})
          </TabButton>
          <TabButton active={activeTab === 'datastores'} onClick={() => setActiveTab('datastores')} icon={HardDrive} isDarkMode={isDarkMode}>
            Datastores ({mockDatastores.length})
          </TabButton>
          <TabButton active={activeTab === 'networks'} onClick={() => setActiveTab('networks')} icon={Network} isDarkMode={isDarkMode}>
            Networks ({mockNetworks.length})
          </TabButton>
        </div>

        {/* Virtual Machines Tab */}
        {activeTab === 'vms' && (
          <div className="space-y-4">
            {mockVirtualMachines.map((vm) => (
              <div
                key={vm.id}
                className={`rounded-xl p-5 transition-all duration-200 ${
                  isDarkMode
                    ? 'bg-[#0a1628] border border-[#1e3a5f] hover:border-green-500/30'
                    : 'bg-gray-50 border border-gray-200 hover:border-green-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${
                      vm.status === 'running'
                        ? isDarkMode ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-600'
                        : isDarkMode ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-500'
                    }`}>
                      <Server size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {vm.name}
                        </h3>
                        <StatusBadge status={vm.status} isDarkMode={isDarkMode} />
                      </div>
                      <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {vm.guest_os} • {vm.host}
                      </p>
                      <div className="flex items-center gap-4 mt-3">
                        <div className={`flex items-center gap-1.5 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          <Cpu size={14} />
                          {vm.cpu} vCPU
                        </div>
                        <div className={`flex items-center gap-1.5 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          <MemoryStick size={14} />
                          {vm.memory_gb} GB RAM
                        </div>
                        <div className={`flex items-center gap-1.5 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          <HardDrive size={14} />
                          {vm.storage_gb} GB
                        </div>
                        <div className={`flex items-center gap-1.5 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          <Network size={14} />
                          {vm.ip_address}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3">
                    <div className="flex items-center gap-2">
                      {vm.status === 'running' ? (
                        <>
                          <button className={`p-2 rounded-lg transition-colors ${
                            isDarkMode ? 'hover:bg-yellow-500/20 text-yellow-400' : 'hover:bg-yellow-100 text-yellow-600'
                          }`} title="Suspend">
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

                    {vm.status === 'running' && (
                      <div className="w-48 space-y-2">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>CPU</span>
                            <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{vm.cpu_usage}%</span>
                          </div>
                          <UsageBar value={vm.cpu_usage} isDarkMode={isDarkMode} color="cyan" />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>Memory</span>
                            <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{vm.memory_usage}%</span>
                          </div>
                          <UsageBar value={vm.memory_usage} isDarkMode={isDarkMode} color="purple" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ESXi Hosts Tab */}
        {activeTab === 'hosts' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {mockHosts.map((host) => (
              <div
                key={host.id}
                className={`rounded-xl p-5 ${
                  isDarkMode
                    ? 'bg-[#0a1628] border border-[#1e3a5f]'
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-cyan-500/20' : 'bg-blue-100'}`}>
                      <Monitor className={isDarkMode ? 'text-cyan-400' : 'text-blue-600'} size={20} />
                    </div>
                    <div>
                      <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{host.name}</h3>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{host.version}</p>
                    </div>
                  </div>
                  <StatusBadge status={host.status} isDarkMode={isDarkMode} />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>CPU Cores</p>
                    <p className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{host.cpu_cores}</p>
                  </div>
                  <div>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>Memory</p>
                    <p className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{host.memory_gb} GB</p>
                  </div>
                  <div>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>VMs Running</p>
                    <p className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{host.vms_running}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>CPU Usage</span>
                      <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{host.cpu_usage}%</span>
                    </div>
                    <UsageBar value={host.cpu_usage} isDarkMode={isDarkMode} />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>Memory Usage</span>
                      <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{host.memory_usage}%</span>
                    </div>
                    <UsageBar value={host.memory_usage} isDarkMode={isDarkMode} color="purple" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Datastores Tab */}
        {activeTab === 'datastores' && (
          <div className="space-y-4">
            {mockDatastores.map((ds) => {
              const usedPercent = Math.round(((ds.capacity_gb - ds.free_space_gb) / ds.capacity_gb) * 100);
              return (
                <div
                  key={ds.id}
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
                            {ds.name}
                          </h3>
                          <StatusBadge status={ds.status} isDarkMode={isDarkMode} />
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            isDarkMode ? 'bg-[#1a2942] text-gray-400' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {ds.storage_type}
                          </span>
                        </div>
                        <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          {ds.type} • {ds.vms_count} VMs
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {Math.round(ds.free_space_gb)} GB
                      </p>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Free of {ds.capacity_gb} GB</p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-xs mb-2">
                      <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>Storage Usage</span>
                      <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{usedPercent}%</span>
                    </div>
                    <UsageBar value={usedPercent} isDarkMode={isDarkMode} color="purple" />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Networks Tab */}
        {activeTab === 'networks' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {mockNetworks.map((net) => (
              <div
                key={net.id}
                className={`rounded-xl p-5 ${
                  isDarkMode
                    ? 'bg-[#0a1628] border border-[#1e3a5f]'
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                      <Network className={isDarkMode ? 'text-blue-400' : 'text-blue-600'} size={20} />
                    </div>
                    <div>
                      <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{net.name}</h3>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{net.switch}</p>
                    </div>
                  </div>
                  <StatusBadge status={net.status} isDarkMode={isDarkMode} />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>Type</p>
                    <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{net.type}</p>
                  </div>
                  <div>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>VLAN ID</p>
                    <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{net.vlan_id}</p>
                  </div>
                  <div>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>VMs Connected</p>
                    <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{net.vms_connected}</p>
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

export default VMware;
