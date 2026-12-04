import { Module } from '@nestjs/common';
import { RedisModule } from '../../infrastructure/redis/redis.module.js';
import { ReadModelsModule } from '../../read-models/read-models.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { CartReaderService } from './cart-reader.service.js';
import { AddCartItemHandler } from './commands/add-cart-item.command.js';
import { ChangeCartItemQuantityHandler } from './commands/change-cart-item-quantity.command.js';
import { RemoveCartItemHandler } from './commands/remove-cart-item.command.js';
import { CartController } from './controllers/cart.controller.js';
import { GetCartHandler } from './queries/get-cart.query.js';
import { CartProductsMongoRepository } from './repositories/mongo/cart-products-mongodb.repository.js';
import { CartRedisRepository } from './repositories/redis/cart-redis.repository.js';

@Module({
  imports: [RedisModule, ReadModelsModule, AuthModule],
  controllers: [CartController],
  providers: [
    GetCartHandler,
    AddCartItemHandler,
    ChangeCartItemQuantityHandler,
    RemoveCartItemHandler,
    CartReaderService,
    CartRedisRepository,
    CartProductsMongoRepository,
  ],
  // Checkout reads the cart and removes the purchased items.
  exports: [CartRedisRepository],
})
export class CartModule {}
