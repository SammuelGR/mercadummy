import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { HttpModule } from '../../infrastructure/http/http.module.js';
import { MongoModule } from '../../infrastructure/mongodb/mongo.module.js';
import { PostgresModule } from '../../infrastructure/postgres/postgres.module.js';
import { RedisModule } from '../../infrastructure/redis/redis.module.js';
import { AuthModule } from '../../modules/auth/auth.module.js';
import { CartModule } from '../../modules/cart/cart.module.js';
import { CatalogModule } from '../../modules/catalog/catalog.module.js';
import { OrdersModule } from '../../modules/orders/orders.module.js';

/** Root module of the API process. */
@Module({
  imports: [
    CqrsModule.forRoot(),
    HttpModule,
    PostgresModule,
    MongoModule,
    RedisModule,
    AuthModule,
    CatalogModule,
    CartModule,
    OrdersModule,
  ],
})
export class ApiModule {}
