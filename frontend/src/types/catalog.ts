export interface Category {
  id: string;
  slug: string;
  name: string;
}

export interface Product {
  id: string;
  title: string;
  thumbnail: string;
  category: Category;
  price: number;
  discountPercentage: number;
  rating?: number;
  stock: number;
  availabilityStatus: string;
}

export interface ProductPage {
  items: Product[];
  nextCursor: string | null;
  matchedSearchTerm: string;
}

export interface CatalogFilters {
  search: string;
  category: string;
  inStock: boolean;
}

export interface ProductDetails extends Product {
  description: string;
  images: string[];
  specifications: { label: string; value: string }[];
}

export interface ProductPageParam {
  searchTerm: string;
  cursor?: string;
}
