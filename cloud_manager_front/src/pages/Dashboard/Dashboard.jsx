import React, { useState, useEffect } from 'react';
import { 
  FaCloud, FaServer, FaChartLine, FaArrowUp, FaArrowDown, 
  FaExclamationTriangle, FaCheckCircle, FaInfoCircle,
  FaAws, FaDatabase, FaMicrochip, FaHdd 
} from 'react-icons/fa';
import { SiKubernetes, SiGooglecloud } from 'react-icons/si';
import { MdRefresh, MdTrendingUp, MdTrendingDown } from 'react-icons/md';

// Enhanced Dashboard Card with animations and trends
const DashboardCard = ({ 
  title, value, icon: Icon, color, bgGradient, 
  trend, trendValue, isLoading, onClick 
}) => (
  <div 
    className={`bg-gradient-to-br ${bgGradient} rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 cursor-pointer transform hover:scale-105`}
    onClick={onClick}
  >
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-white text-sm font-medium opacity-90">{title}</h3>
      <Icon className="text-2xl text-white opacity-80" />
    </div>
    
    <div className="flex items-end justify-between">
      <div>
        {isLoading ? (
          <div className="animate-pulse bg-white bg-opacity-30 h-8 w-24 rounded"></div>
        ) : (
          <p className="text-3xl font-bold text-white">{value}</p>
        )}
        
        {trend && (
          <div className="flex items-center mt-2">
            {trend === 'up' ? (
              <FaArrowUp className="text-green-200 text-xs mr-1" />
            ) : (
              <FaArrowDown className="text-red-200 text-xs mr-1" />
            )}
            <span className="text-white text-xs opacity-75">{trendValue}</span>
          </div>
        )}
      </div>
    </div>
  </div>
);

// Activity Item Component
const ActivityItem = ({ icon: Icon, title, description, time, status }) => (
  <div className="flex items-center p-4 border-l-4 border-blue-500 bg-blue-50 mb-3 rounded-r-lg">
    <Icon className={`text-xl mr-3 ${
      status === 'success' ? 'text-green-500' : 
      status === 'warning' ? 'text-yellow-500' : 
      status === 'error' ? 'text-red-500' : 'text-blue-500'
    }`} />
    <div className="flex-1">
      <h4 className="font-medium text-gray-800">{title}</h4>
      <p className="text-sm text-gray-600">{description}</p>
      <span className="text-xs text-gray-500">{time}</span>
    </div>
  </div>
);

// Health Status Component
const HealthStatusItem = ({ service, status, uptime, responseTime }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy': return 'text-green-500 bg-green-100';
      case 'warning': return 'text-yellow-500 bg-yellow-100';
      case 'error': return 'text-red-500 bg-red-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  return (
    <div className="flex items-center justify-between p-3 border rounded-lg mb-3">
      <div className="flex items-center">
        <div className={`w-3 h-3 rounded-full mr-3 ${getStatusColor(status).split(' ')[1]}`}></div>
        <span className="font-medium">{service}</span>
      </div>
      <div className="text-sm text-gray-600">
        <span className="mr-4">{uptime}% uptime</span>
        <span>{responseTime}ms</span>
      </div>
    </div>
  );
};

// Resource Usage Chart (Simple Bar Chart)
const ResourceChart = ({ title, data, color }) => (
  <div className="bg-white rounded-lg p-6 shadow-lg">
    <h3 className="text-lg font-semibold mb-4">{title}</h3>
    <div className="space-y-3">
      {data.map((item, index) => (
        <div key={index} className="flex items-center">
          <span className="w-20 text-sm text-gray-600">{item.name}</span>
          <div className="flex-1 mx-4">
            <div className="bg-gray-200 rounded-full h-2">
              <div 
                className={`${color} h-2 rounded-full transition-all duration-500 ease-out`}
                style={{ width: `${item.value}%` }}
              ></div>
            </div>
          </div>
          <span className="text-sm font-medium">{item.value}%</span>
        </div>
      ))}
    </div>
  </div>
);

const Dashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Simulate loading data
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const refreshData = () => {
    setIsLoading(true);
    setLastUpdated(new Date());
    setTimeout(() => setIsLoading(false), 1000);
  };

  const activityData = [
    {
      icon: FaAws,
      title: "EC2 Instance Launched",
      description: "i-0123456789abcdef0 launched in us-east-1",
      time: "2 minutes ago",
      status: "success"
    },
    {
      icon: SiKubernetes,
      title: "Pod Deployment",
      description: "nginx-deployment scaled to 5 replicas",
      time: "5 minutes ago",
      status: "success"
    },
    {
      icon: FaExclamationTriangle,
      title: "Cost Alert",
      description: "Monthly spend approaching budget limit",
      time: "10 minutes ago",
      status: "warning"
    }
  ];

  const healthData = [
    { service: "AWS Services", status: "healthy", uptime: 99.9, responseTime: 45 },
    { service: "Kubernetes Cluster", status: "healthy", uptime: 99.5, responseTime: 120 },
    { service: "Database", status: "warning", uptime: 98.2, responseTime: 350 },
    { service: "Load Balancer", status: "healthy", uptime: 100, responseTime: 25 }
  ];

  const cpuData = [
    { name: "Web", value: 75 },
    { name: "API", value: 45 },
    { name: "DB", value: 90 },
    { name: "Cache", value: 30 }
  ];

  const memoryData = [
    { name: "Web", value: 65 },
    { name: "API", value: 55 },
    { name: "DB", value: 85 },
    { name: "Cache", value: 40 }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Infrastructure Overview</h1>
          <p className="text-gray-600 mt-1">Monitor your multi-cloud resources and services</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">Last updated: {lastUpdated.toLocaleTimeString()}</span>
          <button
            onClick={refreshData}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <MdRefresh className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>
      
      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <DashboardCard
          title="Public Cloud Resources"
          value="12"
          icon={FaCloud}
          bgGradient="from-blue-500 to-blue-600"
          trend="up"
          trendValue="+2 this week"
          isLoading={isLoading}
        />
        <DashboardCard
          title="Private Cloud VMs"
          value="8"
          icon={FaServer}
          bgGradient="from-green-500 to-green-600"
          trend="up"
          trendValue="+1 this week"
          isLoading={isLoading}
        />
        <DashboardCard
          title="Kubernetes Pods"
          value="24"
          icon={SiKubernetes}
          bgGradient="from-purple-500 to-purple-600"
          trend="down"
          trendValue="-3 this week"
          isLoading={isLoading}
        />
        <DashboardCard
          title="Monthly Cost"
          value="$1,234"
          icon={FaChartLine}
          bgGradient="from-orange-500 to-orange-600"
          trend="up"
          trendValue="+$124 this month"
          isLoading={isLoading}
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Cloud Providers</h3>
            <FaCloud className="text-blue-500" />
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <FaAws className="text-orange-500 mr-2" />
                <span>AWS</span>
              </div>
              <span className="font-medium">7 resources</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <span className="text-blue-600 mr-2 font-bold">AZ</span>
                <span>Azure</span>
              </div>
              <span className="font-medium">3 resources</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <SiGooglecloud className="text-green-500 mr-2" />
                <span>GCP</span>
              </div>
              <span className="font-medium">2 resources</span>
            </div>
          </div>
        </div>

        {/* Resource Usage Charts */}
        <ResourceChart 
          title="CPU Usage" 
          data={cpuData} 
          color="bg-gradient-to-r from-blue-400 to-blue-600"
        />
        <ResourceChart 
          title="Memory Usage" 
          data={memoryData} 
          color="bg-gradient-to-r from-green-400 to-green-600"
        />
      </div>

      {/* Activities and Health Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Recent Activities</h2>
            <FaInfoCircle className="text-gray-400" />
          </div>
          <div className="space-y-4">
            {activityData.map((activity, index) => (
              <ActivityItem key={index} {...activity} />
            ))}
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Service Health</h2>
            <FaCheckCircle className="text-green-500" />
          </div>
          <div className="space-y-3">
            {healthData.map((health, index) => (
              <HealthStatusItem key={index} {...health} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
