import { z } from 'zod';

export const createOrderSchema = z.object({
  recipient: z.string().trim().min(1, 'Nhập tên người nhận'),
  note: z.string().trim().optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
