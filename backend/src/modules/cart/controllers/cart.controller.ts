import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiException } from '../../../infrastructure/http/api.exception.js';
import { CurrentSession } from '../../auth/current-session.decorator.js';
import { SessionGuard } from '../../auth/session.guard.js';
import type { AuthenticatedSession } from '../../auth/session.util.js';
import { AddCartItemCommand } from '../commands/add-cart-item.command.js';
import { ChangeCartItemQuantityCommand } from '../commands/change-cart-item-quantity.command.js';
import { RemoveCartItemCommand } from '../commands/remove-cart-item.command.js';
import { AddCartItemDto, ChangeCartItemQuantityDto } from '../dto/cart.dto.js';
import type { CartResponse } from '../dto/cart.dto.js';
import { GetCartQuery } from '../queries/get-cart.query.js';

// In the cart `DELETE`, a malformed product id is a validation error, not a missing item.
function productIdPipe(): ParseUUIDPipe {
  return new ParseUUIDPipe({
    exceptionFactory: () =>
      new ApiException(HttpStatus.BAD_REQUEST, { code: 'VALIDATION_ERROR', message: 'Invalid request data' }),
  });
}

/** Cart of the user of the session. Every route responds with the full cart. */
@Controller('cart')
@UseGuards(SessionGuard)
export class CartController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  getCart(@CurrentSession() { session }: AuthenticatedSession): Promise<CartResponse> {
    return this.queryBus.execute(new GetCartQuery(session.userId));
  }

  @Post('items')
  @HttpCode(HttpStatus.OK)
  addItem(@CurrentSession() { session }: AuthenticatedSession, @Body() body: AddCartItemDto): Promise<CartResponse> {
    return this.commandBus.execute(new AddCartItemCommand(session.userId, body.productId, body.quantity));
  }

  @Put('items/:productId')
  changeItemQuantity(
    @CurrentSession() { session }: AuthenticatedSession,
    @Param('productId') productId: string,
    @Body() body: ChangeCartItemQuantityDto,
  ): Promise<CartResponse> {
    return this.commandBus.execute(new ChangeCartItemQuantityCommand(session.userId, productId, body.quantity));
  }

  @Delete('items/:productId')
  removeItem(
    @CurrentSession() { session }: AuthenticatedSession,
    @Param('productId', productIdPipe()) productId: string,
  ): Promise<CartResponse> {
    return this.commandBus.execute(new RemoveCartItemCommand(session.userId, productId));
  }
}
