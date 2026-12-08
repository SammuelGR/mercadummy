export type CartIssue = 'PRODUCT_UNAVAILABLE' | 'INSUFFICIENT_STOCK';

export type CartProductItem = {
  productId: string;
  title: string;
  thumbnail: string;
  price: number;
  quantity: number;
  stock: number;
  issue?: CartIssue;
};

export type CartMissingItem = {
  productId: string;
  quantity: number;
  issue: 'PRODUCT_UNAVAILABLE';
};

export type CartItem = CartProductItem | CartMissingItem;

export type Cart = {
  items: CartItem[];
  totalQuantity: number;
  total: number;
};
