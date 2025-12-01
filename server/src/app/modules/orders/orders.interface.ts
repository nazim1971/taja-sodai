import { Types } from 'mongoose';
import { ProductsReference} from '../products/products.interface';

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}

export interface IOrderItem {
  product: ProductsReference 
  quantity: number;
  priceAtOrder: number;
}

export interface IOrder  {
  orderId: string; // Custom formatted ID (ORD-2023-0001)
  user: Types.ObjectId | null; // Null for guest orders
  guestEmail?: string;
  items: IOrderItem[];
  shippingAddress: string;
  contact: {
    name: string;
    email: string;
    phone: string;
  };
  status: OrderStatus;
  statusHistory: {
    status: OrderStatus;
    changedAt: Date;
    notes?: string;
  }[];
  totalAmount: number;
}

// For population/references
export type OrderReference = Types.ObjectId | IOrder;

