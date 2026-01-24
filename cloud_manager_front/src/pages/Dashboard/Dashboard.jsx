import React, { useState, useEffect } from 'react';
import { 
    FaArrowUp, FaExclamationTriangle, FaCheckCircle, FaInfoCircle,
    FaAws, FaEllipsisH, FaCloud
} from 'react-icons/fa';
import { SiGooglecloud } from 'react-icons/si';
import { VscAzure } from 'react-icons/vsc';
import { MdRefresh } from 'react-icons/md';
import { useTheme } from '../../context/ThemeContext';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area
} from 'recharts';

// ============ WIDGET COMPONENTS ============

// Card wrapper component with consistent styling
const DashboardCard = ({ title, children, className = "", headerAction, isDarkMode }) => (
    <div className={`rounded-xl p-5 transition-all duration-300 ${
        isDarkMode 
            ? 'bg-[#111d32] border border-[#1e3a5f]' 
            : 'bg-white border border-gray-200 shadow-lg'
    } ${className}`}>
        {title && (
            <div className="flex items-center justify-between mb-4">
                <h3 className={`text-sm font-semibold uppercase tracking-wide ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-600'
                }`}>{title}</h3>
                {headerAction || (
                    <button className={`p-1 rounded hover:bg-opacity-20 ${
                        isDarkMode ? 'text-gray-500 hover:bg-gray-700' : 'text-gray-400 hover:bg-gray-100'
                    }`}>
                        <FaEllipsisH />
                    </button>
                )}
            </div>
        )}
        {children}
    </div>
);

// Total Cloud Spend Widget
const TotalCloudSpend = ({ isDarkMode }) => {
    const spendData = [
        { day: 1, value: 35000 },
        { day: 5, value: 42000 },
        { day: 10, value: 38000 },
        { day: 15, value: 55000 },
        { day: 20, value: 48000 },
        { day: 25, value: 62000 },
        { day: 30, value: 58000 },
    ];

    return (
        <DashboardCard title="Total Cloud Spend (Last 30 Days)" isDarkMode={isDarkMode}>
            <div className="flex items-end justify-between">
                <div>
                    <p className={`text-4xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        $1,245,890.50
                    </p>
                    <div className="flex items-center mt-2 text-green-500">
                        <FaArrowUp className="mr-1" />
                        <span className="text-sm font-medium">+5.2%</span>
                    </div>
                </div>
            </div>
            <div className="mt-4 h-20">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={spendData}>
                        <defs>
                            <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <Area 
                            type="monotone" 
                            dataKey="value" 
                            stroke="#22d3ee" 
                            fill="url(#spendGradient)"
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </DashboardCard>
    );
};

// Usage Trends Widget
const UsageTrends = ({ isDarkMode }) => {
    const usageData = [
        { name: 'Jan', compute: 120, storage: 80, network: 60 },
        { name: 'Feb', compute: 150, storage: 90, network: 70 },
        { name: 'Mar', compute: 130, storage: 100, network: 80 },
        { name: 'Apr', compute: 180, storage: 110, network: 90 },
        { name: 'May', compute: 160, storage: 120, network: 85 },
        { name: 'Jun', compute: 200, storage: 130, network: 95 },
    ];

    const topServices = [
        { name: '1', value: 180 },
        { name: '2', value: 120 },
        { name: '3', value: 80 },
    ];

    return (
        <DashboardCard title="Usage Trends" isDarkMode={isDarkMode}>
            <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-cyan-400"></div>
                    <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Compute</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-purple-400"></div>
                    <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Storage</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                    <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Network</span>
                </div>
            </div>
            <div className="flex gap-4">
                <div className="flex-1 h-40">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={usageData}>
                            <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#1e3a5f' : '#e5e7eb'} />
                            <XAxis dataKey="name" stroke={isDarkMode ? '#64748b' : '#9ca3af'} fontSize={10} />
                            <YAxis stroke={isDarkMode ? '#64748b' : '#9ca3af'} fontSize={10} />
                            <Tooltip 
                                contentStyle={{ 
                                    backgroundColor: isDarkMode ? '#111d32' : '#fff',
                                    border: `1px solid ${isDarkMode ? '#1e3a5f' : '#e5e7eb'}`,
                                    borderRadius: '8px'
                                }}
                            />
                            <Line type="monotone" dataKey="compute" stroke="#22d3ee" strokeWidth={2} dot={false} />
                            <Line type="monotone" dataKey="storage" stroke="#a855f7" strokeWidth={2} dot={false} />
                            <Line type="monotone" dataKey="network" stroke="#22c55e" strokeWidth={2} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <div className="w-32">
                    <p className={`text-xs mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Top 3 Services by</p>
                    <ResponsiveContainer width="100%" height={100}>
                        <BarChart data={topServices} layout="vertical">
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" width={20} stroke={isDarkMode ? '#64748b' : '#9ca3af'} fontSize={10} />
                            <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </DashboardCard>
    );
};

// Alerts Overview Widget
const AlertsOverview = ({ isDarkMode }) => {
    const alertData = [
        { name: 'Critical', value: 40, color: '#ef4444' },
        { name: 'Warning', value: 35, color: '#f59e0b' },
        { name: 'Info', value: 25, color: '#3b82f6' },
    ];

    const alerts = [
        { icon: FaAws, title: 'AWS EC2 Instance', description: 'High CPU', color: 'text-orange-500' },
        { icon: SiGooglecloud, title: 'GCP Storage Bucket', description: 'Public Access', color: 'text-blue-500' },
        { icon: VscAzure, title: 'Azure VM', description: 'Stopped', color: 'text-blue-400' },
    ];

    return (
        <DashboardCard title="Alerts Overview" isDarkMode={isDarkMode}>
            <div className="flex items-center gap-4">
                <div className="relative w-32 h-32">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={alertData}
                                cx="50%"
                                cy="50%"
                                innerRadius={35}
                                outerRadius={50}
                                paddingAngle={2}
                                dataKey="value"
                            >
                                {alertData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>156</span>
                    </div>
                </div>
                <div className="flex-1 space-y-2">
                    {alerts.map((alert, index) => (
                        <div key={index} className={`flex items-center gap-2 p-2 rounded-lg ${
                            isDarkMode ? 'bg-[#1a2942]' : 'bg-gray-50'
                        }`}>
                            <alert.icon className={`${alert.color}`} />
                            <div>
                                <p className={`text-xs font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{alert.title}</p>
                                <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{alert.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>CRITICAL</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                    <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>WARNING</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>INFO</span>
                </div>
            </div>
        </DashboardCard>
    );
};

// Spend by Cloud Provider Widget
const SpendByCloudProvider = ({ isDarkMode }) => {
    const providerData = [
        { name: 'AWS', value: 45, color: '#ff9900' },
        { name: 'Azure', value: 30, color: '#0078d4' },
        { name: 'GCP', value: 20, color: '#4285f4' },
        { name: 'Private Cloud', value: 5, color: '#9333ea' },
    ];

    return (
        <DashboardCard title="Spend by Cloud Provider" isDarkMode={isDarkMode} className="h-full">
            <div className="flex items-center gap-4">
                <div className="relative w-40 h-40">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={providerData}
                                cx="50%"
                                cy="50%"
                                innerRadius={45}
                                outerRadius={65}
                                paddingAngle={2}
                                dataKey="value"
                            >
                                {providerData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>GCP</span>
                        <span className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>5%</span>
                    </div>
                </div>
                <div className="flex-1 space-y-2">
                    {providerData.map((provider, index) => (
                        <div key={index} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: provider.color }}></div>
                                <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{provider.name} ({provider.value}%)</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </DashboardCard>
    );
};

// Budget Tracking Widget
const BudgetTracking = ({ isDarkMode }) => {
    const budgetData = [
        { month: 'Jan', actual: 280000, forecast: 300000 },
        { month: 'Feb', actual: 320000, forecast: 310000 },
        { month: 'Mar', actual: 290000, forecast: 320000 },
        { month: 'Apr', actual: 350000, forecast: 340000 },
        { month: 'May', actual: 380000, forecast: 360000 },
        { month: 'Jun', actual: 420000, forecast: 400000 },
    ];

    return (
        <DashboardCard title="Budget Tracking" isDarkMode={isDarkMode} className="h-full">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>CURRENT MONTH</p>
                    <div className="flex items-center gap-2 mt-1">
                        <div className={`h-2 w-32 rounded-full ${isDarkMode ? 'bg-[#1a2942]' : 'bg-gray-200'}`}>
                            <div className="h-2 w-24 rounded-full bg-green-500"></div>
                        </div>
                        <span className="text-xs text-red-500 font-medium">● OVERSPEND</span>
                    </div>
                </div>
                <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>$1,245,890/mo</p>
            </div>
            <p className={`text-xs mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Budget $ 309.50</p>
            <p className={`text-xs mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>FORECAST</p>
            <div className="h-24">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={budgetData}>
                        <defs>
                            <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="month" stroke={isDarkMode ? '#64748b' : '#9ca3af'} fontSize={10} />
                        <YAxis hide />
                        <Area 
                            type="monotone" 
                            dataKey="forecast" 
                            stroke="#3b82f6" 
                            fill="url(#forecastGradient)"
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </DashboardCard>
    );
};

// Optimization Recommendations Widget
const OptimizationRecommendations = ({ isDarkMode }) => {
    const recommendations = [
        { title: 'Resize 50 Underutilized EC2 Instances', savings: '$5,000/mo' },
        { title: 'Delete Unattached EBS Volumes', savings: '$1,200/mo' },
        { title: 'Purchase Reserved Instances', savings: '$10,000/mo' },
    ];

    return (
        <DashboardCard title="Optimization Recommendations" isDarkMode={isDarkMode}>
            <div className="space-y-3">
                {recommendations.map((rec, index) => (
                    <div key={index} className={`flex items-center justify-between p-3 rounded-lg ${
                        isDarkMode ? 'bg-[#1a2942]' : 'bg-gray-50'
                    }`}>
                        <div>
                            <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{rec.title}</p>
                            <p className="text-xs text-green-500">Save {rec.savings}</p>
                        </div>
                        <div className="flex gap-2">
                            <button className={`px-3 py-1 text-xs rounded ${
                                isDarkMode ? 'bg-[#0a1628] text-gray-400 hover:bg-[#111d32]' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                            }`}>VIEW</button>
                            <button className={`px-3 py-1 text-xs rounded ${
                                isDarkMode ? 'bg-cyan-600 text-white hover:bg-cyan-700' : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}>APPLY</button>
                        </div>
                    </div>
                ))}
            </div>
        </DashboardCard>
    );
};

// Resource Inventory Table
const ResourceInventory = ({ isDarkMode, activeTab }) => {
    const resources = [
        { type: 'EC2 Instances', count: 500, status: 'Running', region: 'us-east-1', health: 'healthy' },
        { type: 'S3 Buckets', count: 150, status: 'Active', region: 'us-west-2', health: 'warning' },
        { type: 'RDS Databases', count: 75, status: 'Healthy', region: 'eu-central-1', health: 'error' },
        { type: 'EC2 Instances', count: 500, status: 'Running', region: 'us-east-1', health: 'healthy' },
        { type: 'S3 Buckets', count: 150, status: 'Running', region: 'us-east-1', health: 'warning' },
        { type: 'S3 Buckets', count: 150, status: 'Active', region: 'us-west-2', health: 'healthy' },
        { type: 'RDS Databases', count: 75, status: 'Healthy', region: 'eu-central-1', health: 'healthy' },
        { type: 'RDS Databases', count: 75, status: 'Healthy', region: 'eu-central-1', health: 'healthy' },
    ];

    const getStatusColor = (status) => {
        switch (status.toLowerCase()) {
            case 'running': return 'text-green-500 bg-green-500/10';
            case 'active': return 'text-blue-500 bg-blue-500/10';
            case 'healthy': return 'text-green-500 bg-green-500/10';
            default: return 'text-gray-500 bg-gray-500/10';
        }
    };

    const getHealthIcon = (health) => {
        switch (health) {
            case 'healthy': return <FaCheckCircle className="text-green-500" />;
            case 'warning': return <FaExclamationTriangle className="text-yellow-500" />;
            case 'error': return <FaInfoCircle className="text-red-500" />;
            default: return <FaInfoCircle className="text-gray-500" />;
        }
    };

    return (
        <div className={`rounded-lg overflow-hidden ${isDarkMode ? 'bg-[#0a1628]' : 'bg-gray-50'}`}>
            <div className="flex items-center justify-between p-3 border-b border-opacity-20 border-gray-500">
                <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>RESOURCE INVENTORY</span>
                    <select className={`text-xs px-2 py-1 rounded ${
                        isDarkMode ? 'bg-[#111d32] text-gray-400 border-[#1e3a5f]' : 'bg-white text-gray-600 border-gray-200'
                    } border`}>
                        <option>HEALTH ▼</option>
                    </select>
                </div>
                <button className={`p-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    <FaEllipsisH />
                </button>
            </div>
            <table className="w-full">
                <thead>
                    <tr className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                        <th className="text-left p-3 font-medium">RESOURCE TYPE</th>
                        <th className="text-left p-3 font-medium">COUNT</th>
                        <th className="text-left p-3 font-medium">STATUS</th>
                        <th className="text-left p-3 font-medium">REGION</th>
                        <th className="text-left p-3 font-medium"></th>
                    </tr>
                </thead>
                <tbody>
                    {resources.map((resource, index) => (
                        <tr key={index} className={`border-t ${isDarkMode ? 'border-[#1e3a5f]' : 'border-gray-200'}`}>
                            <td className={`p-3 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{resource.type}</td>
                            <td className={`p-3 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{resource.count}</td>
                            <td className="p-3">
                                <span className={`px-2 py-1 rounded text-xs ${getStatusColor(resource.status)}`}>
                                    {resource.status}
                                </span>
                            </td>
                            <td className={`p-3 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{resource.region}</td>
                            <td className="p-3">{getHealthIcon(resource.health)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// Health Status Widget with World Map
const HealthStatus = ({ isDarkMode }) => {
    const healthData = [
        { name: 'AWS', value: 100 },
        { name: 'Storage', value: 80 },
        { name: 'INFO', value: 60 },
        { name: 'Private Cloud', value: 40 },
    ];

    return (
        <div className={`rounded-lg p-4 ${isDarkMode ? 'bg-[#0a1628]' : 'bg-gray-50'}`}>
            <div className="flex items-center justify-between mb-4">
                <span className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>HEALTH STATUS</span>
                <button className={`p-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    <FaEllipsisH />
                </button>
            </div>
            {/* Simplified World Map Representation */}
            <div className={`relative h-32 rounded-lg mb-4 overflow-hidden ${isDarkMode ? 'bg-[#111d32]' : 'bg-blue-50'}`}>
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="grid grid-cols-6 gap-1 opacity-30">
                        {[...Array(24)].map((_, i) => (
                            <div key={i} className={`w-4 h-2 rounded-sm ${
                                Math.random() > 0.5 ? (isDarkMode ? 'bg-cyan-500' : 'bg-blue-400') : 'bg-transparent'
                            }`}></div>
                        ))}
                    </div>
                </div>
                {/* Region indicators */}
                <div className="absolute top-4 left-8 w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
                <div className="absolute top-8 left-20 w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                <div className="absolute bottom-8 right-12 w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></div>
                <div className="absolute top-12 right-8 w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
            </div>
            {/* Health Bar Chart */}
            <div className="h-24">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={healthData}>
                        <XAxis dataKey="name" stroke={isDarkMode ? '#64748b' : '#9ca3af'} fontSize={8} />
                        <YAxis hide />
                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                            {healthData.map((entry, index) => (
                                <Cell 
                                    key={`cell-${index}`} 
                                    fill={index === 0 ? '#22d3ee' : index === 1 ? '#a855f7' : index === 2 ? '#3b82f6' : '#9333ea'} 
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

// Cloud Management Tabs
const CloudManagementTabs = ({ activeTab, setActiveTab, isDarkMode }) => {
    const tabs = ['AWS', 'AZURE', 'GCP', 'PRIVATE CLOUD'];
    
    return (
        <div className={`flex border-b ${isDarkMode ? 'border-[#1e3a5f]' : 'border-gray-200'}`}>
            {tabs.map((tab) => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-6 py-3 text-sm font-medium transition-all duration-200 ${
                        activeTab === tab
                            ? isDarkMode 
                                ? 'text-cyan-400 border-b-2 border-cyan-400 bg-[#1a2942]' 
                                : 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                            : isDarkMode
                                ? 'text-gray-400 hover:text-gray-300 hover:bg-[#1a2942]/50'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                >
                    {tab}
                </button>
            ))}
        </div>
    );
};

// ============ MAIN DASHBOARD COMPONENT ============

const Dashboard = () => {
    const { isDarkMode, colors } = useTheme();
    const [isLoading, setIsLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(new Date());
    const [activeCloudTab, setActiveCloudTab] = useState('AWS');

    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 1000);
        return () => clearTimeout(timer);
    }, []);

    const refreshData = () => {
        setIsLoading(true);
        setLastUpdated(new Date());
        setTimeout(() => setIsLoading(false), 1000);
    };

    if (isLoading) {
        return (
            <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-[#0a1628]' : 'bg-gray-50'}`}>
                <div className="flex flex-col items-center gap-4">
                    <div className={`w-12 h-12 border-4 ${isDarkMode ? 'border-cyan-500 border-t-transparent' : 'border-blue-500 border-t-transparent'} rounded-full animate-spin`}></div>
                    <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen ${isDarkMode ? 'bg-[#0a1628]' : 'bg-gray-50'} transition-colors duration-300`}>
            {/* Top Row - Cloud Spend, Usage Trends, Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <TotalCloudSpend isDarkMode={isDarkMode} />
                <UsageTrends isDarkMode={isDarkMode} />
                <AlertsOverview isDarkMode={isDarkMode} />
            </div>

            {/* Middle Row - Cost Monitoring & FinOps */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Left Column - Spend by Provider & Budget */}
                <DashboardCard title="Cost Monitoring & FinOps" isDarkMode={isDarkMode}>
                    <div className="grid grid-cols-2 gap-4">
                        <SpendByCloudProvider isDarkMode={isDarkMode} />
                        <BudgetTracking isDarkMode={isDarkMode} />
                    </div>
                    <div className="mt-4">
                        <DashboardCard title="Budget Tracking" isDarkMode={isDarkMode}>
                            <div className="flex items-center justify-between mb-2">
                                <div>
                                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>CURRENT MONTH</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className={`h-2 w-24 rounded-full ${isDarkMode ? 'bg-[#1a2942]' : 'bg-gray-200'}`}>
                                            <div className="h-2 w-16 rounded-full bg-yellow-500"></div>
                                        </div>
                                        <span className="text-xs text-red-500 font-medium">● OVERSPEND</span>
                                    </div>
                                </div>
                            </div>
                            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Current $$ 10.00</p>
                        </DashboardCard>
                    </div>
                </DashboardCard>

                {/* Right Column - Optimization Recommendations */}
                <div className="space-y-4">
                    <OptimizationRecommendations isDarkMode={isDarkMode} />
                </div>
            </div>

            {/* Bottom Row - Public & Private Cloud Management */}
            <DashboardCard title="Public & Private Cloud Management" isDarkMode={isDarkMode}>
                <CloudManagementTabs 
                    activeTab={activeCloudTab} 
                    setActiveTab={setActiveCloudTab} 
                    isDarkMode={isDarkMode} 
                />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
                    <ResourceInventory isDarkMode={isDarkMode} activeTab={activeCloudTab} />
                    <HealthStatus isDarkMode={isDarkMode} />
                </div>
            </DashboardCard>
        </div>
    );
};

export default Dashboard;
