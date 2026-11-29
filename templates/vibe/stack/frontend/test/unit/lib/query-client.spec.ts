import { ApiError } from '@/lib/api-client';
import { makeQueryClient, shouldRetry } from '@/lib/query-client';

describe('shouldRetry', () => {
  it('never retries a 4xx', () => {
    expect(shouldRetry(0, new ApiError({ status: 404 }))).toBe(false);
  });

  it('retries network and 5xx errors up to twice', () => {
    expect(shouldRetry(0, new ApiError({ status: 0 }))).toBe(true);
    expect(shouldRetry(1, new ApiError({ status: 503 }))).toBe(true);
    expect(shouldRetry(2, new ApiError({ status: 503 }))).toBe(false);
  });
});

describe('makeQueryClient', () => {
  it('creates an independent client each call', () => {
    expect(makeQueryClient()).not.toBe(makeQueryClient());
  });
});
