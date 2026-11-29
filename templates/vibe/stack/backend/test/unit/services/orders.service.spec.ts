import { NotFoundException } from '@nestjs/common';
import { OrdersRepository } from '@/repositories/orders.repository.js';
import { OrdersService } from '@/services/orders.service.js';
import { buildOrder } from '../../factories/order.factory.js';

describe('OrdersService', () => {
  const repository = {
    findPage: vi.fn(),
    count: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
  };
  let service: OrdersService;

  beforeEach(() => {
    vi.resetAllMocks();
    service = new OrdersService(repository as unknown as OrdersRepository);
  });

  it('lists orders with pagination meta', async () => {
    repository.findPage.mockResolvedValue([buildOrder()]);
    repository.count.mockResolvedValue(21);

    const result = await service.list({ page: 2, limit: 20 });

    expect(repository.findPage).toHaveBeenCalledWith(20, 20);
    expect(result.meta).toEqual({ page: 2, limit: 20, total: 21, totalPages: 2 });
    expect(result.data[0]).toMatchObject({ id: 1, createdAt: '2026-11-27T10:00:00.000Z' });
  });

  it('throws NotFoundException when the order does not exist', async () => {
    repository.findById.mockResolvedValue(null);
    await expect(service.get(99)).rejects.toBeInstanceOf(NotFoundException);
  });

  // POC-HARDCODE: replace this test with the business rules once the POC is approved.
  it('POC: ignores the body and numbers orders by how many exist', async () => {
    repository.count.mockResolvedValue(1);
    repository.create.mockResolvedValue(buildOrder({ id: 2, name: 'Đơn hàng 2' }));

    const result = await service.create({ recipient: 'ignored' });

    expect(repository.create).toHaveBeenCalledWith({ name: 'Đơn hàng 2', recipient: 'Nguyễn Văn A' });
    expect(result.name).toBe('Đơn hàng 2');
  });
});
