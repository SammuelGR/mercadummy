import { Module } from '@nestjs/common';
import { MongoModule } from '../infrastructure/mongodb/mongo.module.js';
import { CATEGORY_VIEW_MODEL, categoryViewModelProvider } from './categories/category-view.schema.js';
import { ORDER_VIEW_MODEL, orderViewModelProvider } from './orders/order-view.schema.js';
import { PRODUCT_VIEW_MODEL, productViewModelProvider } from './products/product-view.schema.js';

/**
 * Mongoose models of the MongoDB views. The business modules import it to query the views; `ProjectionModule`
 * imports it to write them.
 */
@Module({
  imports: [MongoModule],
  providers: [categoryViewModelProvider, productViewModelProvider, orderViewModelProvider],
  exports: [CATEGORY_VIEW_MODEL, PRODUCT_VIEW_MODEL, ORDER_VIEW_MODEL],
})
export class ReadModelsModule {}
