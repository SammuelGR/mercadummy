import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../infrastructure/postgres/generated/client.js';

export interface OrderItemRow {
  productId: string;
  title: string;
  thumbnail: string;
  price: string;
  quantity: number;
}

/** Row of the `load-orders` query. Money comes as text, so it never passes through a float. */
export interface OrderRow {
  id: string;
  order_number: number;
  user_id: string;
  status: string;
  created_at: Date;
  total_quantity: number;
  total: string;
  version: number;
  items: OrderItemRow[];
}

/**
 * The `load-orders` query, shared by the worker and the rebuild. Each record is loaded with a single
 * statement, so its version and content come from the same moment.
 */
@Injectable()
export class OrderRowsPostgresRepository {
  load(db: Prisma.TransactionClient, ids: string[]): Promise<OrderRow[]> {
    return db.$queryRaw<OrderRow[]>`
      SELECT o.id, o.order_number, o.user_id, o.status::text AS status, o.created_at,
             o.total_quantity, o.total::text AS total, o.version,
             json_agg(json_build_object(
                 'productId', i.product_id,
                 'title',     i.title,
                 'thumbnail', i.thumbnail,
                 'price',     i.price::text,
                 'quantity',  i.quantity
             ) ORDER BY i.title, i.product_id) AS items
      FROM orders o
      JOIN order_items i ON i.order_id = o.id
      WHERE o.id = ANY(${ids}::uuid[])
      GROUP BY o.id
    `;
  }
}
