import { Query, QueryHandler } from '@nestjs/cqrs';
import type { IQueryHandler } from '@nestjs/cqrs';
import type { OrderListResponse } from '../dto/orders.dto.js';
import { toOrderResponse } from '../mappers/order-responses.mapper.js';
import { OrdersMongoRepository } from '../repositories/mongo/orders-mongodb.repository.js';

/** Order history of the session user, without pagination. */
export class ListMyOrdersQuery extends Query<OrderListResponse> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(ListMyOrdersQuery)
export class ListMyOrdersHandler implements IQueryHandler<ListMyOrdersQuery> {
  constructor(private readonly orders: OrdersMongoRepository) {}

  async execute(query: ListMyOrdersQuery): Promise<OrderListResponse> {
    const views = await this.orders.findByUser(query.userId);
    return { items: views.map(toOrderResponse) };
  }
}
