import type { FactoryProvider } from '@nestjs/common';
import { Schema } from 'mongoose';
import type { Connection, Model, SearchIndexDescription, Types } from 'mongoose';
import { MONGODB_CONNECTION } from '../../infrastructure/mongodb/mongo.module.js';

export type AvailabilityStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export interface ProductViewCategory {
  id: string;
  slug: string;
  name: string;
}

/** Labels of the specifications, in display order. */
export const specificationLabels = {
  brand: 'Brand',
  sku: 'SKU',
  weight: 'Weight',
  dimensions: 'Dimensions (W × H × D)',
  warranty: 'Warranty',
} as const;

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductView {
  _id: string;
  title: string;
  thumbnail: string;
  category: ProductViewCategory;
  price: Types.Decimal128;
  discountPercentage: number;
  stock: number;
  availabilityStatus: AvailabilityStatus;
  rating?: number;
  description: string;
  images: string[];
  specifications: ProductSpecification[];
  isActive: boolean;
  createdAt: Date;
  version: number;
}

export const PRODUCT_VIEW_COLLECTION = 'products';

const categorySchema = new Schema(
  {
    id: String,
    slug: String,
    name: String,
  },
  { _id: false },
);

const specificationSchema = new Schema(
  {
    label: String,
    value: String,
  },
  { _id: false },
);

export const productViewSchema = new Schema(
  {
    _id: String,
    title: String,
    thumbnail: String,
    category: categorySchema,
    price: Schema.Types.Decimal128,
    discountPercentage: Number,
    stock: Number,
    availabilityStatus: String,
    rating: Number,
    description: String,
    images: [String],
    specifications: [specificationSchema],
    isActive: Boolean,
    createdAt: Date,
    version: Number,
  },
  { versionKey: false, autoIndex: false, autoCreate: false },
);

productViewSchema.index({ isActive: 1, createdAt: 1, _id: 1 }, { name: 'catalog' });
productViewSchema.index({ isActive: 1, 'category.slug': 1, createdAt: 1, _id: 1 }, { name: 'catalog_by_category' });

/** Word-prefix matching that ignores case and accents, shared by every searchable text field. */
const searchableText = {
  type: 'autocomplete',
  tokenization: 'edgeGram',
  minGrams: 1,
  maxGrams: 30,
  foldDiacritics: true,
} as const;

/** Analyzer of `stemmedText`: standard words, without case or accents, reduced to their English stem. */
const stemmedAnalyzer = {
  name: 'english_folded',
  tokenizer: { type: 'standard' },
  tokenFilters: [{ type: 'icuFolding' }, { type: 'porterStemming' }],
} as const;

/** Whole words for the `text` and `phrase` operators: "watches" and "watch" are the same word. */
const stemmedText = { type: 'string', analyzer: stemmedAnalyzer.name } as const;

/** Specifications whose values the catalog search matches; the others are not searched. */
export const searchableSpecificationLabels = [specificationLabels.brand, specificationLabels.sku];

/**
 * MongoDB Search index, built by `mongot` and used by the catalog search (`$search`). It is not part of the
 * schema indexes: `ViewIndexesService` reconciles it by name, because `createSearchIndex` fails when the name
 * already exists.
 *
 * The text fields (`title`, `description` and the specification values) are indexed twice: for word-prefix
 * matching (`autocomplete`) and as stemmed whole words (`text`, with or without typos, and `phrase`).
 * `specifications` is indexed as embedded documents, so a query can match a value together with its label and
 * search only `searchableSpecificationLabels`. The other fields serve the catalog filters and order inside
 * `$search`, which must be the first stage.
 */
export const productSearchIndex = {
  name: 'product_search',
  definition: {
    analyzers: [stemmedAnalyzer],
    mappings: {
      dynamic: false,
      fields: {
        title: [searchableText, stemmedText],
        description: [searchableText, stemmedText],
        specifications: {
          type: 'embeddedDocuments',
          fields: { label: { type: 'token' }, value: [searchableText, stemmedText] },
        },
        isActive: { type: 'boolean' },
        stock: { type: 'number' },
        category: { type: 'document', fields: { slug: { type: 'token' } } },
        createdAt: { type: 'date' },
        _id: { type: 'token' },
      },
    },
  },
} as const satisfies SearchIndexDescription & { name: string };

export const PRODUCT_VIEW_MODEL = Symbol('PRODUCT_VIEW_MODEL');

/** Registered once per connection by `ReadModelsModule`: registering the same name twice throws. */
export const productViewModelProvider: FactoryProvider<Model<ProductView>> = {
  provide: PRODUCT_VIEW_MODEL,
  inject: [MONGODB_CONNECTION],
  useFactory: (connection: Connection) =>
    connection.model<ProductView>('ProductView', productViewSchema, PRODUCT_VIEW_COLLECTION),
};
