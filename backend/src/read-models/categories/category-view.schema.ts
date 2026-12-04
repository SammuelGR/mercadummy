import type { FactoryProvider } from '@nestjs/common';
import { Schema } from 'mongoose';
import type { Connection, Model } from 'mongoose';
import { MONGODB_CONNECTION } from '../../infrastructure/mongodb/mongo.module.js';

export interface CategoryView {
  _id: string;
  slug: string;
  name: string;
  version: number;
}

export const CATEGORY_VIEW_COLLECTION = 'categories';

export const categoryViewSchema = new Schema(
  {
    _id: String,
    slug: String,
    name: String,
    version: Number,
  },
  { versionKey: false, autoIndex: false, autoCreate: false },
);

categoryViewSchema.index({ slug: 1 }, { name: 'slug_unique', unique: true });

export const CATEGORY_VIEW_MODEL = Symbol('CATEGORY_VIEW_MODEL');

/** Registered once per connection by `ReadModelsModule`: registering the same name twice throws. */
export const categoryViewModelProvider: FactoryProvider<Model<CategoryView>> = {
  provide: CATEGORY_VIEW_MODEL,
  inject: [MONGODB_CONNECTION],
  useFactory: (connection: Connection) =>
    connection.model<CategoryView>('CategoryView', categoryViewSchema, CATEGORY_VIEW_COLLECTION),
};
