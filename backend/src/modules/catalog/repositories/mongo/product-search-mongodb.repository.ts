import { Inject, Injectable } from '@nestjs/common';
import type { Model, PipelineStage } from 'mongoose';
import { isInvalidSearchAfterError } from '../../../../infrastructure/mongodb/mongo.errors.js';
import {
  PRODUCT_VIEW_MODEL,
  productSearchIndex,
  searchableSpecificationLabels,
} from '../../../../read-models/products/product-view.schema.js';
import type { ProductView } from '../../../../read-models/products/product-view.schema.js';
import type { ProductListView } from '../../mappers/product-responses.mapper.js';
import { InvalidProductCursorError } from '../../product-cursor.util.js';
import type { SearchCursor } from '../../product-cursor.util.js';
import { productListProjection } from './products-mongodb.repository.js';
import type { CatalogFilters, CatalogPageItem } from './products-mongodb.repository.js';

/** Weight of a title match in the relevance score, relative to the description, brand and SKU. */
const titleBoost = 3;

/**
 * Typos tolerated per word: one edit (a wrong, missing, extra or swapped letter) after a correct first letter.
 * Applied to whole words: applied to prefixes, almost any short word would be one edit away from a match.
 */
const fuzzy = { maxEdits: 1, prefixLength: 1 } as const;

/** Shorter words are not matched with typos, which would make them match too many words. */
const minFuzzyWordLength = 5;

/**
 * Fixed score of a match with a typo, in a field other than the title, where it is multiplied by `titleBoost`.
 * It keeps typo matches below exact ones, which then come first.
 */
const fuzzyScore = 0.5;

/** Positions the words of the term may be apart, in any order, to earn the phrase bonus. */
const phraseSlop = 2;

/**
 * Words of a search term, split like the standard Lucene tokenizer that indexes the text fields: letters and
 * digits, keeping apostrophes and periods inside a word ("men's", "3.5") and splitting on anything else
 * ("t-shirt").
 */
const searchWordPattern = /[\p{L}\p{N}]+(?:[.'’][\p{L}\p{N}]+)*/gu;

/**
 * Catalog search engine: `$search` on the `product_search` index of the `products` view, whose mappings are
 * declared in `product-view.schema.ts`.
 */
@Injectable()
export class ProductSearchMongoRepository {
  constructor(@Inject(PRODUCT_VIEW_MODEL) private readonly products: Model<ProductView>) {}

  /**
   * Active products matching the term; the index also applies the filters. A term without letters or digits
   * finds nothing. Every word of the term must match a word of the title, the description, the brand or the
   * SKU, ignoring case and accents, in one of these ways:
   * - as its prefix: `masc` matches "Mascara";
   * - as the same English stem: `watches` matches "Watch";
   * - as a whole word with one typo, for words of `minFuzzyWordLength` letters or more: `wacth` matches "Watch".
   * Different words may match different fields.
   *
   * Sorted by relevance, then in catalog order. Title matches weigh `titleBoost` times more; typo matches have
   * a low fixed score; a term of several words earns a bonus when they appear close together, as a phrase.
   * Pages continue from the `searchSequenceToken` of the previous page's last result.
   *
   * @throws InvalidProductCursorError when MongoDB rejects the cursor's token.
   */
  async searchCatalogPage(
    search: string,
    filters: CatalogFilters,
    after: SearchCursor | undefined,
    limit: number,
  ): Promise<CatalogPageItem[]> {
    const words = search.match(searchWordPattern) ?? [];
    if (words.length === 0) {
      return [];
    }

    const pipeline: PipelineStage[] = [
      {
        $search: {
          index: productSearchIndex.name,
          compound: {
            must: words.map(matchWord),
            should: phraseBonus(words),
            filter: searchFilters(filters),
          },
          sort: { score: { $meta: 'searchScore' }, createdAt: 1, _id: 1 },
          ...(after === undefined ? {} : { searchAfter: after.token }),
        },
      },
      { $limit: limit },
      { $addFields: { searchToken: { $meta: 'searchSequenceToken' } } },
      { $project: productListProjection },
    ];

    let results: (ProductListView & { searchToken: string })[];
    try {
      results = await this.products.aggregate<ProductListView & { searchToken: string }>(pipeline).exec();
    } catch (error) {
      if (isInvalidSearchAfterError(error)) {
        throw new InvalidProductCursorError();
      }
      throw error;
    }

    return results.map(({ searchToken, ...view }) => ({ view, cursor: { kind: 'search', token: searchToken } }));
  }
}

/** The catalog filters, as `$search` clauses that do not affect the score. */
function searchFilters(filters: CatalogFilters): Record<string, unknown>[] {
  const clauses: Record<string, unknown>[] = [{ equals: { path: 'isActive', value: true } }];
  if (filters.categorySlug !== undefined) {
    clauses.push({ equals: { path: 'category.slug', value: filters.categorySlug } });
  }
  if (filters.inStockOnly) {
    // Includes Low Stock.
    clauses.push({ range: { path: 'stock', gt: 0 } });
  }
  return clauses;
}

/** One word of the term, matched in any searchable field by prefix, stem or, when long enough, with a typo. */
function matchWord(word: string): Record<string, unknown> {
  const withTypos = word.length >= minFuzzyWordLength;

  return {
    compound: {
      should: [
        // Prefix.
        { autocomplete: { path: 'title', query: word, score: boost(titleBoost) } },
        { autocomplete: { path: 'description', query: word } },
        matchSpecification({ autocomplete: { path: 'specifications.value', query: word } }),
        // Same stem.
        { text: { path: 'title', query: word, score: boost(titleBoost) } },
        { text: { path: 'description', query: word } },
        // Whole word with one typo.
        ...(withTypos
          ? [
              { text: { path: 'title', query: word, fuzzy, score: constant(fuzzyScore * titleBoost) } },
              { text: { path: 'description', query: word, fuzzy, score: constant(fuzzyScore) } },
              matchSpecification({
                text: { path: 'specifications.value', query: word, fuzzy, score: constant(fuzzyScore) },
              }),
            ]
          : []),
      ],
      minimumShouldMatch: 1,
    },
  };
}

/** A searchable specification (brand or SKU) whose value matches the operator. */
function matchSpecification(operator: Record<string, unknown>): Record<string, unknown> {
  return {
    embeddedDocument: {
      path: 'specifications',
      operator: {
        compound: {
          must: [operator],
          filter: [{ in: { path: 'specifications.label', value: searchableSpecificationLabels } }],
        },
      },
    },
  };
}

/** Optional clauses that only raise the score: the whole term as a phrase, allowing `phraseSlop` positions. */
function phraseBonus(words: string[]): Record<string, unknown>[] {
  if (words.length < 2) {
    return [];
  }

  const query = words.join(' ');
  return [
    { phrase: { path: 'title', query, slop: phraseSlop, score: boost(titleBoost) } },
    { phrase: { path: 'description', query, slop: phraseSlop } },
  ];
}

function boost(value: number): Record<string, unknown> {
  return { boost: { value } };
}

function constant(value: number): Record<string, unknown> {
  return { constant: { value } };
}
