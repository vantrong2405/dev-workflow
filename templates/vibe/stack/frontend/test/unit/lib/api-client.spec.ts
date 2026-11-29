import { ApiError, createApiClient, unwrap } from '@/lib/api-client';

const json = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' }, ...init });

describe('unwrap', () => {
  it('returns data when present', () => {
    expect(unwrap({ data: { id: 1 }, response: new Response() })).toEqual({ id: 1 });
  });

  it('throws an ApiError built from the problem details', () => {
    const problem = { type: 'about:blank', title: 'Not Found', status: 404, detail: 'Order 9 not found' };
    expect(() => unwrap({ error: problem, response: new Response(null, { status: 404 }) })).toThrow(
      expect.objectContaining({ name: 'ApiError', status: 404, title: 'Not Found', detail: 'Order 9 not found' }),
    );
  });

  it('falls back to the HTTP status when the body is empty', () => {
    expect(() => unwrap({ response: new Response(null, { status: 500 }) })).toThrow(expect.objectContaining({ status: 500 }));
  });
});

describe('createApiClient', () => {
  it('turns a network failure into an ApiError with status 0', async () => {
    const client = createApiClient(() => Promise.reject(new TypeError('fetch failed')));
    await expect(client.GET('/api/v1/orders', {})).rejects.toBeInstanceOf(ApiError);
    await expect(client.GET('/api/v1/orders', {})).rejects.toMatchObject({ status: 0 });
  });

  it('calls the base URL with the typed path', async () => {
    const calls: string[] = [];
    const client = createApiClient(async request => {
      calls.push(new Request(request).url);
      return json({ data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } });
    });
    const result = await client.GET('/api/v1/orders', { params: { query: { page: 2 } } });
    expect(result.data?.data).toEqual([]);
    expect(calls[0]).toBe('http://localhost:3001/api/v1/orders?page=2');
  });
});
