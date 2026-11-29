import { createApiClient, ApiError } from '@/lib/api-client';
import { createOrdersService } from '@/services/orders.service';

const order = { id: 1, name: 'Đơn hàng 1', recipient: 'Minh An', status: 'pending', createdAt: '2026-11-27T00:00:00.000Z', updatedAt: '2026-11-27T00:00:00.000Z' };
const reply = (status: number, body: unknown, type = 'application/json') =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': type } });

describe('ordersService', () => {
  it('list sends page and limit and returns the page', async () => {
    let url = '';
    const service = createOrdersService(createApiClient(async request => {
      url = new Request(request).url;
      return reply(200, { data: [order], meta: { page: 2, limit: 5, total: 6, totalPages: 2 } });
    }));
    const page = await service.list({ page: 2, limit: 5 });
    expect(url).toContain('/api/v1/orders?page=2&limit=5');
    expect(page.data).toHaveLength(1);
  });

  it('create posts the recipient and omits an empty note', async () => {
    let sent: unknown;
    const service = createOrdersService(createApiClient(async request => {
      sent = await new Request(request).json();
      return reply(201, order);
    }));
    await expect(service.create({ recipient: 'Minh An', note: '' })).resolves.toMatchObject({ id: 1 });
    expect(sent).toEqual({ recipient: 'Minh An' });
  });

  it('get throws an ApiError carrying the problem details on 404', async () => {
    const service = createOrdersService(createApiClient(async () =>
      reply(404, { type: 'about:blank', title: 'Not Found', status: 404, detail: 'Order 9 not found' }, 'application/problem+json')));
    await expect(service.get(9)).rejects.toMatchObject({ name: 'ApiError', status: 404, detail: 'Order 9 not found' });
    await expect(service.get(9)).rejects.toBeInstanceOf(ApiError);
  });
});
