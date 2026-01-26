import React from 'react';

const SecurityCompliance = () => {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Security Compliance</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Compliance Management</h2>
            <p className="text-gray-600">
              Monitor and manage security compliance across your infrastructure.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Compliance Reports</h3>
              <p className="text-sm text-gray-500">Generate compliance reports</p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Security Standards</h3>
              <p className="text-sm text-gray-500">Manage security standards</p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Compliance Checks</h3>
              <p className="text-sm text-gray-500">Run compliance checks</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityCompliance; 