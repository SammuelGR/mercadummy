export type ListResponse<T> = {
  items: T[];
};

export type ApiErrorField = {
  field: string;
  message: string;
};

export type ApiErrorInsufficientStockItem = {
  productId: string;
  requested: number;
  available: number;
};

export type ApiErrorPayload = {
  code: string;
  message: string;
  fields?: ApiErrorField[];
  items?: ApiErrorInsufficientStockItem[];
  existingId?: string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: ApiErrorField[];
  readonly items?: ApiErrorInsufficientStockItem[];
  readonly existingId?: string;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.name = 'ApiError';
    this.status = status;
    this.code = payload.code;
    this.fields = payload.fields;
    this.items = payload.items;
    this.existingId = payload.existingId;
  }
}

export type QueryParamValue = string | number | boolean | undefined | null;

type ApiFetchOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  params?: Record<string, QueryParamValue>;
};

const apiBaseUrl = import.meta.env.VITE_API_URL ?? '';

function buildUrl(path: string, params?: Record<string, QueryParamValue>): string {
  const url = `${apiBaseUrl}${path}`;

  if (!params) {
    return url;
  }

  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  }

  const queryString = searchParams.toString();
  return queryString ? `${url}?${queryString}` : url;
}

function isApiErrorPayload(data: unknown): data is ApiErrorPayload {
  return (
    typeof data === 'object' &&
    data !== null &&
    'code' in data &&
    typeof data.code === 'string' &&
    'message' in data &&
    typeof data.message === 'string'
  );
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return undefined;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { body, headers, params, ...rest } = options;
  const requestHeaders = new Headers(headers);

  if (body !== undefined && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  const response = await fetch(buildUrl(path, params), {
    ...rest,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'include',
    headers: requestHeaders,
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    if (isApiErrorPayload(data)) {
      throw new ApiError(response.status, data);
    }

    throw new ApiError(response.status, {
      code: 'HTTP_ERROR',
      message: response.statusText || `Request failed with status ${response.status}`,
    });
  }

  return data as T;
}
