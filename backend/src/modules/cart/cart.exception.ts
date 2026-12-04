import { HttpStatus } from '@nestjs/common';
import { ApiException } from '../../infrastructure/http/api.exception.js';

export function productNotFoundException(): ApiException {
  return new ApiException(HttpStatus.NOT_FOUND, { code: 'PRODUCT_NOT_FOUND', message: 'Product not found' });
}

/** `requested` is the quantity the cart would hold. */
export function insufficientStockException(productId: string, requested: number, available: number): ApiException {
  return new ApiException(HttpStatus.CONFLICT, {
    code: 'INSUFFICIENT_STOCK',
    message: 'Insufficient stock',
    items: [{ productId, requested, available }],
  });
}
