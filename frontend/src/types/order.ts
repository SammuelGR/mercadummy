export type OrderStatus = 'CONFIRMED';

export type OrderItem = {
  productId: string;
  title: string;
  thumbnail: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  orderNumber: number;
  status: OrderStatus;
  createdAt: string;
  totalQuantity: number;
  total: number;
  items: OrderItem[];
};
