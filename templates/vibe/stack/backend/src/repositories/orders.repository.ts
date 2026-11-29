import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import type { OrderStatus } from '../generated/prisma/client.js';

export interface NewOrder {
  name: string;
  recipient: string;
  status?: OrderStatus;
}

/** The only place that talks to the database for orders. No business rules here. */
@Injectable()
export class OrdersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findPage(skip: number, take: number) {
    return this.prisma.order.findMany({ skip, take, orderBy: { id: 'desc' } });
  }

  count() {
    return this.prisma.order.count();
  }

  findById(id: number) {
    return this.prisma.order.findUnique({ where: { id } });
  }

  create(data: NewOrder) {
    return this.prisma.order.create({ data });
  }
}
