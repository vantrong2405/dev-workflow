import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  recipient!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
