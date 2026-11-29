import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class FieldErrorDto {
  @ApiProperty({ example: 'recipient' }) field!: string;
  @ApiProperty({ example: 'recipient should not be empty' }) message!: string;
}

/** Documents the error body every endpoint can return (RFC 9457). Built at runtime by ProblemDetailsFilter. */
export class ProblemDetailsDto {
  @ApiProperty({ example: 'about:blank' }) type!: string;
  @ApiProperty({ example: 'Not Found' }) title!: string;
  @ApiProperty({ example: 404 }) status!: number;
  @ApiPropertyOptional({ example: 'Order 9 was not found.' }) detail?: string;
  @ApiProperty({ example: '/api/v1/orders/9' }) instance!: string;
  @ApiPropertyOptional({ type: [FieldErrorDto] }) errors?: FieldErrorDto[];
}
