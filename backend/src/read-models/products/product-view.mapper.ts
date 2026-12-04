import { Types } from 'mongoose';
import type { ProductRow } from './product-rows-postgres.repository.js';
import { specificationLabels } from './product-view.schema.js';
import type { AvailabilityStatus, ProductSpecification, ProductView } from './product-view.schema.js';

/** Proposed rule: 0 is out of stock, 1 to 7 is low stock, 8 or more is in stock. */
function availabilityStatus(stock: number): AvailabilityStatus {
  if (stock === 0) {
    return 'Out of Stock';
  }
  return stock <= 7 ? 'Low Stock' : 'In Stock';
}

/** Rounds the stored discount for display: 10.48 → 10; 10.50 → 11. */
function displayDiscount(discountPercentage: string): number {
  return Math.round(Number(discountPercentage));
}

/** Builds the specification list in display order, leaving out missing items. */
function productSpecifications(details: Record<string, unknown>): ProductSpecification[] {
  const specifications: ProductSpecification[] = [];
  const brand = readText(details.brand);
  const sku = readText(details.sku);
  const weight = readNumber(details.weight);
  const dimensions = readDimensions(details.dimensions);
  const warranty = readText(details.warrantyInformation);

  if (brand !== undefined) specifications.push({ label: specificationLabels.brand, value: brand });
  if (sku !== undefined) specifications.push({ label: specificationLabels.sku, value: sku });
  if (weight !== undefined) specifications.push({ label: specificationLabels.weight, value: String(weight) });
  if (dimensions !== undefined) {
    const { width, height, depth } = dimensions;
    specifications.push({
      label: specificationLabels.dimensions,
      value: `${String(width)} × ${String(height)} × ${String(depth)}`,
    });
  }
  if (warranty !== undefined) specifications.push({ label: specificationLabels.warranty, value: warranty });

  return specifications;
}

export function toProductView(row: ProductRow): ProductView {
  const details = isRecord(row.details) ? row.details : {};
  const rating = readNumber(details.rating);

  return {
    _id: row.id,
    title: row.title,
    thumbnail: row.thumbnail,
    category: { id: row.category_id, slug: row.category_slug, name: row.category_name },
    price: new Types.Decimal128(row.price),
    discountPercentage: displayDiscount(row.discount_percentage),
    stock: row.stock,
    availabilityStatus: availabilityStatus(row.stock),
    ...(rating === undefined ? {} : { rating }),
    description: readText(details.description) ?? '',
    images: Array.isArray(details.images) ? details.images.filter((image) => typeof image === 'string') : [],
    specifications: productSpecifications(details),
    isActive: row.is_active,
    createdAt: row.created_at,
    version: row.version,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

function readNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function readDimensions(value: unknown): { width: number; height: number; depth: number } | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const width = readNumber(value.width);
  const height = readNumber(value.height);
  const depth = readNumber(value.depth);
  return width === undefined || height === undefined || depth === undefined ? undefined : { width, height, depth };
}
