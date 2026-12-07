import { Inject, Injectable } from '@nestjs/common';
import { REDIS_CLIENT } from '../../../../infrastructure/redis/redis.module.js';
import type { RedisClient } from '../../../../infrastructure/redis/redis.module.js';
import { cartAddScript, cartCheckoutCleanupScript, cartSetScript } from './cart-lua.script.js';

/** Expiration of the cart, renewed by every write operation: 7 days. */
export const CART_TTL_SECONDS = 604_800;

/** A product of the cart and its quantity, as stored in Redis. */
export interface CartEntry {
  productId: string;
  quantity: number;
}

/** Result of `add`: the new quantity, or the current one when the addition would exceed the stock. */
export type CartAddResult = { added: true; quantity: number } | { added: false; currentQuantity: number };

const quantityPattern = /^[1-9]\d*$/;

function cartKey(userId: string): string {
  return `cart:${userId}`;
}

/** The cart of a user in Redis: a hash of product id to quantity. An empty cart is a missing key. */
@Injectable()
export class CartRedisRepository {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: RedisClient) {}

  /** Reads the cart without renewing its expiration. Fields with a malformed quantity are ignored. */
  async findEntries(userId: string): Promise<CartEntry[]> {
    const fields: Record<string, string> = await this.redis.hGetAll(cartKey(userId));

    return Object.entries(fields)
      .filter(([, quantity]) => quantityPattern.test(quantity))
      .map(([productId, quantity]) => ({ productId, quantity: Number(quantity) }));
  }

  /** Adds to the current quantity, unless the result would exceed `stock`. */
  async add(userId: string, productId: string, quantity: number, stock: number): Promise<CartAddResult> {
    const reply = await this.redis.eval(cartAddScript, {
      keys: [cartKey(userId)],
      arguments: [productId, String(quantity), String(stock), String(CART_TTL_SECONDS)],
    });

    if (!Array.isArray(reply) || typeof reply[0] !== 'number' || typeof reply[1] !== 'number') {
      throw new Error('Unexpected reply from the cart-add script.');
    }

    return reply[0] === 1 ? { added: true, quantity: reply[1] } : { added: false, currentQuantity: reply[1] };
  }

  /** Replaces the quantity of an item. Returns false when the item is not in the cart. */
  async setQuantity(userId: string, productId: string, quantity: number): Promise<boolean> {
    const reply = await this.redis.eval(cartSetScript, {
      keys: [cartKey(userId)],
      arguments: [productId, String(quantity), String(CART_TTL_SECONDS)],
    });

    return reply === 1;
  }

  /** Removes an item; removing a missing item is not an error. */
  async remove(userId: string, productId: string): Promise<void> {
    const key = cartKey(userId);
    await this.redis.multi().hDel(key, productId).expire(key, CART_TTL_SECONDS).exec();
  }

  /** After checkout, removes the purchased items whose quantity did not change in the meantime. */
  async removePurchased(userId: string, purchased: CartEntry[]): Promise<void> {
    if (purchased.length === 0) {
      return;
    }

    await this.redis.eval(cartCheckoutCleanupScript, {
      keys: [cartKey(userId)],
      arguments: purchased.flatMap(({ productId, quantity }) => [productId, String(quantity)]),
    });
  }
}
