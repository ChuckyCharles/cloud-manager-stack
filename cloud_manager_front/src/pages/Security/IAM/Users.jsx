import React from 'react';

const IAMUsers = () => {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">IAM Users Management</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">User Management</h2>
            <p className="text-gray-600">
              Manage user access and permissions across your infrastructure.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">User Accounts</h3>
              <p className="text-sm text-gray-500">Manage IAM user accounts</p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Access Keys</h3>
              <p className="text-sm text-gray-500">Manage API access keys</p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Groups</h3>
              <p className="text-sm text-gray-500">Manage user groups</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IAMUsers; 