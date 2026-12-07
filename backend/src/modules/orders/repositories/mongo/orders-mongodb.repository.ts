import { Inject, Injectable } from '@nestjs/common';
import type { Model } from 'mongoose';
import { ORDER_VIEW_MODEL } from '../../../../read-models/orders/order-view.schema.js';
import type { OrderView } from '../../../../read-models/orders/order-view.schema.js';

/** Reads the `orders` view. A new order appears after the projection. */
@Injectable()
export class OrdersMongoRepository {
  constructor(@Inject(ORDER_VIEW_MODEL) private readonly orders: Model<OrderView>) {}

  /** Orders of a user, most recent first. Served by the `by_user` index. */
  findByUser(userId: string): Promise<OrderView[]> {
    return this.orders.find({ userId }).sort({ createdAt: -1, _id: -1 }).lean<OrderView[]>().exec();
  }
}
