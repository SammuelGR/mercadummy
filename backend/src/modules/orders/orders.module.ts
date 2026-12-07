import { Module } from '@nestjs/common';
import { PostgresModule } from '../../infrastructure/postgres/postgres.module.js';
import { ReadModelsModule } from '../../read-models/read-models.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { CartModule } from '../cart/cart.module.js';
import { PlaceOrderHandler } from './commands/place-order.command.js';
import { OrdersController } from './controllers/orders.controller.js';
import { ListMyOrdersHandler } from './queries/list-my-orders.query.js';
import { OrdersMongoRepository } from './repositories/mongo/orders-mongodb.repository.js';
import { CheckoutProductsPostgresRepository } from './repositories/postgres/checkout-products-postgres.repository.js';
import { OrdersPostgresRepository } from './repositories/postgres/orders-postgres.repository.js';

@Module({
  imports: [PostgresModule, ReadModelsModule, AuthModule, CartModule],
  controllers: [OrdersController],
  providers: [
    PlaceOrderHandler,
    ListMyOrdersHandler,
    OrdersPostgresRepository,
    CheckoutProductsPostgresRepository,
    OrdersMongoRepository,
  ],
})
export class OrdersModule {}
