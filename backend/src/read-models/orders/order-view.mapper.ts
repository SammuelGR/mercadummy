import { Types } from 'mongoose';
import type { OrderRow } from './order-rows-postgres.repository.js';
import type { OrderView } from './order-view.schema.js';

export function toOrderView(row: OrderRow): OrderView {
  return {
    _id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    status: row.status,
    createdAt: row.created_at,
    totalQuantity: row.total_quantity,
    total: new Types.Decimal128(row.total),
    items: row.items.map((item) => ({
      productId: item.productId,
      title: item.title,
      thumbnail: item.thumbnail,
      price: new Types.Decimal128(item.price),
      quantity: item.quantity,
    })),
    version: row.version,
  };
}
