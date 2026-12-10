import { Command, CommandHandler } from '@nestjs/cqrs';
import type { ICommandHandler } from '@nestjs/cqrs';
import { CartReaderService } from '../cart-reader.service.js';
import type { CartResponse } from '../dto/cart.dto.js';
import { CartRedisRepository } from '../repositories/redis/cart-redis.repository.js';

/** Removes an item, even if its product is unavailable. Removing a missing item is not an error. */
export class RemoveCartItemCommand extends Command<CartResponse> {
  constructor(
    readonly userId: string,
    readonly productId: string,
  ) {
    super();
  }
}

@CommandHandler(RemoveCartItemCommand)
export class RemoveCartItemHandler implements ICommandHandler<RemoveCartItemCommand> {
  constructor(
    private readonly carts: CartRedisRepository,
    private readonly cartReader: CartReaderService,
  ) {}

  async execute({ userId, productId }: RemoveCartItemCommand): Promise<CartResponse> {
    await this.carts.remove(userId, productId);
    return this.cartReader.read(userId);
  }
}
