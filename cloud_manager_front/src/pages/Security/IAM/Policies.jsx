import React from 'react';

const IAMPolicies = () => {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">IAM Policies Management</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Policy Management</h2>
            <p className="text-gray-600">
              Create and manage access policies for your infrastructure resources.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <div className="border rounded-lg p-4 flex flex-col items-start bg-gray-50 hover:shadow-md transition">
              <h3 className="font-medium mb-2 flex items-center"><span className="mr-2">📄</span>Policy Templates</h3>
              <p className="text-sm text-gray-500">Manage policy templates</p>
            </div>
            <div className="border rounded-lg p-4 flex flex-col items-start bg-gray-50 hover:shadow-md transition">
              <h3 className="font-medium mb-2 flex items-center"><span className="mr-2">🛠️</span>Custom Policies</h3>
              <p className="text-sm text-gray-500">Create and manage custom policies</p>
            </div>
            <div className="border rounded-lg p-4 flex flex-col items-start bg-gray-50 hover:shadow-md transition">
              <h3 className="font-medium mb-2 flex items-center"><span className="mr-2">🔗</span>Policy Attachments</h3>
              <p className="text-sm text-gray-500">Manage policy assignments</p>
            </div>
          </div>

          {/* Policy Templates Section */}
          <div className="mt-8">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4 flex items-center text-blue-900"><span className="mr-2">📄</span>Common Policy Templates</h2>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <span className="font-bold text-blue-700 mr-2">CIS:</span>
                  <span className="flex-1">Center for Internet Security Controls</span>
                  <a href="https://www.cisecurity.org/controls/cis-controls-list" target="_blank" rel="noopener noreferrer" className="ml-3 px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition">Reference</a>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-blue-700 mr-2">PCI-DSS:</span>
                  <span className="flex-1">Payment Card Industry Data Security Standard</span>
                  <a href="https://www.pcisecuritystandards.org/pci_security/" target="_blank" rel="noopener noreferrer" className="ml-3 px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition">Reference</a>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-blue-700 mr-2">GDPR:</span>
                  <span className="flex-1">General Data Protection Regulation</span>
                  <a href="https://gdpr-info.eu/" target="_blank" rel="noopener noreferrer" className="ml-3 px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition">Reference</a>
                </li>
              </ul>
            </div>
          </div>

          {/* Custom Policies Section */}
          <div className="mt-8">
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4 flex items-center text-green-900"><span className="mr-2">🛠️</span>Custom Policies</h2>
              <ul className="space-y-3">
                <li className="flex items-start">
                  <span className="font-bold text-green-700 mr-2">My Custom Policy:</span>
                  <span className="flex-1">Example custom policy for our org</span>
                  <a href="https://docs.google.com/document/d/your-doc-id" target="_blank" rel="noopener noreferrer" className="ml-3 px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition">Google Doc</a>
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-green-700 mr-2">Vendor Policy:</span>
                  <span className="flex-1">Example vendor policy</span>
                  <a href="https://learn.microsoft.com/en-us/security/" target="_blank" rel="noopener noreferrer" className="ml-3 px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition">Microsoft Docs</a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IAMPolicies; 