import { Injectable } from '@nestjs/common';
import type { CartResponse } from './dto/cart.dto.js';
import { toCartResponse } from './mappers/cart-response.mapper.js';
import { CartProductsMongoRepository } from './repositories/mongo/cart-products-mongodb.repository.js';
import { CartRedisRepository } from './repositories/redis/cart-redis.repository.js';

/** Reads the full cart, the response of every cart route. Reading never changes the cart. */
@Injectable()
export class CartReaderService {
  constructor(
    private readonly carts: CartRedisRepository,
    private readonly products: CartProductsMongoRepository,
  ) {}

  async read(userId: string): Promise<CartResponse> {
    const entries = await this.carts.findEntries(userId);
    const products = await this.products.findByIds(entries.map(({ productId }) => productId));
    return toCartResponse(entries, products);
  }
}
