export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  birthDate?: string | null;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Movie {
  id: number;
  title: string;
  synopsis: string;
  genre: string;
  director: string;
  releaseYear: number;
  duration: number;
  rating: number;
  posterUrl: string;
  rentalPrice: number;
  available: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RentalPriceResponse {
  id: number;
  title: string;
  rentalPricePerDay: number;
  rentalDays: number;
  totalRentalPrice: number;
  currency: string;
  available: boolean;
}

export interface OrderItem {
  id: string;
  productId: number;
  movieId: string | null;
  movieTitle: string | null;
  rentalDays: number;
  rentalDate: string;
  returnDate: string | null;
  quantity: number;
  price: number;
}

export interface OrderReceipt {
  id: string;
  orderId: string;
  receipUrl: string;
  createdAt: string;
}

export interface Order {
  id: string;
  totalAmount: number;
  totalItems: number;
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  movieId: string | null;
  movieTitle: string | null;
  rentalDays: number;
  rentalDate: string;
  returnDate: string | null;
  status: 'PENDING' | 'PROCESSING' | 'DELIVERED' | 'CANCELLED' | 'PAID';
  paid: boolean;
  paidAt: string | null;
  stripePaymentId: string | null;
  createdAt: string;
  orderItems?: OrderItem[];
  orderReceipts?: OrderReceipt | null;
}

export interface CreateOrderResponse {
  order: Order;
  paymentSession: {
    url: string;
    successUrl: string;
    cancelUrl: string;
    sessionId?: string;
    paymentId?: string;
  };
}

export interface Payment {
  id: string;
  orderId: string;
  userId: string | null;
  userEmail: string | null;
  movieTitle: string | null;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PAID' | 'CANCELLED' | 'FAILED';
  paymentMethod: string;
  stripeSessionId: string | null;
  stripePaymentId: string | null;
  receiptUrl: string | null;
  paidAt: string | null;
  createdAt: string;
}
