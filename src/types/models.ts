export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
}

export interface TokenPairResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export interface Product {
  id: number;
  title: string;
  category: string;
  price: number;
  rating: number;
  in_stock: boolean;
  description: string;
}

export interface ProductCreatePayload {
  title: string;
  category: string;
  price: number;
  rating: number;
  in_stock: boolean;
  description: string;
}

export type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T };
