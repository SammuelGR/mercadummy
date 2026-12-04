import { IsInt, IsUUID, Min } from 'class-validator';

export class AddCartItemDto {
  @IsUUID()
  productId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;
}

export class ChangeCartItemQuantityDto {
  @IsInt()
  @Min(1)
  quantity!: number;
}

/** `PRODUCT_UNAVAILABLE` takes precedence over `INSUFFICIENT_STOCK`. */
export type CartItemIssue = 'PRODUCT_UNAVAILABLE' | 'INSUFFICIENT_STOCK';

/** An item whose product exists in the view, active or not. */
export interface CartProductItemResponse {
  productId: string;
  title: string;
  thumbnail: string;
  price: number;
  quantity: number;
  stock: number;
  issue?: CartItemIssue;
}

/** An item whose product was not found in the view. */
export interface CartMissingItemResponse {
  productId: string;
  quantity: number;
  issue: 'PRODUCT_UNAVAILABLE';
}

export type CartItemResponse = CartProductItemResponse | CartMissingItemResponse;

export interface CartResponse {
  items: CartItemResponse[];
  totalQuantity: number;
  /** Full price of the items that are not unavailable. */
  total: number;
}
