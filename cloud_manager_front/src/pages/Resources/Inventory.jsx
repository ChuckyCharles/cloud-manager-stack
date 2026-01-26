import React from 'react';
import AWSResources from '../../components/AWSResources';

const ResourceInventory = () => {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Resource Inventory</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Infrastructure Inventory</h2>
            <p className="text-gray-600">
              Track and manage all infrastructure resources across your organization.
            </p>
          </div>
          <div className="space-y-4">
            <div className="border rounded-lg p-4 w-full">
              <h3 className="font-medium mb-2">Cloud Resources</h3>
              <p className="text-sm text-gray-500 mb-2">Inventory of cloud infrastructure</p>
              <AWSResources />
            </div>
            <div className="border rounded-lg p-4 w-full">
              <h3 className="font-medium mb-2">On-Premise Resources</h3>
              <p className="text-sm text-gray-500">Inventory of on-premise infrastructure</p>
              {/* On-Premise Resources component can go here */}
            </div>
            <div className="border rounded-lg p-4 w-full">
              <h3 className="font-medium mb-2">Network Resources</h3>
              <p className="text-sm text-gray-500">Inventory of network components</p>
              {/* Network Resources component can go here */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceInventory; 