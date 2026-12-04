import { isDeepStrictEqual } from 'node:util';
import { Inject, Injectable } from '@nestjs/common';
import type { Model } from 'mongoose';
import { PRODUCT_VIEW_MODEL, productSearchIndex } from './product-view.schema.js';
import type { ProductView } from './product-view.schema.js';
import { saveView } from '../save-view.util.js';

/** What `ensureSearchIndex` did. Creating or updating only starts the build, which `mongot` runs in the background. */
export type SearchIndexSync = 'created' | 'updated' | 'unchanged';

/** Writes the `products` view. Only the projection processes use it. */
@Injectable()
export class ProductViewsMongoRepository {
  constructor(@Inject(PRODUCT_VIEW_MODEL) private readonly model: Model<ProductView>) {}

  /** Creates the indexes declared in the schema; existing identical indexes are left as they are. */
  async createIndexes(): Promise<void> {
    await this.model.createIndexes();
  }

  /**
   * Creates the search index when it is missing and updates it when its definition differs. Safe to repeat,
   * unlike `createSearchIndex`, which fails when the name exists. The collection is created first because
   * the schema disables `autoCreate` and no product may have been projected yet.
   */
  async ensureSearchIndex(): Promise<SearchIndexSync> {
    const { name, definition } = productSearchIndex;

    await this.model.createCollection();
    // Mongoose's `listSearchIndexes` takes no index name, so the filter is applied here.
    const existing = (await this.model.listSearchIndexes()).find((index) => index.name === name);

    if (existing === undefined) {
      await this.model.createSearchIndex({ name, definition });
      return 'created';
    }
    if (!isDeepStrictEqual(existing.latestDefinition, definition)) {
      await this.model.updateSearchIndex(name, definition);
      return 'updated';
    }
    return 'unchanged';
  }

  save(view: ProductView): Promise<void> {
    return saveView(this.model, view);
  }

  async delete(id: string): Promise<void> {
    await this.model.deleteOne({ _id: id });
  }
}
