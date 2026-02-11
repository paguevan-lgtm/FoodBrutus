
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock?: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'finished' | 'cancelled';
export type DeliveryType = 'delivery' | 'pickup';

export interface Order {
  id: string;
  orderNumber: number;
  items: CartItem[];
  total: number;
  deliveryFee: number;
  customerName: string;
  address: string;
  paymentMethod: string;
  status: OrderStatus;
  deliveryType: DeliveryType;
  timestamp: string;
}

export interface StoreConfig {
  deliveryFee: number;
  isPickupEnabled: boolean;
}

export interface SalesStats {
  daily: number;
  monthly: number;
  count: number;
  averageTicket: number;
}
