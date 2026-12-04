import { HttpStatus, Logger } from '@nestjs/common';
import { Command, CommandHandler } from '@nestjs/cqrs';
import type { ICommandHandler } from '@nestjs/cqrs';
import { isUUID } from 'class-validator';
import { ApiException } from '../../../infrastructure/http/api.exception.js';
import type { ApiStockError } from '../../../infrastructure/http/api.exception.js';
import { Prisma, PrismaClient } from '../../../infrastructure/postgres/generated/client.js';
import { appendOutboxEvent } from '../../../read-models/outbox/outbox-events-postgres.repository.js';
import { CartRedisRepository } from '../../cart/repositories/redis/cart-redis.repository.js';
import type { CartEntry } from '../../cart/repositories/redis/cart-redis.repository.js';
import type { PlacedOrderResponse } from '../dto/orders.dto.js';
import { CheckoutProductsPostgresRepository } from '../repositories/postgres/checkout-products-postgres.repository.js';
import type { CheckoutProductRow } from '../repositories/postgres/checkout-products-postgres.repository.js';
import { OrdersPostgresRepository } from '../repositories/postgres/orders-postgres.repository.js';
import type { ExistingOrder, NewOrder, NewOrderItem } from '../repositories/postgres/orders-postgres.repository.js';

/** Result of checkout: `created` is false when the idempotency key already had an order. */
export interface PlaceOrderResult {
  order: PlacedOrderResponse;
  created: boolean;
}

/**
 * Purchases the cart of the user. Stock and prices come from PostgreSQL; the order charges the full price.
 * The same idempotency key always yields the same order.
 */
export class PlaceOrderCommand extends Command<PlaceOrderResult> {
  constructor(
    readonly userId: string,
    readonly idempotencyKey: string,
  ) {
    super();
  }
}

@CommandHandler(PlaceOrderCommand)
export class PlaceOrderHandler implements ICommandHandler<PlaceOrderCommand> {
  private readonly logger = new Logger(PlaceOrderHandler.name);

  constructor(
    private readonly prisma: PrismaClient,
    private readonly orders: OrdersPostgresRepository,
    private readonly products: CheckoutProductsPostgresRepository,
    private readonly carts: CartRedisRepository,
  ) {}

  async execute({ userId, idempotencyKey }: PlaceOrderCommand): Promise<PlaceOrderResult> {
    // Looked up before reading the cart: on a retry, the cart may already be empty.
    const existing = await this.orders.findByIdempotencyKey(this.prisma, userId, idempotencyKey);
    if (existing !== null) {
      return this.returnExisting(userId, existing);
    }

    const entries = await this.carts.findEntries(userId);
    if (entries.length === 0) {
      throw new ApiException(HttpStatus.CONFLICT, { code: 'CART_EMPTY', message: 'The cart is empty' });
    }

    let order: PlacedOrderResponse;
    try {
      order = await this.prisma.$transaction((transaction) =>
        this.placeOrder(transaction, userId, idempotencyKey, entries),
      );
    } catch (error) {
      // A concurrent request with the same key may have created the order: it fails here on the duplicate
      // key or on the stock it already took.
      const concurrent = await this.orders.findByIdempotencyKey(this.prisma, userId, idempotencyKey);
      if (concurrent === null) {
        throw error;
      }
      return this.returnExisting(userId, concurrent);
    }

    await this.cleanUpCart(userId, entries);
    return { order, created: true };
  }

  private async placeOrder(
    transaction: Prisma.TransactionClient,
    userId: string,
    idempotencyKey: string,
    entries: CartEntry[],
  ): Promise<PlacedOrderResponse> {
    // A field that is not a UUID cannot be a product; it is reported as unavailable.
    const productIds = entries.map(({ productId }) => productId).filter((id) => isUUID(id));
    const products = await this.products.lockForCheckout(transaction, productIds);
    const productsById = new Map(products.map((product) => [product.id, product]));

    const purchases = toPurchases(entries, productsById);

    for (const { product, quantity } of purchases) {
      await this.products.decreaseStock(transaction, product.id, quantity);
      await appendOutboxEvent(transaction, {
        aggregateType: 'PRODUCT',
        aggregateId: product.id,
        eventType: 'ProductStockChanged',
      });
    }

    const items = purchases.map(({ product, quantity }) => toOrderItem(product, quantity));

    const placed = await this.orders.create(transaction, toNewOrder(userId, idempotencyKey, items));
    await appendOutboxEvent(transaction, { aggregateType: 'ORDER', aggregateId: placed.id, eventType: 'OrderPlaced' });

    return { orderId: placed.id, orderNumber: placed.orderNumber };
  }

  private async returnExisting(userId: string, existing: ExistingOrder): Promise<PlaceOrderResult> {
    await this.cleanUpCart(userId, existing.items);
    return { order: { orderId: existing.id, orderNumber: existing.orderNumber }, created: false };
  }

  /** The order stays valid when the cleanup fails: the purchased items may remain in the cart. */
  private async cleanUpCart(userId: string, purchased: CartEntry[]): Promise<void> {
    try {
      await this.carts.removePurchased(userId, purchased);
    } catch (error) {
      this.logger.error(
        'Could not remove the purchased items from the cart.',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}

interface Purchase {
  product: CheckoutProductRow;
  quantity: number;
}

/**
 * Pairs each cart entry with its locked product. Rejects the purchase when any item has a problem, listing all
 * of them: an unavailable product (missing or inactive) has `available` 0 and makes the code
 * `PRODUCT_UNAVAILABLE`; otherwise the code is `INSUFFICIENT_STOCK`.
 */
function toPurchases(entries: CartEntry[], productsById: Map<string, CheckoutProductRow>): Purchase[] {
  const purchases: Purchase[] = [];
  const problems: ApiStockError[] = [];
  let anyUnavailable = false;

  for (const { productId, quantity } of entries) {
    const product = productsById.get(productId);

    if (product?.is_active !== true) {
      anyUnavailable = true;
      problems.push({ productId, requested: quantity, available: 0 });
    } else if (quantity > product.stock) {
      problems.push({ productId, requested: quantity, available: product.stock });
    } else {
      purchases.push({ product, quantity });
    }
  }

  if (problems.length === 0) {
    return purchases;
  }

  throw new ApiException(
    HttpStatus.CONFLICT,
    anyUnavailable
      ? { code: 'PRODUCT_UNAVAILABLE', message: 'Some products are unavailable', items: problems }
      : { code: 'INSUFFICIENT_STOCK', message: 'Insufficient stock', items: problems },
  );
}

/** Copies the product at purchase time. `total = price × quantity`; the discounted total rounds half up. */
function toOrderItem(product: CheckoutProductRow, quantity: number): NewOrderItem {
  const price = new Prisma.Decimal(product.price);
  const discountPercentage = new Prisma.Decimal(product.discount_percentage);
  const total = price.times(quantity);
  const discountedTotal = total
    .times(new Prisma.Decimal(100).minus(discountPercentage))
    .dividedBy(100)
    .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

  return {
    productId: product.id,
    title: product.title,
    thumbnail: product.thumbnail,
    price,
    discountPercentage,
    quantity,
    total,
    discountedTotal,
  };
}

/** Order totals are the sums of the items. */
function toNewOrder(userId: string, idempotencyKey: string, items: NewOrderItem[]): NewOrder {
  return {
    userId,
    idempotencyKey,
    total: items.reduce((sum, item) => sum.plus(item.total), new Prisma.Decimal(0)),
    discountedTotal: items.reduce((sum, item) => sum.plus(item.discountedTotal), new Prisma.Decimal(0)),
    totalProducts: items.length,
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
    items,
  };
}
