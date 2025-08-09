export type Product = {
  id: string;
  title: string;
  description: string;
  price: number; // cents
  currency: "USD";
  category: string;
  rating: number; // 0..5
  images: string[];
  stock: number;
  tags?: string[];
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type Address = {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type User = {
  id: string;
  email: string;
  name: string;
  isAdmin?: boolean;
  addresses?: Address[];
};

export type OrderItem = {
  productId: string;
  title: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  address: Address;
  createdAt: string;
  status: "processing" | "shipped" | "delivered" | "cancelled";
};