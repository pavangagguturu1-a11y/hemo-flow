import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type {
  ApiLogEntry,
  AppointmentItem,
  AuthUser,
  CreateDispatchPayload,
  CrossMatchMatrix,
  DispatchLogItem,
  DonorHistory,
  DonorProfile,
  DonorRegistryItem,
  EligibilityStatus,
  HealthStatus,
  InventorySummary,
  LoginPayload,
  RegisterPayload,
  ScheduleAppointmentPayload,
  TelemetryData,
} from '../types/hemoflow';

const STORAGE_KEY = 'hemoflow_auth_user';

function resolveApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (configured) {
    const stripped = configured.replace(/\/+$/, '');
    return stripped.endsWith('/api/v1') ? stripped : `${stripped}/api/v1`;
  }
  if (import.meta.env.DEV) {
    return '/api/v1';
  }
  if (
    typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1', '::1', '[::1]'].includes(window.location.hostname)
  ) {
    const host = window.location.hostname === '::1' ? '[::1]' : window.location.hostname;
    return `http://${host}:8080/api/v1`;
  }
  return '/api/v1';
}

const API_BASE_URL = resolveApiBaseUrl();

type ApiLogListener = (logs: ApiLogEntry[]) => void;

const apiLogs: ApiLogEntry[] = [];
const listeners = new Set<ApiLogListener>();

function emitApiLog(entry: ApiLogEntry) {
  apiLogs.unshift(entry);
  if (apiLogs.length > 25) {
    apiLogs.pop();
  }
  listeners.forEach((fn) => fn([...apiLogs]));
}

export function subscribeApiLogs(listener: ApiLogListener): () => void {
  listeners.add(listener);
  listener([...apiLogs]);
  return () => {
    listeners.delete(listener);
  };
}

export function getStoredAuthUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function setStoredAuthUser(user: AuthUser | null): void {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    /* ignore storage unavailability */
  }
}

interface TimedRequestConfig extends InternalAxiosRequestConfig {
  _startedAt?: number;
  _retryCount?: number;
  _skipRetry?: boolean;
}

const TRANSIENT_GATEWAY_STATUSES = new Set([502, 503, 504]);
const MAX_TRANSIENT_RETRIES = 2;
let lastWarmupAt = 0;

export function isTransientColdStartError(
  error: { response?: { status?: number }; code?: string },
  cfg?: { method?: string; url?: string; _retryCount?: number; _skipRetry?: boolean }
): boolean {
  if (!cfg || cfg._skipRetry) return false;
  if ((cfg._retryCount ?? 0) >= MAX_TRANSIENT_RETRIES) return false;

  const method = (cfg.method || 'GET').toUpperCase();
  const isSafeRetry =
    method === 'GET' ||
    method === 'HEAD' ||
    method === 'OPTIONS' ||
    Boolean(cfg.url && cfg.url.includes('/auth/login'));

  if (!isSafeRetry) return false;

  const status = error.response?.status;
  return !error.response || error.code === 'ECONNABORTED' || (status !== undefined && TRANSIENT_GATEWAY_STATUSES.has(status));
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 65000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config: TimedRequestConfig) => {
  config._startedAt = performance.now();
  const user = getStoredAuthUser();
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    const cfg = response.config as TimedRequestConfig;
    const elapsed = cfg._startedAt ? Math.round(performance.now() - cfg._startedAt) : 12;
    emitApiLog({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      method: (cfg.method || 'GET').toUpperCase(),
      endpoint: cfg.url || '',
      status: response.status,
      durationMs: Math.max(1, elapsed),
      timestamp: new Date().toLocaleTimeString(),
    });
    return response;
  },
  async (error: AxiosError<{ message?: string }>) => {
    const cfg = (error.config || {}) as TimedRequestConfig;
    if (import.meta.env.MODE !== 'test' && isTransientColdStartError(error, cfg)) {
      cfg._retryCount = (cfg._retryCount ?? 0) + 1;
      await new Promise((resolve) => window.setTimeout(resolve, 1500 * (cfg._retryCount ?? 1)));
      return apiClient.request(cfg);
    }

    const elapsed = cfg._startedAt ? Math.round(performance.now() - cfg._startedAt) : 10;
    emitApiLog({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      method: (cfg.method || 'GET').toUpperCase(),
      endpoint: cfg.url || '',
      status: error.response?.status || 0,
      durationMs: Math.max(1, elapsed),
      timestamp: new Date().toLocaleTimeString(),
    });
    return Promise.reject(error);
  }
);

export function warmUpBackend(force = false): void {
  if (import.meta.env.MODE === 'test' || typeof window === 'undefined') {
    return;
  }
  const now = Date.now();
  if (!force && now - lastWarmupAt < 30_000) {
    return;
  }
  lastWarmupAt = now;
  const config = {
    _skipRetry: true,
    timeout: 45000,
  } as unknown as TimedRequestConfig;
  void apiClient.get('/health', config).catch(() => {
    lastWarmupAt = 0;
  });
}

export function extractApiError(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (!error.response) {
      const isCloudOrigin =
        typeof window !== 'undefined' &&
        API_BASE_URL.startsWith('/') &&
        !['localhost', '127.0.0.1', '::1', '[::1]'].includes(window.location.hostname);
      if (isCloudOrigin) {
        return 'Clinical backend container is waking up or unreachable (/api/v1). Please wait a few seconds and retry.';
      }
      return `Unable to reach clinical backend API (${API_BASE_URL}). Verify the backend server on port 8080 (or VITE_API_BASE_URL for cloud) is running.`;
    }
    if (error.message) return error.message;
  }
  return fallback;
}

export const healthApi = {
  getStatus: async (): Promise<HealthStatus> => {
    const { data } = await apiClient.get<HealthStatus>('/health');
    return data;
  },
};

export const authApi = {
  login: async (payload: LoginPayload): Promise<AuthUser> => {
    const { data } = await apiClient.post<AuthUser>('/auth/login', payload);
    return data;
  },
  register: async (payload: RegisterPayload): Promise<AuthUser> => {
    const { data } = await apiClient.post<AuthUser>('/auth/register', payload);
    return data;
  },
};

export const donorApi = {
  getProfile: async (id: number): Promise<DonorProfile> => {
    const { data } = await apiClient.get<DonorProfile>(`/donor/${id}/profile`);
    return data;
  },
  getHistory: async (id: number): Promise<DonorHistory> => {
    const { data } = await apiClient.get<DonorHistory>(`/donor/${id}/history`);
    return data;
  },
  getEligibility: async (id: number): Promise<EligibilityStatus> => {
    const { data } = await apiClient.get<EligibilityStatus>(`/donor/${id}/eligibility`);
    return data;
  },
  scheduleAppointment: async (
    id: number,
    payload: ScheduleAppointmentPayload
  ): Promise<AppointmentItem> => {
    const { data } = await apiClient.post<AppointmentItem>(`/donor/${id}/schedule`, payload);
    return data;
  },
  getAppointments: async (id: number): Promise<AppointmentItem[]> => {
    const { data } = await apiClient.get<AppointmentItem[]>(`/donor/${id}/appointments`);
    return data;
  },
  getCrossMatch: async (id: number): Promise<CrossMatchMatrix> => {
    const { data } = await apiClient.get<CrossMatchMatrix>(`/donor/${id}/cross-match`);
    return data;
  },
};

export const doctorApi = {
  getInventory: async (): Promise<InventorySummary> => {
    const { data } = await apiClient.get<InventorySummary>('/doctor/inventory');
    return data;
  },
  getDonors: async (search?: string, bloodGroup?: string): Promise<DonorRegistryItem[]> => {
    const { data } = await apiClient.get<DonorRegistryItem[]>('/doctor/donors', {
      params: {
        search: search || undefined,
        bloodGroup: bloodGroup && bloodGroup !== 'ALL' ? bloodGroup : undefined,
      },
    });
    return data;
  },
  getDispatchLogs: async (): Promise<DispatchLogItem[]> => {
    const { data } = await apiClient.get<DispatchLogItem[]>('/doctor/dispatch');
    return data;
  },
  createDispatch: async (payload: CreateDispatchPayload): Promise<DispatchLogItem> => {
    const { data } = await apiClient.post<DispatchLogItem>('/doctor/dispatch', payload);
    return data;
  },
  getTelemetry: async (): Promise<TelemetryData> => {
    const { data } = await apiClient.get<TelemetryData>('/doctor/telemetry');
    return data;
  },
  getCrossMatch: async (): Promise<CrossMatchMatrix> => {
    const { data } = await apiClient.get<CrossMatchMatrix>('/doctor/cross-match');
    return data;
  },
};
