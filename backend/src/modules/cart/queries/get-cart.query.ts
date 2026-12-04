import { Query, QueryHandler } from '@nestjs/cqrs';
import type { IQueryHandler } from '@nestjs/cqrs';
import { CartReaderService } from '../cart-reader.service.js';
import type { CartResponse } from '../dto/cart.dto.js';

export class GetCartQuery extends Query<CartResponse> {
  constructor(readonly userId: string) {
    super();
  }
}

@QueryHandler(GetCartQuery)
export class GetCartHandler implements IQueryHandler<GetCartQuery> {
  constructor(private readonly cartReader: CartReaderService) {}

  execute(query: GetCartQuery): Promise<CartResponse> {
    return this.cartReader.read(query.userId);
  }
}
