import React from 'react';

const Monitoring = () => {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Infrastructure Monitoring</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Monitoring Dashboard</h2>
            <p className="text-gray-600">
              Monitor and analyze infrastructure performance across all platforms.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Performance Metrics</h3>
              <p className="text-sm text-gray-500">Track system performance and health</p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Alerts</h3>
              <p className="text-sm text-gray-500">Configure and manage monitoring alerts</p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Reports</h3>
              <p className="text-sm text-gray-500">Generate performance reports</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Monitoring; 