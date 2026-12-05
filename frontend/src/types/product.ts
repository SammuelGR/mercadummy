import type { Category } from './category';

export type AvailabilityStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export type Product = {
  id: string;
  title: string;
  thumbnail: string;
  category: Category;
  price: number;
  discountPercentage: number;
  rating?: number;
  stock: number;
  availabilityStatus: AvailabilityStatus;
};
