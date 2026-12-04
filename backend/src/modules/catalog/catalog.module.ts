import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { ReadModelsModule } from '../../read-models/read-models.module.js';
import { PostgresModule } from '../../infrastructure/postgres/postgres.module.js';
import { CatalogAdminController } from './controllers/catalog-admin.controller.js';
import { CatalogController } from './controllers/catalog.controller.js';
import { CreateCategoryHandler } from './commands/create-category.command.js';
import { CreateProductHandler } from './commands/create-product.command.js';
import { GetProductHandler } from './queries/get-product.query.js';
import { ListCategoriesHandler } from './queries/list-categories.query.js';
import { ListProductsHandler } from './queries/list-products.query.js';
import { CategoriesMongoRepository } from './repositories/mongo/categories-mongodb.repository.js';
import { CategoriesPostgresRepository } from './repositories/postgres/categories-postgres.repository.js';
import { ProductSearchMongoRepository } from './repositories/mongo/product-search-mongodb.repository.js';
import { ProductsMongoRepository } from './repositories/mongo/products-mongodb.repository.js';
import { ProductsPostgresRepository } from './repositories/postgres/products-postgres.repository.js';

@Module({
  imports: [PostgresModule, ReadModelsModule, AuthModule],
  controllers: [CatalogController, CatalogAdminController],
  providers: [
    CreateCategoryHandler,
    CreateProductHandler,
    ListCategoriesHandler,
    ListProductsHandler,
    GetProductHandler,
    CategoriesPostgresRepository,
    ProductsPostgresRepository,
    CategoriesMongoRepository,
    ProductsMongoRepository,
    ProductSearchMongoRepository,
  ],
})
export class CatalogModule {}
