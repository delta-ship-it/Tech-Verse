export interface Spec {
  key: string;
  value: string;
  _id?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  parentCategory?: any;
  status?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  category: string | Category;
  brand: string;
  price: number;
  discountPrice?: number;
  stock: number;
  images: string[];
  rating: number;
  numReviews: number;
  isFeatured?: boolean;
  status?: string;
  specifications?: Spec[];
  createdAt?: string;
}
