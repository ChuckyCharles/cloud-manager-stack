import apiClient from '../client';

export interface AuditLog {
  id: number;
  user_id?: number | null;
  username?: string | null;
  action: string;
  resource_type?: string | null;
  resource_id?: string | null;
  details?: Record<string, any> | null;
  ip_address?: string | null;
  user_agent?: string | null;
  timestamp: string;
  success: boolean;
  error_message?: string | null;
}

export interface AuditLogListResponse {
  items: AuditLog[];
  total: number;
}

export interface AuditActivityIn {
  action: string;
  resource_type?: string;
  resource_id?: string;
  details?: Record<string, any>;
}

const auditService = {
  async list(params?: { limit?: number; offset?: number; action_prefix?: string }): Promise<AuditLogListResponse> {
    const response = await apiClient.get('/audit/logs', { params });
    return response.data;
  },

  async logActivity(body: AuditActivityIn): Promise<void> {
    await apiClient.post('/audit/activity', body);
  },

  getWebSocketUrl(): string | null {
    const token = localStorage.getItem('access_token');
    if (!token) return null;

    const base = (apiClient.defaults.baseURL as string) || 'http://localhost:8000/api/v1';
    const url = new URL(base);

    const wsProtocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    const basePath = url.pathname.replace(/\/$/, '');

    // basePath is usually /api/v1
    return `${wsProtocol}//${url.host}${basePath}/audit/ws?token=${encodeURIComponent(token)}`;
  },
};

export default auditService;
