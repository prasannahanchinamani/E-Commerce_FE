export type OrderType = 'STANDARD' | 'BULK';

export type OrderStatus =
  | 'AWAITING_PAYMENT'
  | 'PAID'
  | 'IN_PRODUCTION'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REFUND_REQUESTED'
  | 'REFUNDED';

export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUND_PENDING' | 'REFUNDED';

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PageInfo {
  page: number; // confirm if your PageInfo uses `number` instead of `page`
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PagedApiResponse<T> {
  success: boolean;
  data: T[];
  page: PageInfo;
}

export interface AddressResponse {
  id: number;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  phone: string;
}

export interface OrderItemResponse {
  productId: number;
  productName: string;
  productDescription: string | null;
  specifications: string | null;
  imageUrl: string | null;
  categoryId: number | null;
  categoryName: string | null;
  sellerId: number | null;
  sellerName: string | null;
  sellerEmail: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  estimatedProductionDays: number | null;
  estimatedProductionHours: number | null;
  actualProductionHours: number | null;
  productionStartedAt: string | null;
  productionCompletedAt: string | null;
}

export interface OrderResponse {
  id: number;
  buyerId: number | null;
  sellerId: number | null;
  type: OrderType;
  quantity: number;
  amount: number;
  commissionRate: number;
  commissionAmount: number;
  sellerPayout: number;
  status: OrderStatus;
  address: AddressResponse | null;
  createdAt: string;
  items: OrderItemResponse[];
  paymentStatus: PaymentStatus;
  paidAt: string | null; // confirm exact field name in OrderResponse DTO
  deliveredAt: string | null;
  cancellationReason: string | null;
  cancelledAt: string | null;
}

export interface CreateOrderRequest {
  listingId: number;
  addressId: number;
  quantity: number;
  note?: string;
}

export interface CancelOrderRequest {
  reason: string;
}