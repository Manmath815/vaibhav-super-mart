export type Language = 'en' | 'mr';

export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  createdAt: string;
}

export interface Address {
  id: string;
  userId?: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  landmark?: string;
  area: string;
  city: string;
  pincode: string;
  distanceKm: number;
  isDefault?: boolean;
}

export interface ProductVariant {
  label: string;
  price: number;
  mrp: number;
  stock?: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  nameMr: string;
  description: string;
  descriptionMr: string;
  imageUrl: string;
  accentColor: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  nameMr: string;
  slug: string;
  categoryId: string;
  brand: string;
  unit: string;
  variants: ProductVariant[];
  price: number;
  mrp: number;
  stock: number;
  lowStockThreshold: number;
  description: string;
  descriptionMr: string;
  highlights: string[];
  origin: string;
  shelfLife: string;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  isBestSeller: boolean;
  isFeatured: boolean;
  isSpecialOffer: boolean;
  isRecentlyAdded: boolean;
  isFestivalSpecial: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  variantLabel: string;
  name: string;
  nameMr: string;
  brand: string;
  imageUrl: string;
  unitPrice: number;
  mrp: number;
  quantity: number;
  maxStock: number;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  expiresAt: string;
  usageCount: number;
  isActive: boolean;
}

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cod' | 'upi' | 'card';

export interface OrderStatusEvent {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productNameMr: string;
  variantLabel: string;
  unitPrice: number;
  mrp: number;
  quantity: number;
  lineTotal: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  isGuest: boolean;
  shippingAddress: Address;
  deliverySlot: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid' | 'failed';
  status: OrderStatus;
  statusHistory: OrderStatusEvent[];
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryFee: number;
  total: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId?: string;
  authorName: string;
  authorLocation: string;
  rating: number;
  comment: string;
  isVerified: boolean;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  storeNameMr: string;
  tagline: string;
  taglineMr: string;
  address: string;
  addressMr: string;
  phone: string;
  whatsapp: string;
  email: string;
  openingHour: string; // "07:00"
  closingHour: string; // "22:30"
  deliveryRadiusKm: number;
  minOrderAmount: number;
  freeDeliveryThreshold: number;
  deliveryFee: number;
  festivalBannerEnabled: boolean;
  festivalTitle: string;
  festivalTitleMr: string;
  festivalSubtitle: string;
  festivalSubtitleMr: string;
  festivalCoupon: string;
  serviceablePincodes: string[];
  popularAreas: { name: string; pincode: string; distanceKm: number; etaMins: number }[];
}

export interface DeliveryLocation {
  area: string;
  pincode: string;
  distanceKm: number;
  etaMins: number;
  isServiceable: boolean;
}
