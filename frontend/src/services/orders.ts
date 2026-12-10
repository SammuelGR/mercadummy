import type { Order } from '@/types/order';

import { apiFetch } from './api';
import type { ListResponse } from './api';

export type CreateOrderResponse = {
  orderId: string;
  orderNumber: number;
};

export function createOrder(idempotencyKey: string): Promise<CreateOrderResponse> {
  return apiFetch<CreateOrderResponse>('/orders', {
    method: 'POST',
    body: { idempotencyKey },
  });
}

export function getOrders(signal?: AbortSignal): Promise<ListResponse<Order>> {
  return apiFetch<ListResponse<Order>>('/orders', { signal });
}
