import { Command, CommandHandler } from '@nestjs/cqrs';
import type { ICommandHandler } from '@nestjs/cqrs';
import { CartReaderService } from '../cart-reader.service.js';
import { insufficientStockException, productNotFoundException } from '../cart.exception.js';
import type { CartResponse } from '../dto/cart.dto.js';
import { CartProductsMongoRepository } from '../repositories/mongo/cart-products-mongodb.repository.js';
import { CartRedisRepository } from '../repositories/redis/cart-redis.repository.js';

/** Adds the quantity to the one already in the cart. Not idempotent. */
export class AddCartItemCommand extends Command<CartResponse> {
  constructor(
    readonly userId: string,
    readonly productId: string,
    readonly quantity: number,
  ) {
    super();
  }
}

@CommandHandler(AddCartItemCommand)
export class AddCartItemHandler implements ICommandHandler<AddCartItemCommand> {
  constructor(
    private readonly carts: CartRedisRepository,
    private readonly products: CartProductsMongoRepository,
    private readonly cartReader: CartReaderService,
  ) {}

  async execute({ userId, productId, quantity }: AddCartItemCommand): Promise<CartResponse> {
    const product = await this.products.findActiveById(productId);
    if (product === null) {
      throw productNotFoundException();
    }

    const result = await this.carts.add(userId, productId, quantity, product.stock);
    if (!result.added) {
      throw insufficientStockException(productId, result.currentQuantity + quantity, product.stock);
    }

    return this.cartReader.read(userId);
  }
}
