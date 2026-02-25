export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'vendedor';
  created_at: string;
}

export interface Client {
  id: string;
  name: string;
  status: string;
  products: Product[];
  created_by: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProductExtra {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  client_id: string;
  name: string;
  category: string;
  subcategory?: string;
  presentation?: string;
  description: string;
  price?: number;
  base_price: number;
  must_select: string;
  optional_select: string;
  requiredSelections?: string[];
  optionalSelections?: string[];
  extras?: ProductExtra[];
  images?: string[];
  notes?: string;
  status: 'Pendiente' | 'Listo' | 'Eliminado';
  created_by: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProductAdditional {
  id: string;
  product_id: string;
  name: string;
  price: number;
  created_at?: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  order_index: number;
  created_at?: string;
}
