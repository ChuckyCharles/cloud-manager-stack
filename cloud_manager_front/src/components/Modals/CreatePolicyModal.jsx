import React, { useEffect, useState } from 'react';
import { FaTimes, FaPlus, FaTrash, FaShieldAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { policyStore } from '../../utils/cmStore';

const CreatePolicyModal = ({ isOpen, onClose, onCreated }) => {
    const [policyName, setPolicyName] = useState('');
    const [policyDescription, setPolicyDescription] = useState('');
    const [severity, setSeverity] = useState('medium');
    const [rules, setRules] = useState([{
        id: 1,
        resourceType: '',
        condition: '',
        operator: '',
        value: ''
    }]);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setPolicyName('');
        setPolicyDescription('');
        setSeverity('medium');
        setRules([{
            id: 1,
            resourceType: '',
            condition: '',
            operator: '',
            value: ''
        }]);
    }, [isOpen]);

    if (!isOpen) return null;

    const resourceTypes = [
        { value: 'vm', label: 'Virtual Machine' },
        { value: 'storage', label: 'Storage Account' },
        { value: 'network', label: 'Network' },
        { value: 'database', label: 'Database' },
        { value: 'container', label: 'Container' },
        { value: 'iam', label: 'IAM Policy' },
        { value: 'all', label: 'All Resources' }
    ];

    const conditionsByResourceType = {
        vm: [
            { value: 'instance_type', label: 'Instance Type' },
            { value: 'disk_encryption', label: 'Disk Encryption' },
            { value: 'public_ip', label: 'Public IP' },
            { value: 'os_type', label: 'Operating System' },
            { value: 'monitoring_enabled', label: 'Monitoring Enabled' }
        ],
        storage: [
            { value: 'encryption_enabled', label: 'Encryption Enabled' },
            { value: 'public_access', label: 'Public Access' },
            { value: 'versioning', label: 'Versioning' },
            { value: 'replication', label: 'Replication' },
            { value: 'backup_enabled', label: 'Backup Enabled' }
        ],
        network: [
            { value: 'open_ports', label: 'Open Ports' },
            { value: 'firewall_enabled', label: 'Firewall Enabled' },
            { value: 'vpc_flow_logs', label: 'VPC Flow Logs' },
            { value: 'ddos_protection', label: 'DDoS Protection' }
        ],
        database: [
            { value: 'encryption_at_rest', label: 'Encryption at Rest' },
            { value: 'encryption_in_transit', label: 'Encryption in Transit' },
            { value: 'backup_retention', label: 'Backup Retention' },
            { value: 'multi_az', label: 'Multi-AZ' },
            { value: 'public_access', label: 'Public Access' }
        ],
        container: [
            { value: 'image_scanning', label: 'Image Scanning' },
            { value: 'privileged_mode', label: 'Privileged Mode' },
            { value: 'resource_limits', label: 'Resource Limits' },
            { value: 'network_policy', label: 'Network Policy' }
        ],
        iam: [
            { value: 'mfa_enabled', label: 'MFA Enabled' },
            { value: 'password_policy', label: 'Password Policy' },
            { value: 'access_key_age', label: 'Access Key Age' },
            { value: 'least_privilege', label: 'Least Privilege' }
        ],
        all: [
            { value: 'tags', label: 'Tags' },
            { value: 'region', label: 'Region' },
            { value: 'cost', label: 'Cost' }
        ]
    };

    const operators = {
        string: [
            { value: 'equals', label: 'Equals' },
            { value: 'not_equals', label: 'Not Equals' },
            { value: 'contains', label: 'Contains' },
            { value: 'starts_with', label: 'Starts With' },
            { value: 'ends_with', label: 'Ends With' }
        ],
        boolean: [
            { value: 'is', label: 'Is' },
            { value: 'is_not', label: 'Is Not' }
        ],
        number: [
            { value: 'equals', label: 'Equals' },
            { value: 'not_equals', label: 'Not Equals' },
            { value: 'greater_than', label: 'Greater Than' },
            { value: 'less_than', label: 'Less Than' },
            { value: 'between', label: 'Between' }
        ]
    };

    const addRule = () => {
        setRules([...rules, {
            id: rules.length + 1,
            resourceType: '',
            condition: '',
            operator: '',
            value: ''
        }]);
    };

    const removeRule = (id) => {
        if (rules.length === 1) {
            toast.warning('Policy must have at least one rule');
            return;
        }
        setRules(rules.filter(rule => rule.id !== id));
    };

    const updateRule = (id, field, value) => {
        setRules(rules.map(rule => {
            if (rule.id === id) {
                const updatedRule = { ...rule, [field]: value };
                // Reset dependent fields when resource type changes
                if (field === 'resourceType') {
                    updatedRule.condition = '';
                    updatedRule.operator = '';
                    updatedRule.value = '';
                }
                return updatedRule;
            }
            return rule;
        }));
    };

    const handleSavePolicy = async () => {
        // Validation
        if (!policyName.trim()) {
            toast.error('Please provide a policy name');
            return;
        }
        if (!policyDescription.trim()) {
            toast.error('Please provide a policy description');
            return;
        }
        
        // Validate all rules
        for (const rule of rules) {
            if (!rule.resourceType || !rule.condition || !rule.operator || !rule.value) {
                toast.error('All rule fields must be filled');
                return;
            }
        }

        setIsSaving(true);

        try {
            // Persist policy locally (backend integration can replace this later)
            const created = policyStore.create({
                name: policyName.trim(),
                description: policyDescription.trim(),
                severity,
                rules: rules.map(({ id, ...rest }) => rest),
            });

            toast.success(`Policy "${created.name}" created successfully`);
            onCreated?.(created);
            onClose();
        } catch (error) {
            toast.error('Failed to create policy');
        } finally {
            setIsSaving(false);
        }
    };

    const getAvailableConditions = (resourceType) => {
        return conditionsByResourceType[resourceType] || [];
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-600 to-teal-600 px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <FaShieldAlt className="text-white text-2xl" />
                        <h2 className="text-2xl font-bold text-white">Create Custom Policy</h2>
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
                    {/* Policy Details */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Policy Details</h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Policy Name *
                                </label>
                                <input
                                    type="text"
                                    value={policyName}
                                    onChange={(e) => setPolicyName(e.target.value)}
                                    placeholder="e.g., Enforce Storage Encryption"
                                    className="w-full px-4 py-2 bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description *
                                </label>
                                <textarea
                                    value={policyDescription}
                                    onChange={(e) => setPolicyDescription(e.target.value)}
                                    placeholder="Describe what this policy enforces and why it's important..."
                                    rows="3"
                                    className="w-full px-4 py-2 bg-white text-gray-900 placeholder-gray-400 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Severity Level
                                </label>
                                <select
                                    value={severity}
                                    onChange={(e) => setSeverity(e.target.value)}
                                    className="w-full px-4 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                >
                                    <option value="low">Low - Informational</option>
                                    <option value="medium">Medium - Warning</option>
                                    <option value="high">High - Must Fix</option>
                                    <option value="critical">Critical - Blocking</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Policy Rules */}
                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Policy Rules</h3>
                            <button
                                onClick={addRule}
                                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                            >
                                <FaPlus />
                                <span>Add Rule</span>
                            </button>
                        </div>

                        <div className="space-y-4">
                            {rules.map((rule, index) => (
                                <div key={rule.id} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                                    <div className="flex justify-between items-start mb-4">
                                        <h4 className="text-sm font-semibold text-gray-700">Rule {index + 1}</h4>
                                        {rules.length > 1 && (
                                            <button
                                                onClick={() => removeRule(rule.id)}
                                                className="text-red-600 hover:text-red-700 transition-colors"
                                            >
                                                <FaTrash />
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-2">
                                                Resource Type *
                                            </label>
                                            <select
                                                value={rule.resourceType}
                                                onChange={(e) => updateRule(rule.id, 'resourceType', e.target.value)}
                                                className="w-full px-3 py-2 bg-white text-gray-900 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                            >
                                                <option value="">Select resource type</option>
                                                {resourceTypes.map(type => (
                                                    <option key={type.value} value={type.value}>
                                                        {type.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-2">
                                                Condition *
                                            </label>
                                            <select
                                                value={rule.condition}
                                                onChange={(e) => updateRule(rule.id, 'condition', e.target.value)}
                                                disabled={!rule.resourceType}
                                                className="w-full px-3 py-2 bg-white text-gray-900 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <option value="">Select condition</option>
                                                {getAvailableConditions(rule.resourceType).map(cond => (
                                                    <option key={cond.value} value={cond.value}>
                                                        {cond.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-2">
                                                Operator *
                                            </label>
                                            <select
                                                value={rule.operator}
                                                onChange={(e) => updateRule(rule.id, 'operator', e.target.value)}
                                                disabled={!rule.condition}
                                                className="w-full px-3 py-2 bg-white text-gray-900 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <option value="">Select operator</option>
                                                {operators.string.map(op => (
                                                    <option key={op.value} value={op.value}>
                                                        {op.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-2">
                                                Value *
                                            </label>
                                            <input
                                                type="text"
                                                value={rule.value}
                                                onChange={(e) => updateRule(rule.id, 'value', e.target.value)}
                                                placeholder="Enter value"
                                                disabled={!rule.operator}
                                                className="w-full px-3 py-2 bg-white text-gray-900 placeholder-gray-400 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Info Box */}
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-green-800">
                            <strong>Tip:</strong> Create specific rules to enforce compliance across your cloud resources. Multiple rules in a policy work with AND logic - all rules must pass for compliance.
                        </p>
                    </div>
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
                        onClick={handleSavePolicy}
                        disabled={isSaving}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                    >
                        {isSaving ? (
                            <>
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Saving...</span>
                            </>
                        ) : (
                            <>
                                <FaShieldAlt />
                                <span>Create Policy</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreatePolicyModal;
