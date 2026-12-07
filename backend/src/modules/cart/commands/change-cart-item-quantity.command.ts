import { HttpStatus } from '@nestjs/common';
import { Command, CommandHandler } from '@nestjs/cqrs';
import type { ICommandHandler } from '@nestjs/cqrs';
import { isUUID } from 'class-validator';
import { ApiException } from '../../../infrastructure/http/api.exception.js';
import { CartReaderService } from '../cart-reader.service.js';
import { insufficientStockException, productNotFoundException } from '../cart.exception.js';
import type { CartResponse } from '../dto/cart.dto.js';
import { CartProductsMongoRepository } from '../repositories/mongo/cart-products-mongodb.repository.js';
import { CartRedisRepository } from '../repositories/redis/cart-redis.repository.js';

/** Replaces the quantity of an item already in the cart. A malformed product id is a missing product. */
export class ChangeCartItemQuantityCommand extends Command<CartResponse> {
  constructor(
    readonly userId: string,
    readonly productId: string,
    readonly quantity: number,
  ) {
    super();
  }
}

@CommandHandler(ChangeCartItemQuantityCommand)
export class ChangeCartItemQuantityHandler implements ICommandHandler<ChangeCartItemQuantityCommand> {
  constructor(
    private readonly carts: CartRedisRepository,
    private readonly products: CartProductsMongoRepository,
    private readonly cartReader: CartReaderService,
  ) {}

  async execute({ userId, productId, quantity }: ChangeCartItemQuantityCommand): Promise<CartResponse> {
    const product = isUUID(productId) ? await this.products.findActiveById(productId) : null;
    if (product === null) {
      throw productNotFoundException();
    }

    if (quantity > product.stock) {
      throw insufficientStockException(productId, quantity, product.stock);
    }

    if (!(await this.carts.setQuantity(userId, productId, quantity))) {
      throw new ApiException(HttpStatus.NOT_FOUND, { code: 'CART_ITEM_NOT_FOUND', message: 'Item not in the cart' });
    }

    return this.cartReader.read(userId);
  }
}
