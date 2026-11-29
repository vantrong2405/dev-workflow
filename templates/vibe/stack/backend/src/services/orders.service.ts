import { Injectable, NotFoundException } from '@nestjs/common';
import { toPageMeta, toSkipTake } from '../common/utils/pagination.js';
import type { CreateOrderDto, ListOrdersQueryDto, OrderListResponseDto, OrderResponseDto } from '../dtos/index.js';
import { OrdersRepository } from '../repositories/orders.repository.js';

type OrderRecord = NonNullable<Awaited<ReturnType<OrdersRepository['findById']>>>;

export function toOrderResponse(order: OrderRecord): OrderResponseDto {
  return {
    id: order.id,
    name: order.name,
    recipient: order.recipient,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

/** Business rules for orders. Keep HTTP details out of here and database calls in the repository. */
@Injectable()
export class OrdersService {
  constructor(private readonly orders: OrdersRepository) {}

  async list(query: ListOrdersQueryDto): Promise<OrderListResponseDto> {
    const { skip, take } = toSkipTake(query);
    const [rows, total] = await Promise.all([this.orders.findPage(skip, take), this.orders.count()]);
    return { data: rows.map(toOrderResponse), meta: toPageMeta(query, total) };
  }

  async get(id: number): Promise<OrderResponseDto> {
    const order = await this.orders.findById(id);
    if (!order) throw new NotFoundException(`Order ${id} was not found.`);
    return toOrderResponse(order);
  }

  async create(_dto: CreateOrderDto): Promise<OrderResponseDto> {
    // POC-HARDCODE: the request body is ignored on purpose. Insert a fixed row so the frontend can
    // be tested against a real database. Replace with the real rules once the POC is approved.
    const next = (await this.orders.count()) + 1;
    const order = await this.orders.create({ name: `Đơn hàng ${next}`, recipient: 'Nguyễn Văn A' });
    return toOrderResponse(order);
  }
}
