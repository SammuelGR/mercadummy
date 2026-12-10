/**
 * Minimal raw-query executor used by the PostgreSQL row repositories. Implemented by the Prisma
 * transaction client (worker) and by a dedicated PostgreSQL session (projection rebuild), so both run
 * exactly the same `load-*` queries.
 */
export interface SqlQueryable {
  $queryRaw<T = unknown>(query: TemplateStringsArray, ...values: unknown[]): Promise<T>;
}
