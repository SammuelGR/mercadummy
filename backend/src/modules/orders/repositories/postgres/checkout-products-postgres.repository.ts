import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../infrastructure/postgres/generated/client.js';

/** A product locked for checkout. Money comes as text, so it never passes through a float. */
export interface CheckoutProductRow {
  id: string;
  title: string;
  thumbnail: string;
  price: string;
  discount_percentage: string;
  stock: number;
  is_active: boolean;
}

/** Products read and changed by checkout, always inside its transaction. */
@Injectable()
export class CheckoutProductsPostgresRepository {
  /**
   * Locks the products until the transaction ends, so concurrent purchases of the same product wait for each
   * other. Locking in id order avoids deadlocks between purchases of the same products.
   */
  lockForCheckout(transaction: Prisma.TransactionClient, ids: string[]): Promise<CheckoutProductRow[]> {
    return transaction.$queryRaw<CheckoutProductRow[]>`
      SELECT id, title, thumbnail, price::text AS price, discount_percentage::text AS discount_percentage,
             stock, is_active
      FROM products
      WHERE id = ANY(${ids}::uuid[])
      ORDER BY id
      FOR UPDATE
    `;
  }

  /** Decreases the stock of a locked product whose quantity was already checked. */
  async decreaseStock(transaction: Prisma.TransactionClient, id: string, quantity: number): Promise<void> {
    await transaction.product.update({
      where: { id },
      data: { stock: { decrement: quantity }, version: { increment: 1 } },
      select: { id: true },
    });
  }
}
