import { api, unwrap, type ApiClient } from '@/lib/api-client';
import type { CreateOrderInput } from '@/schemas/orders.schema';

/** The only place that knows the /orders URLs. Components reach it through hooks/. */
export function createOrdersService(client: ApiClient) {
  return {
    list: async (params: { page?: number; limit?: number } = {}) =>
      unwrap(await client.GET('/api/v1/orders', { params: { query: params } })),

    get: async (id: number) => unwrap(await client.GET('/api/v1/orders/{id}', { params: { path: { id } } })),

    create: async (input: CreateOrderInput) =>
      unwrap(await client.POST('/api/v1/orders', { body: { recipient: input.recipient, ...(input.note && { note: input.note }) } })),
  };
}

export const ordersService = createOrdersService(api);
