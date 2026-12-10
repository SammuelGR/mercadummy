import { Module } from '@nestjs/common';
import { MongoModule } from '../infrastructure/mongodb/mongo.module.js';
import { PostgresModule } from '../infrastructure/postgres/postgres.module.js';
import { CategoryProjector } from './categories/category.projector.js';
import { CategoryRowsPostgresRepository } from './categories/category-rows-postgres.repository.js';
import { CategoryViewsMongoRepository } from './categories/category-views-mongodb.repository.js';
import { OrderProjector } from './orders/order.projector.js';
import { OrderRowsPostgresRepository } from './orders/order-rows-postgres.repository.js';
import { OrderViewsMongoRepository } from './orders/order-views-mongodb.repository.js';
import { OutboxEventsPostgresRepository } from './outbox/outbox-events-postgres.repository.js';
import { ProductProjector } from './products/product.projector.js';
import { ProductRowsPostgresRepository } from './products/product-rows-postgres.repository.js';
import { ProductViewsMongoRepository } from './products/product-views-mongodb.repository.js';
import { ProjectionRebuildService } from './projection-rebuild.service.js';
import { ProjectorService } from './projector.service.js';
import { ReadModelsModule } from './read-models.module.js';
import { ViewIndexesService } from './view-indexes.service.js';

/** Writing side of the views, shared by the outbox worker and the rebuild. The API does not import it. */
@Module({
  imports: [PostgresModule, MongoModule, ReadModelsModule],
  providers: [
    CategoryRowsPostgresRepository,
    CategoryViewsMongoRepository,
    CategoryProjector,
    ProductRowsPostgresRepository,
    ProductViewsMongoRepository,
    ProductProjector,
    OrderRowsPostgresRepository,
    OrderViewsMongoRepository,
    OrderProjector,
    ProjectorService,
    ViewIndexesService,
    OutboxEventsPostgresRepository,
    ProjectionRebuildService,
  ],
  exports: [
    ProjectorService,
    ViewIndexesService,
    OutboxEventsPostgresRepository,
    ProjectionRebuildService,
    CategoryRowsPostgresRepository,
    ProductRowsPostgresRepository,
    OrderRowsPostgresRepository,
  ],
})
export class ProjectionModule {}
