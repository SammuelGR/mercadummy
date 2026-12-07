import type { Types } from 'mongoose';
import type { OrderView } from '../../../read-models/orders/order-view.schema.js';
import type { OrderResponse } from '../dto/orders.dto.js';

export function toOrderResponse(view: OrderView): OrderResponse {
  return {
    id: view._id,
    orderNumber: view.orderNumber,
    status: view.status,
    createdAt: view.createdAt.toISOString(),
    totalQuantity: view.totalQuantity,
    total: toMoney(view.total),
    items: view.items.map((item) => ({
      productId: item.productId,
      title: item.title,
      thumbnail: item.thumbnail,
      price: toMoney(item.price),
      quantity: item.quantity,
    })),
  };
}

/** The views store money as Decimal128 with 2 decimal places; the API returns it as a number. */
function toMoney(value: Types.Decimal128): number {
  return Number(value.toString());
}
