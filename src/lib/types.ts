export type Role =
  | "CUSTOMER"
  | "ADMIN"
  | "SUPER_ADMIN"
  | "PRODUCT_MANAGER"
  | "ORDER_MANAGER"
  | "INVENTORY_MANAGER";

/** Role values exposed to the UI. Legacy ADMIN is normalized to SUPER_ADMIN. */
export type NormalizedRole = Exclude<Role, "ADMIN">;

export type Permission =
  | "dashboard.view"
  | "products.manage"
  | "categories.manage"
  | "inventory.manage"
  | "orders.manage"
  | "customers.view"
  | "analytics.view"
  | "coupons.manage"
  | "reviews.moderate"
  | "staff.manage";

export type OrderStatus = "PENDING" | "CONFIRMED" | "DELIVERED" | "CANCELLED";
export type ProductStatusFilter = "AVAILABLE" | "HIDDEN" | "LOW_STOCK" | "ALL";
export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";
export type CouponType = "PERCENT" | "FIXED";
export type CouponStatus = "ACTIVE" | "INACTIVE" | "EXPIRED" | "ALL";

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
}

export interface ProductSummary {
  id: string;
  slug: string;
  name: string;
  price: number;
  currency: string;
  imageUrl: string;
  category: CategoryDto;
  description?: string;
  isAvailable: boolean;
  isFeatured: boolean;
  stockQuantity: number;
  lowStockThreshold: number;
  isLowStock: boolean;
}

export interface ApprovedReviewDto {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProductDetail extends ProductSummary {
  description: string;
  createdAt: string;
  reviews: ApprovedReviewDto[];
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

export interface CheckoutInput {
  items: Array<{ productId: string; quantity: number }>;
  priceSnapshots?: Record<string, number>;
  couponCode?: string | null;
  customer: { name: string; email: string; phone: string };
  delivery: {
    addressLine1: string;
    addressLine2?: string | null;
    city: string;
    postalCode: string;
    notes?: string | null;
  };
}

export interface OrderConfirmation {
  orderRef: string;
  createdAt: string;
  customerName: string;
  items: Array<{
    productId: string;
    productName: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  subtotal: number;
  discount: number;
  total: number;
  currency: string;
  status: OrderStatus;
  couponCode?: string | null;
}

export interface AccountSummary {
  id: string;
  name: string;
  email: string;
  role: NormalizedRole;
  isActive: boolean;
}

export interface StaffDto extends AccountSummary {
  createdAt: string;
}

export interface AdminProductInput {
  name: string;
  description: string;
  price: number;
  categoryId: string;
  imageUrl: string;
  stockQuantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
  isFeatured: boolean;
}

export interface AdminProductDto {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  imageUrl: string;
  categoryId: string;
  category: CategoryDto;
  isAvailable: boolean;
  isFeatured: boolean;
  stockQuantity: number;
  lowStockThreshold: number;
  isLowStock: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export interface InventoryItemDto {
  productId: string;
  name: string;
  skuSlug: string;
  stockQuantity: number;
  lowStockThreshold: number;
  isLowStock: boolean;
  updatedAt: string;
}

export interface InventoryAdjustmentDto {
  id: string;
  productId: string;
  productName: string;
  previousQuantity: number;
  newQuantity: number;
  delta: number;
  reason: string | null;
  actorId: string | null;
  actorName: string | null;
  createdAt: string;
}

export interface InventoryAdjustmentResult {
  productId: string;
  previousQuantity: number;
  newQuantity: number;
  delta: number;
  adjustmentId: string;
}

export interface OrderStatusHistoryDto {
  id: string;
  fromStatus: OrderStatus;
  toStatus: OrderStatus;
  actorId: string;
  actorName: string;
  createdAt: string;
}

export interface CouponSnapshotDto {
  code: string;
  discount: number;
}

export interface AdminOrderSummary {
  id: string;
  orderRef: string;
  createdAt: string;
  customerName: string;
  email: string;
  itemCount: number;
  subtotal: number;
  discount: number;
  total: number;
  currency: string;
  status: OrderStatus;
}

export interface AdminOrderItemDto {
  id: string;
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface AdminOrderDetail extends AdminOrderSummary {
  userId: string | null;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  postalCode: string;
  notes: string | null;
  updatedAt: string;
  coupon: CouponSnapshotDto | null;
  items: AdminOrderItemDto[];
  statusHistory: OrderStatusHistoryDto[];
}

export interface CustomerSummary {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

export interface CustomerDetail extends CustomerSummary {
  isActive: boolean;
  orders: Array<{
    id: string;
    orderRef: string;
    createdAt: string;
    total: number;
    status: OrderStatus;
  }>;
}

export interface CouponDto {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  startsAt: string;
  endsAt: string;
  usageLimit: number | null;
  usageCount: number;
  isActive: boolean;
  isExpired: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDto {
  id: string;
  productId: string;
  productName: string;
  reviewerName: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  createdAt: string;
  moderatedAt: string | null;
  moderatorName: string | null;
}

export interface DashboardDto {
  totals: { revenue: number; orders: number; customers: number; products: number };
  salesSummary: { period: "LAST_30_DAYS"; revenue: number; orders: number };
  recentOrders: Array<{
    id: string;
    orderRef: string;
    customerName: string;
    total: number;
    currency: string;
    status: OrderStatus;
    createdAt: string;
  }>;
  lowStock: Array<{
    id: string;
    name: string;
    stockQuantity: number;
    lowStockThreshold: number;
  }>;
}

export interface AnalyticsDto {
  range: { from: string; to: string };
  totals: { revenue: number; orders: number };
  trend: Array<{ date: string; revenue: number; orders: number }>;
  topProducts: Array<{ productId: string; name: string; unitsSold: number; revenue: number }>;
}
