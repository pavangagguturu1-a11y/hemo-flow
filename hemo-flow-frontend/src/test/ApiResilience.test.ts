import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import { extractApiError, isTransientColdStartError } from '../services/api';

describe('API cold-start resilience', () => {
  it('retries safe GET and login requests on transient network or gateway errors', () => {
    expect(isTransientColdStartError({}, { method: 'GET', url: '/donor/2/profile' })).toBe(true);
    expect(
      isTransientColdStartError({ response: { status: 503 } }, { method: 'POST', url: '/auth/login' })
    ).toBe(true);
    expect(
      isTransientColdStartError({ code: 'ECONNABORTED' }, { method: 'GET', url: '/health', _retryCount: 1 })
    ).toBe(true);

    // Stops retrying after max attempts or explicit opt-out
    expect(
      isTransientColdStartError({}, { method: 'GET', url: '/donor/2/profile', _retryCount: 2 })
    ).toBe(false);
    expect(
      isTransientColdStartError({}, { method: 'GET', url: '/health', _skipRetry: true })
    ).toBe(false);

    // Never auto-retries non-idempotent write endpoints or client 4xx errors
    expect(
      isTransientColdStartError({ response: { status: 503 } }, { method: 'POST', url: '/donor/2/schedule' })
    ).toBe(false);
    expect(
      isTransientColdStartError({ response: { status: 401 } }, { method: 'POST', url: '/auth/login' })
    ).toBe(false);
  });

  it('formats server and network errors clearly', () => {
    const serverError = new AxiosError(
      'Unauthorized',
      'ERR_BAD_REQUEST',
      { headers: new AxiosHeaders() },
      null,
      {
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: { message: 'Invalid email or password' },
      }
    );
    expect(extractApiError(serverError, 'Fallback')).toBe('Invalid email or password');

    const networkError = new AxiosError('Network Error', 'ERR_NETWORK');
    expect(extractApiError(networkError, 'Fallback')).toMatch(/clinical backend/i);
  });
});
