import axios, { AxiosAdapter, AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createClient, errorMessage, onSessionExpired } from './http';
import { tokens } from './tokens';

/**
 * A fake API behind axios's adapter: protected routes accept only `validToken`,
 * and /auth/refresh swaps a known refresh token for a new pair.
 */
let validToken = 'fresh-access';
let refreshCalls = 0;
let refreshFails = false;
/** What /auth/refresh hands out; normally the token the API accepts. */
let issuedToken: string | null = null;

const respond = (config: InternalAxiosRequestConfig, status: number, data: unknown) => {
  const response = { config, status, data, headers: {}, statusText: '' } as AxiosResponse;
  if (status >= 400) {
    throw new AxiosError('fail', String(status), config, undefined, response);
  }
  return response;
};

const fakeApi: AxiosAdapter = async (config) => {
  if (config.url?.endsWith('/auth/refresh')) {
    refreshCalls++;
    await new Promise((r) => setTimeout(r, 10)); // let concurrent 401s pile up
    if (refreshFails) return respond(config, 401, { message: 'Invalid refresh token' });
    return respond(config, 200, {
      access_token: issuedToken ?? validToken,
      refresh_token: 'fresh-refresh',
    });
  }
  const auth = config.headers.Authorization;
  if (auth !== `Bearer ${validToken}`) return respond(config, 401, { message: 'Unauthorized' });
  return respond(config, 200, { url: config.url, auth });
};

const originalAdapter = axios.defaults.adapter;
beforeEach(() => {
  axios.defaults.adapter = fakeApi;
  localStorage.clear();
  validToken = 'fresh-access';
  refreshCalls = 0;
  refreshFails = false;
  issuedToken = null;
});
afterEach(() => {
  axios.defaults.adapter = originalAdapter;
});

describe('user client', () => {
  it('sends the stored access token', async () => {
    tokens.setUser({ token: 'fresh-access', refreshToken: 'r' });
    const { data } = await createClient('user', 'user').get('/me');
    expect(data.auth).toBe('Bearer fresh-access');
    expect(refreshCalls).toBe(0);
  });

  it('refreshes once for concurrent 401s and retries every request', async () => {
    tokens.setUser({ token: 'expired', refreshToken: 'old-refresh' });
    const client = createClient('user', 'user');

    const results = await Promise.all([client.get('/a'), client.get('/b'), client.get('/c')]);

    expect(refreshCalls).toBe(1);
    expect(results.map((r) => r.data.auth)).toEqual(Array(3).fill('Bearer fresh-access'));
    expect(tokens.userAccess()).toBe('fresh-access');
    expect(tokens.userRefresh()).toBe('fresh-refresh');
  });

  it('ends the session when the refresh is rejected', async () => {
    const expired = vi.fn();
    onSessionExpired('user', expired);
    tokens.setUser({ token: 'expired', refreshToken: 'revoked' });
    refreshFails = true;

    await expect(createClient('user', 'user').get('/a')).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(expired).toHaveBeenCalledOnce();
    expect(tokens.userAccess()).toBeNull();
    expect(tokens.userRefresh()).toBeNull();
  });

  it('does not retry forever when the new token is rejected too', async () => {
    const expired = vi.fn();
    onSessionExpired('user', expired);
    tokens.setUser({ token: 'expired', refreshToken: 'r' });
    issuedToken = 'rejected-too';
    const client = createClient('user', 'user');

    await expect(client.get('/a')).rejects.toBeInstanceOf(AxiosError);
    expect(refreshCalls).toBe(1);
    expect(expired).toHaveBeenCalledOnce();
  });

  it('ends the session without a refresh token', async () => {
    const expired = vi.fn();
    onSessionExpired('user', expired);
    await expect(createClient('user', 'user').get('/a')).rejects.toBeInstanceOf(AxiosError);
    expect(refreshCalls).toBe(0);
    expect(expired).toHaveBeenCalledOnce();
  });
});

describe('admin client', () => {
  it('ends the admin session on 401 without trying a refresh', async () => {
    const expired = vi.fn();
    onSessionExpired('admin', expired);
    tokens.setAdmin('stale-admin');

    await expect(createClient('admin', 'admin').get('/users')).rejects.toBeInstanceOf(AxiosError);
    expect(refreshCalls).toBe(0);
    expect(expired).toHaveBeenCalledOnce();
    expect(tokens.admin()).toBeNull();
  });
});

describe('errorMessage', () => {
  const axiosError = (status?: number, data?: unknown) =>
    new AxiosError(
      'x',
      undefined,
      undefined,
      undefined,
      status ? ({ status, data } as AxiosResponse) : undefined,
    );

  it("prefers the server's message", () => {
    expect(errorMessage(axiosError(400, { message: 'Email already registered' }))).toBe(
      'Email already registered',
    );
  });
  it('explains network failures and rate limits', () => {
    expect(errorMessage(axiosError())).toMatch(/Cannot reach the server/);
    expect(errorMessage(axiosError(429, {}))).toMatch(/Too many attempts/);
  });
  it('falls back for anything else', () => {
    expect(errorMessage(new Error('boom'), 'Nope')).toBe('Nope');
  });
});
