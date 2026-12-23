import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { tokens } from './tokens';

export const API_BASE_URL: string = import.meta.env.VITE_BASE_URL;

type Scope = 'user' | 'admin';
type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

/**
 * What to do when a session can't be recovered (refresh failed, admin token
 * rejected). Set once at startup by the app, so this module doesn't depend on
 * the Redux store or the router.
 */
const sessionExpired: Record<Scope, () => void> = { user: () => {}, admin: () => {} };

export function onSessionExpired(scope: Scope, handler: () => void): void {
  sessionExpired[scope] = handler;
}

let refreshing: Promise<string> | null = null;

/**
 * Exchanges the refresh token for a new pair. Concurrent callers share one
 * request: when several calls fail with 401 at once (e.g. on page load after
 * the access token expired), only one refresh is sent and all of them retry
 * with its result.
 */
export function refreshUserSession(): Promise<string> {
  refreshing ??= (async () => {
    const refreshToken = tokens.userRefresh();
    if (!refreshToken) throw new Error('No refresh token');
    const { data } = await axios.post<{ access_token: string; refresh_token: string }>(
      `${API_BASE_URL}/auth/refresh`,
      { token: refreshToken },
    );
    tokens.setUser({ token: data.access_token, refreshToken: data.refresh_token });
    return data.access_token;
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/**
 * An axios instance for one API area (`/api/<path>`). Attaches the scope's token;
 * for users, a 401 triggers one refresh and a retry, then ends the session if that
 * fails. For admins (no refresh tokens), a 401 ends the session.
 */
export function createClient(path: string, scope: Scope): AxiosInstance {
  const client = axios.create({ baseURL: `${API_BASE_URL}/${path}` });

  client.interceptors.request.use((config) => {
    const token = scope === 'user' ? tokens.userAccess() : tokens.admin();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  client.interceptors.response.use(undefined, async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;
    if (error.response?.status !== 401 || !config) throw error;

    if (scope === 'admin') {
      tokens.clearAdmin();
      sessionExpired.admin();
      throw error;
    }
    if (config._retried || !tokens.userRefresh()) {
      tokens.clearUser();
      sessionExpired.user();
      throw error;
    }

    config._retried = true;
    try {
      const accessToken = await refreshUserSession();
      config.headers.Authorization = `Bearer ${accessToken}`;
      return client(config);
    } catch {
      tokens.clearUser();
      sessionExpired.user();
      throw error;
    }
  });

  return client;
}

/** The server's message for a failed request, or a generic one. Safe to show users. */
export function errorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: unknown } | undefined)?.message;
    if (typeof message === 'string' && message) return message;
    if (!error.response) return 'Cannot reach the server. Check your connection.';
    if (error.response.status === 429) return 'Too many attempts. Please wait a few minutes.';
  }
  return fallback;
}
