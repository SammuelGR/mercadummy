import { Body, Controller, Get, HttpStatus, Post, Res, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import type { Response } from 'express';
import { CurrentSession } from '../../auth/current-session.decorator.js';
import { SessionGuard } from '../../auth/session.guard.js';
import type { AuthenticatedSession } from '../../auth/session.util.js';
import { PlaceOrderCommand } from '../commands/place-order.command.js';
import { PlaceOrderDto } from '../dto/orders.dto.js';
import type { OrderListResponse, PlacedOrderResponse } from '../dto/orders.dto.js';
import { ListMyOrdersQuery } from '../queries/list-my-orders.query.js';

/** Checkout and order history of the session user. */
@Controller('orders')
@UseGuards(SessionGuard)
export class OrdersController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  /** `201` when the order is created; `200` when the idempotency key already had one. */
  @Post()
  async placeOrder(
    @CurrentSession() { session }: AuthenticatedSession,
    @Body() body: PlaceOrderDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PlacedOrderResponse> {
    const { order, created } = await this.commandBus.execute(
      new PlaceOrderCommand(session.userId, body.idempotencyKey),
    );
    response.status(created ? HttpStatus.CREATED : HttpStatus.OK);
    return order;
  }

  @Get()
  listOrders(@CurrentSession() { session }: AuthenticatedSession): Promise<OrderListResponse> {
    return this.queryBus.execute(new ListMyOrdersQuery(session.userId));
  }
}
