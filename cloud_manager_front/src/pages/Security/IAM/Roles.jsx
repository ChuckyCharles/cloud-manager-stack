import React from 'react';

const IAMRoles = () => {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">IAM Roles Management</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Role Management</h2>
            <p className="text-gray-600">
              Manage roles and their associated permissions across your infrastructure.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Service Roles</h3>
              <p className="text-sm text-gray-500">Manage service-specific roles</p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Custom Roles</h3>
              <p className="text-sm text-gray-500">Create and manage custom roles</p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">Role Assignments</h3>
              <p className="text-sm text-gray-500">Manage role assignments</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IAMRoles; 