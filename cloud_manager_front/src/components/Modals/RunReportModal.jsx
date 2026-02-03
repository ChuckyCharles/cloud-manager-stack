import React, { useEffect, useState } from 'react';
import { FaTimes, FaUpload, FaLink, FaFileAlt, FaCheckCircle, FaShieldAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { reportStore } from '../../utils/cmStore';

const RunReportModal = ({ isOpen, onClose, onStarted }) => {
    const [selectedStandard, setSelectedStandard] = useState('');
    const [uploadMethod, setUploadMethod] = useState('upload'); // 'upload' or 'link'
    const [documentLink, setDocumentLink] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [isScanning, setIsScanning] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setSelectedStandard('');
        setUploadMethod('upload');
        setDocumentLink('');
        setSelectedFile(null);
        setIsScanning(false);
    }, [isOpen]);

    if (!isOpen) return null;

    const complianceStandards = [
        {
            id: 'gdpr',
            name: 'GDPR',
            fullName: 'General Data Protection Regulation',
            description: 'EU data protection and privacy regulation',
            icon: <FaShieldAlt className="text-blue-600" />
        },
        {
            id: 'hipaa',
            name: 'HIPAA',
            fullName: 'Health Insurance Portability and Accountability Act',
            description: 'US healthcare data protection',
            icon: <FaShieldAlt className="text-green-600" />
        },
        {
            id: 'iso27001',
            name: 'ISO 27001',
            fullName: 'ISO/IEC 27001',
            description: 'Information security management',
            icon: <FaShieldAlt className="text-purple-600" />
        },
        {
            id: 'soc2',
            name: 'SOC 2',
            fullName: 'Service Organization Control 2',
            description: 'Security, availability, and confidentiality',
            icon: <FaShieldAlt className="text-orange-600" />
        },
        {
            id: 'pci-dss',
            name: 'PCI DSS',
            fullName: 'Payment Card Industry Data Security Standard',
            description: 'Payment card data protection',
            icon: <FaShieldAlt className="text-red-600" />
        },
        {
            id: 'custom',
            name: 'Custom Policy',
            fullName: 'Upload Your Own Compliance Document',
            description: 'Use your own compliance requirements',
            icon: <FaFileAlt className="text-gray-600" />
        }
    ];

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
            if (!validTypes.includes(file.type)) {
                toast.error('Please upload a valid document (PDF, DOC, DOCX, or TXT)');
                return;
            }
            // Validate file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                toast.error('File size must be less than 10MB');
                return;
            }
            setSelectedFile(file);
        }
    };

    const handleRunScan = async () => {
        if (!selectedStandard) {
            toast.error('Please select a compliance standard');
            return;
        }

        if (selectedStandard === 'custom') {
            if (uploadMethod === 'upload' && !selectedFile) {
                toast.error('Please upload a compliance document');
                return;
            }
            if (uploadMethod === 'link' && !documentLink) {
                toast.error('Please provide a document link');
                return;
            }
        }

        setIsScanning(true);

        try {
            const standard = complianceStandards.find(s => s.id === selectedStandard);
            const input = selectedStandard === 'custom'
                ? {
                    type: uploadMethod,
                    fileName: uploadMethod === 'upload' ? selectedFile?.name : null,
                    link: uploadMethod === 'link' ? documentLink : null,
                }
                : null;

            const report = reportStore.runScan({
                standardId: selectedStandard,
                standardName: standard?.name || selectedStandard,
                input,
            });

            toast.success(`Compliance scan started for ${standard?.name || selectedStandard}. View results in Security → Compliance.`);
            onStarted?.(report);
            onClose();
        } catch (error) {
            toast.error('Failed to start compliance scan');
        } finally {
            setIsScanning(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <FaFileAlt className="text-white text-2xl" />
                        <h2 className="text-2xl font-bold text-white">Run Compliance Report</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white hover:text-gray-200 transition-colors"
                    >
                        <FaTimes size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
                    {/* Select Compliance Standard */}
                    <div className="mb-8">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Compliance Standard</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {complianceStandards.map((standard) => (
                                <button
                                    key={standard.id}
                                    onClick={() => setSelectedStandard(standard.id)}
                                    className={`p-4 border-2 rounded-lg transition-all duration-200 text-left ${
                                        selectedStandard === standard.id
                                            ? 'border-blue-500 bg-blue-50 shadow-md'
                                            : 'border-gray-200 hover:border-blue-300 hover:shadow-sm'
                                    }`}
                                >
                                    <div className="flex items-start space-x-3">
                                        <div className="text-2xl mt-1">
                                            {standard.icon}
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-bold text-gray-900">{standard.name}</div>
                                            <div className="text-xs text-gray-600 mt-1">{standard.description}</div>
                                        </div>
                                        {selectedStandard === standard.id && (
                                            <FaCheckCircle className="text-blue-500 text-xl flex-shrink-0" />
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Custom Document Upload (only shown if custom is selected) */}
                    {selectedStandard === 'custom' && (
                        <div className="mb-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Provide Compliance Document</h3>
                            
                            {/* Upload Method Tabs */}
                            <div className="flex space-x-4 mb-4">
                                <button
                                    onClick={() => setUploadMethod('upload')}
                                    className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                                        uploadMethod === 'upload'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                    }`}
                                >
                                    <FaUpload className="inline mr-2" />
                                    Upload Document
                                </button>
                                <button
                                    onClick={() => setUploadMethod('link')}
                                    className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                                        uploadMethod === 'link'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                    }`}
                                >
                                    <FaLink className="inline mr-2" />
                                    Provide Link
                                </button>
                            </div>

                            {/* Upload Method Content */}
                            {uploadMethod === 'upload' ? (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Upload Compliance Document
                                    </label>
                                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-400 transition-colors">
                                        <div className="space-y-1 text-center">
                                            <FaUpload className="mx-auto h-12 w-12 text-gray-400" />
                                            <div className="flex text-sm text-gray-600">
                                                <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">
                                                    <span>Upload a file</span>
                                                    <input
                                                        type="file"
                                                        className="sr-only"
                                                        accept=".pdf,.doc,.docx,.txt"
                                                        onChange={handleFileSelect}
                                                    />
                                                </label>
                                                <p className="pl-1">or drag and drop</p>
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                PDF, DOC, DOCX, or TXT up to 10MB
                                            </p>
                                            {selectedFile && (
                                                <div className="mt-2 text-sm text-green-600 font-medium">
                                                    ✓ {selectedFile.name}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Document Link (URL)
                                    </label>
                                    <input
                                        type="url"
                                        value={documentLink}
                                        onChange={(e) => setDocumentLink(e.target.value)}
                                        placeholder="https://example.com/compliance-document.pdf"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                    <p className="mt-2 text-xs text-gray-500">
                                        Provide a publicly accessible link to your compliance document
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Info Box */}
                    {selectedStandard && selectedStandard !== 'custom' && (
                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-sm text-blue-800">
                                <strong>Note:</strong> The compliance scan will check your cloud resources against {complianceStandards.find(s => s.id === selectedStandard)?.fullName} requirements. Results will include identified gaps and recommended remediation actions.
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleRunScan}
                        disabled={isScanning || !selectedStandard}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                    >
                        {isScanning ? (
                            <>
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Scanning...</span>
                            </>
                        ) : (
                            <>
                                <FaFileAlt />
                                <span>Run Compliance Scan</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RunReportModal;
