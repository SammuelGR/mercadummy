import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../infrastructure/postgres/generated/client.js';

export interface NewOrderItem {
  productId: string;
  title: string;
  thumbnail: string;
  price: Prisma.Decimal;
  discountPercentage: Prisma.Decimal;
  quantity: number;
  total: Prisma.Decimal;
  discountedTotal: Prisma.Decimal;
}

export interface NewOrder {
  userId: string;
  idempotencyKey: string;
  total: Prisma.Decimal;
  discountedTotal: Prisma.Decimal;
  totalProducts: number;
  totalQuantity: number;
  items: NewOrderItem[];
}

export interface PlacedOrder {
  id: string;
  orderNumber: number;
}

/** An order found by its idempotency key, with the purchased quantities for the cart cleanup. */
export interface ExistingOrder extends PlacedOrder {
  items: { productId: string; quantity: number }[];
}

@Injectable()
export class OrdersPostgresRepository {
  findByIdempotencyKey(
    db: Prisma.TransactionClient,
    userId: string,
    idempotencyKey: string,
  ): Promise<ExistingOrder | null> {
    return db.order.findUnique({
      where: { userId_idempotencyKey: { userId, idempotencyKey } },
      select: { id: true, orderNumber: true, items: { select: { productId: true, quantity: true } } },
    });
  }

  create(transaction: Prisma.TransactionClient, order: NewOrder): Promise<PlacedOrder> {
    return transaction.order.create({
      data: {
        userId: order.userId,
        idempotencyKey: order.idempotencyKey,
        total: order.total,
        discountedTotal: order.discountedTotal,
        totalProducts: order.totalProducts,
        totalQuantity: order.totalQuantity,
        items: { create: order.items },
      },
      select: { id: true, orderNumber: true },
    });
  }
}
