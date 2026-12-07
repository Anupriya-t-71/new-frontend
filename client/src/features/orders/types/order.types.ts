export type OrderStatus =
  | "pending"
  | "assigned"
  | "in_transit"
  | "delivered"
  | "cancelled";

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  status: OrderStatus;
  createdAt: string;
}

export interface CreateOrderPayload {
  customerName: string;
  customerPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
}

export interface OrdersResponse {
  data: Order[];
  meta: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

export interface GetOrdersParams {
  page: number;
  limit: number;
  search?: string;
  status?: OrderStatus;
}