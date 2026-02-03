import React, { useEffect, useMemo, useRef, useState } from 'react';
import { format } from 'date-fns';
import auditService from '../../api/services/auditService';

const MAX_LOGS = 500;

const SecurityAuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [wsStatus, setWsStatus] = useState('disconnected');

  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);

  const visibleLogs = useMemo(() => {
    if (filter === 'all') return logs;
    if (filter === 'login') return logs.filter((l) => (l.action || '').startsWith('LOGIN'));
    if (filter === 'activity') return logs.filter((l) => (l.action || '').startsWith('API_') || (l.action || '').startsWith('ACTIVITY_'));
    return logs;
  }, [logs, filter]);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const resp = await auditService.list({ limit: 200, offset: 0 });
        if (!isMounted) return;
        setLogs(resp.items || []);
        setTotal(resp.total || 0);
      } catch (e) {
        if (!isMounted) return;
        const msg = e?.response?.data?.detail || e?.message || 'Failed to load audit logs';
        setError(msg);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const connect = () => {
      const wsUrl = auditService.getWebSocketUrl();
      if (!wsUrl) {
        setWsStatus('disconnected');
        return;
      }

      try {
        setWsStatus('connecting');
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          setWsStatus('connected');
        };

        ws.onmessage = (event) => {
          try {
            const incoming = JSON.parse(event.data);
            setLogs((prev) => {
              const next = [incoming, ...prev];
              return next.slice(0, MAX_LOGS);
            });
          } catch {
            // ignore malformed messages
          }
        };

        ws.onerror = () => {
          setWsStatus('error');
        };

        ws.onclose = () => {
          setWsStatus('disconnected');
          reconnectTimerRef.current = window.setTimeout(connect, 2000);
        };
      } catch {
        setWsStatus('error');
        reconnectTimerRef.current = window.setTimeout(connect, 2000);
      }
    };

    connect();

    return () => {
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const badge = (ok) => (
    <span className={`px-2 py-1 text-xs font-semibold rounded ${ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
      {ok ? 'SUCCESS' : 'FAILED'}
    </span>
  );

  return (
    <div className="p-4">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold">Security Audit Logs</h1>
          <p className="text-gray-500 text-sm">Real-time stream of login attempts and user activity.</p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500">
            Stream: <span className="font-semibold">{wsStatus}</span>
          </span>
          <button
            type="button"
            className="text-sm px-3 py-2 border rounded hover:bg-gray-50"
            onClick={async () => {
              setLoading(true);
              try {
                const resp = await auditService.list({ limit: 200, offset: 0 });
                setLogs(resp.items || []);
                setTotal(resp.total || 0);
              } finally {
                setLoading(false);
              }
            }}
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded border text-sm ${filter === 'all' ? 'bg-gray-900 text-white' : 'bg-white hover:bg-gray-50'}`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter('login')}
              className={`px-3 py-1.5 rounded border text-sm ${filter === 'login' ? 'bg-gray-900 text-white' : 'bg-white hover:bg-gray-50'}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setFilter('activity')}
              className={`px-3 py-1.5 rounded border text-sm ${filter === 'activity' ? 'bg-gray-900 text-white' : 'bg-white hover:bg-gray-50'}`}
            >
              User Activity
            </button>
          </div>

          <div className="text-xs text-gray-500">
            Showing <span className="font-semibold">{visibleLogs.length}</span> of{' '}
            <span className="font-semibold">{Math.max(total, logs.length)}</span>
          </div>
        </div>

        {error && (
          <div className="mb-3 p-3 rounded border border-red-200 bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-gray-500 text-sm">Loading…</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2 pr-4">User</th>
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Resource</th>
                  <th className="py-2 pr-4">IP</th>
                  <th className="py-2 pr-4">Details</th>
                </tr>
              </thead>
              <tbody>
                {visibleLogs.length === 0 ? (
                  <tr>
                    <td className="py-3 text-gray-500" colSpan={7}>
                      No logs yet.
                    </td>
                  </tr>
                ) : (
                  visibleLogs.map((l) => {
                    const when = l.timestamp ? format(new Date(l.timestamp), 'yyyy-MM-dd HH:mm:ss') : '';
                    const who = l.username || (l.user_id != null ? `User #${l.user_id}` : 'System');
                    const resource = [l.resource_type, l.resource_id].filter(Boolean).join(': ');
                    const details = l.details ? JSON.stringify(l.details) : l.error_message || '';

                    return (
                      <tr key={l.id} className="border-b hover:bg-gray-50 align-top">
                        <td className="py-2 pr-4 whitespace-nowrap text-gray-600">{when}</td>
                        <td className="py-2 pr-4 whitespace-nowrap">{who}</td>
                        <td className="py-2 pr-4 whitespace-nowrap font-medium">{l.action}</td>
                        <td className="py-2 pr-4 whitespace-nowrap">{badge(l.success)}</td>
                        <td className="py-2 pr-4 whitespace-nowrap text-gray-700">{resource || '-'}</td>
                        <td className="py-2 pr-4 whitespace-nowrap text-gray-700">{l.ip_address || '-'}</td>
                        <td className="py-2 pr-4 text-gray-700 break-all max-w-[32rem]">
                          {details || '-'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SecurityAuditLogs;
