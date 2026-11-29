import { ApiProperty } from '@nestjs/swagger';

export const ORDER_STATUSES = ['pending', 'processing', 'delivered'] as const;
export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export class OrderResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Đơn hàng 1' })
  name!: string;

  @ApiProperty({ example: 'Nguyễn Văn A' })
  recipient!: string;

  @ApiProperty({ enum: ORDER_STATUSES })
  status!: OrderStatusValue;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ format: 'date-time' })
  updatedAt!: string;
}

export class PaginationMetaDto {
  @ApiProperty({ example: 1 }) page!: number;
  @ApiProperty({ example: 20 }) limit!: number;
  @ApiProperty({ example: 42 }) total!: number;
  @ApiProperty({ example: 3 }) totalPages!: number;
}

export class OrderListResponseDto {
  @ApiProperty({ type: [OrderResponseDto] })
  data!: OrderResponseDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta!: PaginationMetaDto;
}
