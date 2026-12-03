import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../infrastructure/postgres/generated/client.js';

/** Row of the `load-products` query. Money and percentages come as text, so they never pass through a float. */
export interface ProductRow {
  id: string;
  title: string;
  thumbnail: string;
  price: string;
  discount_percentage: string;
  stock: number;
  details: unknown;
  is_active: boolean;
  created_at: Date;
  version: number;
  category_id: string;
  category_slug: string;
  category_name: string;
}

/**
 * The `load-products` query, shared by the worker and the rebuild. Each record is loaded with a single
 * statement, so its version and content come from the same moment.
 */
@Injectable()
export class ProductRowsPostgresRepository {
  load(db: Prisma.TransactionClient, ids: string[]): Promise<ProductRow[]> {
    return db.$queryRaw<ProductRow[]>`
      SELECT p.id, p.title, p.thumbnail, p.price::text AS price,
             p.discount_percentage::text AS discount_percentage, p.stock,
             p.details, p.is_active, p.created_at, p.version,
             c.id AS category_id, c.slug AS category_slug, c.name AS category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.id = ANY(${ids}::uuid[])
    `;
  }
}
