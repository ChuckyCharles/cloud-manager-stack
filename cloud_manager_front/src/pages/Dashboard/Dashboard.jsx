import React from 'react';
import { FaCloud, FaServer, FaChartLine } from 'react-icons/fa';
import { SiKubernetes } from 'react-icons/si';

const DashboardCard = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
      <Icon className={`text-2xl ${color}`} />
    </div>
    <p className="text-3xl font-bold">{value}</p>
  </div>
);

const Dashboard = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Infrastructure Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Public Cloud Resources"
          value="12"
          icon={FaCloud}
          color="text-blue-500"
        />
        <DashboardCard
          title="Private Cloud VMs"
          value="8"
          icon={FaServer}
          color="text-green-500"
        />
        <DashboardCard
          title="Kubernetes Pods"
          value="24"
          icon={SiKubernetes}
          color="text-blue-600"
        />
        <DashboardCard
          title="Monthly Cost"
          value="$1,234"
          icon={FaChartLine}
          color="text-purple-500"
        />
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Activities</h2>
          {/* Add activity list here */}
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Resource Health</h2>
          {/* Add health status here */}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
