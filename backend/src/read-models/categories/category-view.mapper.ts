import type { CategoryRow } from './category-rows-postgres.repository.js';
import type { CategoryView } from './category-view.schema.js';

export function toCategoryView(row: CategoryRow): CategoryView {
  return { _id: row.id, slug: row.slug, name: row.name, version: row.version };
}
