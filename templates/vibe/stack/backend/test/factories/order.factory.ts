import type { Order } from '@/generated/prisma/client.js';

/** Builds an order row for unit tests. Override only what the test cares about. */
export function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 1,
    name: 'Đơn hàng 1',
    recipient: 'Nguyễn Văn A',
    status: 'pending',
    createdAt: new Date('2026-11-27T10:00:00.000Z'),
    updatedAt: new Date('2026-11-27T10:00:00.000Z'),
    ...overrides,
  };
}
