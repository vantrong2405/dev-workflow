import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Query, Res } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import {
  CreateOrderDto,
  ListOrdersQueryDto,
  OrderListResponseDto,
  OrderResponseDto,
  ProblemDetailsDto,
} from '../dtos/index.js';
import { OrdersService } from '../services/orders.service.js';

/** HTTP only: read the request, call the service, shape the response. */
@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  @ApiOkResponse({ type: OrderListResponseDto })
  @ApiUnprocessableEntityResponse({ type: ProblemDetailsDto })
  index(@Query() query: ListOrdersQueryDto) {
    return this.orders.list(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: OrderResponseDto })
  @ApiBadRequestResponse({ type: ProblemDetailsDto })
  @ApiNotFoundResponse({ type: ProblemDetailsDto })
  show(@Param('id', ParseIntPipe) id: number) {
    return this.orders.get(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: OrderResponseDto })
  @ApiUnprocessableEntityResponse({ type: ProblemDetailsDto })
  async create(@Body() dto: CreateOrderDto, @Res({ passthrough: true }) res: Response) {
    const order = await this.orders.create(dto);
    res.setHeader('Location', `/api/v1/orders/${order.id}`);
    return order;
  }
}
