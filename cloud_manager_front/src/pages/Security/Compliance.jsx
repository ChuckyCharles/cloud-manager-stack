import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import RunReportModal from '../../components/Modals/RunReportModal';
import { CM_EVENTS, reportStore } from '../../utils/cmStore';

const formatDateTime = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const StatusBadge = ({ status }) => {
  const styles = {
    running: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    queued: 'bg-gray-100 text-gray-700',
  };

  return (
    <span className={`px-2 py-1 rounded text-xs font-semibold ${styles[status] || styles.queued}`}>
      {status?.toUpperCase?.() || 'QUEUED'}
    </span>
  );
};

const FindingBadge = ({ severity }) => {
  const styles = {
    low: 'bg-gray-100 text-gray-700',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-orange-100 text-orange-800',
    critical: 'bg-red-100 text-red-800',
  };

  return (
    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${styles[severity] || styles.medium}`}>
      {severity?.toUpperCase?.() || 'MEDIUM'}
    </span>
  );
};

const SecurityCompliance = () => {
  const [isRunOpen, setIsRunOpen] = useState(false);
  const [reports, setReports] = useState([]);
  const [expandedReportId, setExpandedReportId] = useState(null);

  const refresh = () => {
    setReports(reportStore.list());
  };

  useEffect(() => {
    refresh();
    const handler = () => refresh();
    window.addEventListener(CM_EVENTS.REPORTS_UPDATED, handler);
    return () => window.removeEventListener(CM_EVENTS.REPORTS_UPDATED, handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reportCountLabel = useMemo(() => {
    if (reports.length === 0) return 'No reports yet';
    if (reports.length === 1) return '1 report';
    return `${reports.length} reports`;
  }, [reports.length]);

  return (
    <div className="p-4">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold">Security Compliance</h1>
          <p className="text-gray-600 mt-1">Run compliance scans and review findings.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsRunOpen(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Run Report
          </button>
          <button
            type="button"
            onClick={refresh}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-8">
          {/* Reports */}
          <div>
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h2 className="text-xl font-semibold">Compliance Reports</h2>
                <p className="text-sm text-gray-500 mt-1">{reportCountLabel}</p>
              </div>
            </div>

            {reports.length === 0 ? (
              <div className="text-sm text-gray-600">
                Run your first scan using <strong>Run Report</strong> (top right or the navbar). Completed reports will show findings here.
              </div>
            ) : (
              <div className="space-y-3">
                {reports.map((r) => (
                  <div key={r.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-gray-900">{r.standardName}</span>
                          <StatusBadge status={r.status} />
                          {r.summary?.totalFindings !== undefined && (
                            <span className="text-xs text-gray-500">{r.summary.totalFindings} findings</span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Started: {formatDateTime(r.createdAt)} · Completed: {formatDateTime(r.completedAt)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedReportId(expandedReportId === r.id ? null : r.id)}
                          className="px-3 py-1.5 text-sm border rounded hover:bg-gray-50"
                        >
                          {expandedReportId === r.id ? 'Hide' : 'View'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            reportStore.remove(r.id);
                            toast.info('Report removed');
                          }}
                          className="px-3 py-1.5 text-sm border border-red-200 text-red-700 rounded hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {expandedReportId === r.id && (
                      <div className="mt-4 border-t pt-3 space-y-3">
                        {r.input && (
                          <div className="text-xs text-gray-600">
                            Input: {r.input.type === 'upload' ? `uploaded ${r.input.fileName}` : `linked ${r.input.link}`}
                          </div>
                        )}

                        {r.status === 'running' && (
                          <div className="text-sm text-gray-600">Scan running… results will appear automatically.</div>
                        )}

                        {r.status === 'completed' && (
                          <>
                            {r.summary && (
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                <div className="border rounded-lg p-3 bg-gray-50">
                                  <div className="text-xs text-gray-500">Total Findings</div>
                                  <div className="text-lg font-semibold">{r.summary.totalFindings}</div>
                                </div>
                                <div className="border rounded-lg p-3 bg-gray-50">
                                  <div className="text-xs text-gray-500">High</div>
                                  <div className="text-lg font-semibold">{r.summary.high}</div>
                                </div>
                                <div className="border rounded-lg p-3 bg-gray-50">
                                  <div className="text-xs text-gray-500">Medium</div>
                                  <div className="text-lg font-semibold">{r.summary.medium}</div>
                                </div>
                                <div className="border rounded-lg p-3 bg-gray-50">
                                  <div className="text-xs text-gray-500">Low</div>
                                  <div className="text-lg font-semibold">{r.summary.low}</div>
                                </div>
                              </div>
                            )}

                            {(r.findings || []).length > 0 && (
                              <div>
                                <div className="text-xs font-semibold text-gray-600 uppercase mb-2">Findings</div>
                                <ul className="space-y-2">
                                  {(r.findings || []).map((f) => (
                                    <li key={f.id} className="border rounded-lg p-3 bg-white">
                                      <div className="flex items-center justify-between gap-3">
                                        <div className="font-semibold text-gray-900">{f.title}</div>
                                        <FindingBadge severity={f.severity} />
                                      </div>
                                      <div className="text-sm text-gray-700 mt-1">{f.description}</div>
                                      <div className="text-sm text-gray-600 mt-2">
                                        <span className="font-semibold">Remediation:</span> {f.remediation}
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Standards */}
          <div>
            <h2 className="text-xl font-semibold mb-2">Security Standards</h2>
            <p className="text-sm text-gray-600 mb-4">Reference standards supported by the reporting workflow.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <a
                className="border rounded-lg p-4 hover:shadow-sm transition block"
                href="https://gdpr-info.eu/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="font-semibold">GDPR</div>
                <div className="text-sm text-gray-500">General Data Protection Regulation</div>
              </a>
              <a
                className="border rounded-lg p-4 hover:shadow-sm transition block"
                href="https://www.hhs.gov/hipaa/index.html"
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="font-semibold">HIPAA</div>
                <div className="text-sm text-gray-500">US healthcare data protection</div>
              </a>
              <a
                className="border rounded-lg p-4 hover:shadow-sm transition block"
                href="https://www.iso.org/standard/27001"
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="font-semibold">ISO 27001</div>
                <div className="text-sm text-gray-500">Information security management</div>
              </a>
              <a
                className="border rounded-lg p-4 hover:shadow-sm transition block"
                href="https://www.aicpa.org/resources/toolkit/soc-2-report"
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="font-semibold">SOC 2</div>
                <div className="text-sm text-gray-500">Security, availability, confidentiality</div>
              </a>
              <a
                className="border rounded-lg p-4 hover:shadow-sm transition block"
                href="https://www.pcisecuritystandards.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="font-semibold">PCI DSS</div>
                <div className="text-sm text-gray-500">Payment card data protection</div>
              </a>
            </div>
          </div>
        </div>
      </div>

      <RunReportModal
        isOpen={isRunOpen}
        onClose={() => setIsRunOpen(false)}
        onStarted={() => {
          setIsRunOpen(false);
        }}
      />
    </div>
  );
};

export default SecurityCompliance;
