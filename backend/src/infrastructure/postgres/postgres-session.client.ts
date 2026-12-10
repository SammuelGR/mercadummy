import type { PoolClient } from 'pg';
import type { SqlQueryable } from './sql-queryable.types.js';

/**
 * A dedicated PostgreSQL connection used by the projection rebuild. The rebuild needs one session from the
 * advisory lock to the release, and a snapshot that stays fixed from `BEGIN` to `COMMIT`; a pooled client per
 * query would break both.
 */
export class PostgresSessionClient implements SqlQueryable {
  constructor(private readonly client: PoolClient) {}

  /** Runs `taggedSql` with the values as `$1`, `$2`, ... parameters, like Prisma's `$queryRaw`. */
  async $queryRaw<T = unknown>(strings: TemplateStringsArray, ...values: unknown[]): Promise<T> {
    let text = strings[0];
    for (let index = 0; index < values.length; index++) {
      text += `$${String(index + 1)}${strings[index + 1]}`;
    }

    const result = await this.client.query(text, values);
    return result.rows as T;
  }
}
