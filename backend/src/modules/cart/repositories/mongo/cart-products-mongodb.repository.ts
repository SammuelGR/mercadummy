import { Inject, Injectable } from '@nestjs/common';
import type { Model } from 'mongoose';
import { PRODUCT_VIEW_MODEL } from '../../../../read-models/products/product-view.schema.js';
import type { ProductView } from '../../../../read-models/products/product-view.schema.js';

/** Fields of the product view used by the cart. */
export type CartProductView = Pick<ProductView, '_id' | 'title' | 'thumbnail' | 'price' | 'stock' | 'isActive'>;

const cartProductProjection = { title: 1, thumbnail: 1, price: 1, stock: 1, isActive: 1 } as const;

/** Reads the products of the cart from the `products` view. The stock may lag behind PostgreSQL. */
@Injectable()
export class CartProductsMongoRepository {
  constructor(@Inject(PRODUCT_VIEW_MODEL) private readonly products: Model<ProductView>) {}

  findActiveById(id: string): Promise<CartProductView | null> {
    return this.products.findOne({ _id: id, isActive: true }, cartProductProjection).lean<CartProductView>().exec();
  }

  /** Products with the given ids in a single query, inactive ones included. */
  findByIds(ids: string[]): Promise<CartProductView[]> {
    if (ids.length === 0) {
      return Promise.resolve([]);
    }

    return this.products
      .find({ _id: { $in: ids } }, cartProductProjection)
      .lean<CartProductView[]>()
      .exec();
  }
}
