export interface User {
  id: number;
  username: string;
  full_name: string;
  role: string;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  description?: string;
  category?: string;
  price: number;
  cost: number;
  stock: number;
  min_stock: number;
  is_active: number;
}

export interface CartItem {
  product_id: number;
  product_name: string;
  price: number;
  quantity: number;
  discount: number;
  subtotal: number;
}

export interface Transaction {
  id?: number;
  invoice_number?: string;
  customer_name?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  payment_method: string;
  payment_amount: number;
  change_amount: number;
  notes?: string;
}
