import { apiFetch } from './api';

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
