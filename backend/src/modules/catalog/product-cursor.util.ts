import { isUUID } from 'class-validator';

/** Position after the last product of a page. Each listing mode has its own kind of cursor. */
export type ProductCursor = CatalogCursor | SearchCursor;

/** Without a search term: the catalog order (`createdAt`, then `_id`). */
export interface CatalogCursor {
  kind: 'catalog';
  createdAt: Date;
  id: string;
}

/** With a search term: the `searchSequenceToken` of the last result, in relevance order. */
export interface SearchCursor {
  kind: 'search';
  token: string;
}

/** A search cursor whose token MongoDB rejected, although it passed `decodeProductCursor`. */
export class InvalidProductCursorError extends Error {
  constructor() {
    super('Invalid product cursor.');
  }
}

const base64UrlPattern = /^[A-Za-z0-9_-]+$/;
const searchTokenPattern = /^[A-Za-z0-9+/]+={0,2}$/;
const maxSearchTokenLength = 512;

/** Encodes the cursor as base64url JSON; clients treat it as an opaque string. */
export function encodeProductCursor(cursor: ProductCursor): string {
  const payload =
    cursor.kind === 'catalog'
      ? { kind: cursor.kind, createdAt: cursor.createdAt.toISOString(), id: cursor.id }
      : { kind: cursor.kind, token: cursor.token };
  return Buffer.from(JSON.stringify(payload)).toString('base64url');
}

/** Decodes a cursor received from a client, or returns null when it is not one this API produced. */
export function decodeProductCursor(cursor: string): ProductCursor | null {
  // Buffer.from silently skips characters outside the alphabet, so check them first.
  if (!base64UrlPattern.test(cursor)) {
    return null;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (typeof payload !== 'object' || payload === null) {
    return null;
  }

  const fields = payload as Record<string, unknown>;
  switch (fields.kind) {
    case 'catalog':
      return decodeCatalogCursor(fields);
    case 'search':
      return decodeSearchCursor(fields);
    default:
      return null;
  }
}

function decodeCatalogCursor({ createdAt, id }: Record<string, unknown>): CatalogCursor | null {
  if (typeof createdAt !== 'string' || typeof id !== 'string' || !isUUID(id)) {
    return null;
  }

  // Only the exact format produced by `toISOString` is accepted.
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime()) || date.toISOString() !== createdAt) {
    return null;
  }

  return { kind: 'catalog', createdAt: date, id };
}

/** The token's content is checked by MongoDB, which rejects a token it did not produce. */
function decodeSearchCursor({ token }: Record<string, unknown>): SearchCursor | null {
  if (typeof token !== 'string' || token.length > maxSearchTokenLength || !searchTokenPattern.test(token)) {
    return null;
  }

  return { kind: 'search', token };
}
