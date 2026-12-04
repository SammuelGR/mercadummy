import { Inject, Injectable } from '@nestjs/common';
import type { Model } from 'mongoose';
import { CATEGORY_VIEW_MODEL } from '../../../../read-models/categories/category-view.schema.js';
import type { CategoryView } from '../../../../read-models/categories/category-view.schema.js';

/** Reads the `categories` view. */
@Injectable()
export class CategoriesMongoRepository {
  constructor(@Inject(CATEGORY_VIEW_MODEL) private readonly categories: Model<CategoryView>) {}

  findAllSortedByName(): Promise<CategoryView[]> {
    return this.categories.find().sort({ name: 1 }).lean<CategoryView[]>().exec();
  }
}
