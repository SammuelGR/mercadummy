import type { Cart } from '@/types/cart';

import { apiFetch } from './api';

export type AddCartItemPayload = {
  productId: string;
  quantity: number;
};

export type UpdateCartItemQuantityPayload = {
  productId: string;
  quantity: number;
};

export function getCart(signal?: AbortSignal): Promise<Cart> {
  return apiFetch<Cart>('/cart', { signal });
}

export function addCartItem(payload: AddCartItemPayload): Promise<Cart> {
  return apiFetch<Cart>('/cart/items', {
    method: 'POST',
    body: payload,
  });
}

export function updateCartItemQuantity({ productId, quantity }: UpdateCartItemQuantityPayload): Promise<Cart> {
  return apiFetch<Cart>(`/cart/items/${encodeURIComponent(productId)}`, {
    method: 'PUT',
    body: { quantity },
  });
}

export function removeCartItem(productId: string): Promise<Cart> {
  return apiFetch<Cart>(`/cart/items/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  });
}
