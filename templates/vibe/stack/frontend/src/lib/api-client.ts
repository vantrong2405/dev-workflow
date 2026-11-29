import createClient, { type Middleware } from 'openapi-fetch';
import { env } from '@/config/env';
import type { paths } from '@/types/api';
import type { ProblemDetails } from '@/types';

type Problem = ProblemDetails;

/** RFC 9457 problem details returned by the backend, as a throwable error. */
export class ApiError extends Error {
  readonly status: number;
  readonly title: string;
  readonly detail?: string;
  readonly errors: NonNullable<Problem['errors']>;

  constructor(problem: Partial<Problem> & { status: number }) {
    super(problem.detail ?? problem.title ?? `HTTP ${problem.status}`);
    this.name = 'ApiError';
    this.status = problem.status;
    this.title = problem.title ?? 'Có lỗi xảy ra';
    this.detail = problem.detail;
    this.errors = problem.errors ?? [];
  }
}

/** Return `data` of an openapi-fetch result or throw ApiError. The one place errors are normalized. */
export function unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (result.data !== undefined) return result.data;
  const problem = (result.error ?? {}) as Partial<Problem>;
  throw new ApiError({ ...problem, status: problem.status ?? result.response.status });
}

/** Network failures (backend down) become an ApiError too, so the UI has one error type. */
const networkErrors: Middleware = {
  onError({ error }) {
    return new ApiError({ status: 0, title: 'Không kết nối được máy chủ', detail: String(error) });
  },
};

export function createApiClient(fetchImpl?: typeof fetch) {
  const client = createClient<paths>({ baseUrl: env.apiUrl, ...(fetchImpl && { fetch: fetchImpl }) });
  client.use(networkErrors);
  return client;
}

export type ApiClient = ReturnType<typeof createApiClient>;

export const api = createApiClient();
