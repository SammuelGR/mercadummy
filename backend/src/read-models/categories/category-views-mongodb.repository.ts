import { Inject, Injectable } from '@nestjs/common';
import type { Model } from 'mongoose';
import { CATEGORY_VIEW_MODEL } from './category-view.schema.js';
import type { CategoryView } from './category-view.schema.js';
import { saveView } from '../save-view.util.js';

/** Writes the `categories` view. Only the projection processes use it. */
@Injectable()
export class CategoryViewsMongoRepository {
  constructor(@Inject(CATEGORY_VIEW_MODEL) private readonly model: Model<CategoryView>) {}

  /** Creates the indexes declared in the schema; existing identical indexes are left as they are. */
  async createIndexes(): Promise<void> {
    await this.model.createIndexes();
  }

  save(view: CategoryView): Promise<void> {
    return saveView(this.model, view);
  }

  async delete(id: string): Promise<void> {
    await this.model.deleteOne({ _id: id });
  }
}
