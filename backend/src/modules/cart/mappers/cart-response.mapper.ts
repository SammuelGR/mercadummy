import type { Types } from 'mongoose';
import type { CartMissingItemResponse, CartProductItemResponse, CartResponse } from '../dto/cart.dto.js';
import type { CartProductView } from '../repositories/mongo/cart-products-mongodb.repository.js';
import type { CartEntry } from '../repositories/redis/cart-redis.repository.js';

/**
 * Builds the cart from its Redis entries and the products found in the view. Items are sorted by `title` and
 * `productId`; items whose product was not found go last. Totals use integer cents.
 */
export function toCartResponse(entries: CartEntry[], products: CartProductView[]): CartResponse {
  const productsById = new Map(products.map((product) => [product._id, product]));
  const productItems: CartProductItemResponse[] = [];
  const missingItems: CartMissingItemResponse[] = [];
  let totalQuantity = 0;
  let totalCents = 0;

  for (const { productId, quantity } of entries) {
    totalQuantity += quantity;
    const product = productsById.get(productId);

    if (product === undefined) {
      missingItems.push({ productId, quantity, issue: 'PRODUCT_UNAVAILABLE' });
      continue;
    }

    const priceCents = toCents(product.price);
    const item: CartProductItemResponse = {
      productId,
      title: product.title,
      thumbnail: product.thumbnail,
      price: priceCents / 100,
      quantity,
      stock: product.stock,
    };

    if (!product.isActive) {
      item.issue = 'PRODUCT_UNAVAILABLE';
    } else {
      if (quantity > product.stock) {
        item.issue = 'INSUFFICIENT_STOCK';
      }
      totalCents += priceCents * quantity;
    }

    productItems.push(item);
  }

  productItems.sort((a, b) => compareText(a.title, b.title) || compareText(a.productId, b.productId));
  missingItems.sort((a, b) => compareText(a.productId, b.productId));

  return { items: [...productItems, ...missingItems], totalQuantity, total: totalCents / 100 };
}

/** The views store money as Decimal128 with up to 2 decimal places. */
function toCents(value: Types.Decimal128): number {
  return Math.round(Number(value.toString()) * 100);
}

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
