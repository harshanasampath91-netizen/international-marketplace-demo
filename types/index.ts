export type UserRole = "super_admin" | "seller" | "customer";

export type SellerStatus = "pending" | "approved" | "rejected" | "suspended";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "ready_for_shipment"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "refunded";

export type DeliveryMethodType =
  | "seller_own_delivery"
  | "third_party_courier"
  | "customer_pickup";

export type PaymentMethodType =
  | "stripe_demo"
  | "paypal_demo"
  | "cod_demo"
  | "regional_demo";

export type PaymentStatus =
  | "pending"
  | "authorized"
  | "captured"
  | "failed"
  | "refunded"
  | "demo_simulated";

export type CommissionModel = "percentage" | "fixed" | "hybrid";
export type PayoutStatus = "pending" | "approved" | "paid" | "rejected";
export type LanguageCode = "en" | "si" | "ta" | "ar" | "fr" | "es" | "de";
export type CurrencyCode =
  | "USD"
  | "LKR"
  | "AED"
  | "EUR"
  | "GBP"
  | "AUD"
  | "CAD"
  | "INR"
  | "SAR"
  | "SGD";

export interface PlatformSettings {
  id: string;
  brandName: string;
  logoText: string;
  tagline: string;
  announcementText: string;
  defaultLanguage: LanguageCode;
  defaultCurrency: CurrencyCode;
  commissionModel: CommissionModel;
  commissionPercent: number;
  commissionFixed: number;
  sellerSubscriptionMonthlyFee: number;
  freeSellerRegistration: boolean;
  demoPaymentsOnly: boolean;
  supportEmail: string;
  primaryAccent: string;
  categoryCommissionRates?: Record<string, number>;
}

export interface LanguageConfig {
  code: LanguageCode;
  name: string;
  nativeName: string;
  direction: "ltr" | "rtl";
  isActive: boolean;
  isDefault: boolean;
}

export interface CurrencyConfig {
  code: CurrencyCode;
  name: string;
  symbol: string;
  decimalPlaces: number;
  rateFromUSD: number;
  isActive: boolean;
  isBase: boolean;
}

export interface CountryConfig {
  code: string;
  name: string;
  nativeName: string;
  dialCode: string;
  defaultCurrency: CurrencyCode;
  suggestedLanguage: LanguageCode;
  flag: string;
  shippingSupported: boolean;
  codSupported: boolean;
  isActive: boolean;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconName: string;
  showInNav: boolean;
  isFeatured: boolean;
  sortOrder: number;
  isActive: boolean;
  accentColor: string;
}

export interface ShippingZone {
  countryCode: string;
  baseFee: number;
  currency: CurrencyCode;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  freeShippingThreshold?: number;
  isActive: boolean;
}

export type SellerSubscriptionTier = "free_trial_2m" | "monthly" | "annual";

export interface SellerDocumentMetadata {
  slot: "personal_id" | "business_licence" | "seller_agreement";
  label: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  storageStatus: "validated_local_pending_storage";
}

export interface SellerProfile {
  id: string;
  userId: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  countryCode: string;
  businessAddress: string;
  businessType: string;
  status: SellerStatus;
  customCommissionRate?: number;
  subscriptionPlan:
    | "Free Starter"
    | "Pro Global"
    | "Enterprise"
    | "Free Trial (2 MONTH)"
    | "Monthly Subscription"
    | "Annual Subscription";
  subscriptionMonthlyFee: number;
  subscriptionStatus: "active" | "cancelled";
  createdAt: string;
  rejectionReason?: string;
  ownerId?: string;
  ownerMobile?: string;
  ownerMobileCountryCode?: string;
  ownerMobileDialCode?: string;
  ownerMobileNumber?: string;
  personalEmail?: string;
  nationality?: string;
  subscriptionTier?: SellerSubscriptionTier;
  submittedDocuments?: SellerDocumentMetadata[];
}

export interface SellerStore {
  id: string;
  sellerId: string;
  slug: string;
  storeName: string;
  tagline: string;
  description: string;
  logoText: string;
  logoUrl?: string;
  bannerUrl?: string;
  bannerPalette: [string, string];
  contactEmail: string;
  contactPhone: string;
  countryCode: string;
  address: string;
  baseCurrency: CurrencyCode;
  ratingAvg: number;
  reviewCount: number;
  isFeatured: boolean;
  isActive: boolean;
  accentColor: string;
  layoutStyle: "editorial" | "minimal" | "showcase";
  shippingPolicy: string;
  returnPolicy: string;
  privacyPolicy: string;
  socialLinks: {
    website?: string;
    instagram?: string;
    facebook?: string;
    twitter?: string;
  };
  shippingZones: ShippingZone[];
  deliveryMethods: DeliveryMethodType[];
}

export interface ProductVariant {
  id: string;
  sku: string;
  size?: string;
  color?: string;
  colorHex?: string;
  priceOverride?: number;
  stockQuantity: number;
}

export interface Product {
  id: string;
  storeId: string;
  categoryId: string;
  slug: string;
  sku: string;
  title: string;
  shortDescription: string;
  description: string;
  specifications: Record<string, string>;
  basePrice: number;
  discountPrice?: number;
  baseCurrency: CurrencyCode;
  brand: string;
  status: "draft" | "active" | "archived";
  badges: string[];
  isTrending?: boolean;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  isSpecialOffer?: boolean;
  isRecommended?: boolean;
  ratingAvg: number;
  reviewCount: number;
  stockQuantity: number;
  lowStockThreshold: number;
  productType?: "physical" | "digital";
  weightGrams?: number;
  dimensions?: string;
  images: string[];
  visualTheme: {
    bg: string;
    fg: string;
    accent: string;
    icon: string;
  };
  variants: ProductVariant[];
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  storeId: string;
  customerId: string;
  customerName: string;
  customerCountry: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateProvince?: string;
  postalCode: string;
  countryCode: string;
  isDefault: boolean;
}

export interface CustomerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  countryCode: string;
  preferredLanguage: LanguageCode;
  preferredCurrency: CurrencyCode;
  notificationEmail: boolean;
  notificationOrders: boolean;
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  storeId: string;
  quantity: number;
}

export interface ShipmentEvent {
  id: string;
  status: OrderStatus;
  location: string;
  note: string;
  timestamp: string;
}

export interface ShipmentInfo {
  id: string;
  sellerOrderId: string;
  storeId: string;
  deliveryMethod: DeliveryMethodType;
  courierName?: string;
  trackingNumber?: string;
  deliveryPersonName?: string;
  deliveryPersonPhone?: string;
  estimatedDeliveryDate?: string;
  shipmentStatus: OrderStatus;
  deliveryNotes?: string;
  events: ShipmentEvent[];
}

export interface OrderItem {
  id: string;
  productId: string;
  variantId?: string;
  productTitle: string;
  variantLabel?: string;
  quantity: number;
  unitPriceUSD: number;
  originalUnitPrice: number;
  originalCurrency: CurrencyCode;
  lineTotalUSD: number;
}

export interface SellerSubOrder {
  id: string;
  parentOrderId: string;
  subOrderNumber: string;
  storeId: string;
  sellerId: string;
  customerId: string;
  customerName: string;
  status: OrderStatus;
  subtotalUSD: number;
  shippingUSD: number;
  commissionUSD: number;
  sellerNetUSD: number;
  items: OrderItem[];
  shipment: ShipmentInfo;
  createdAt: string;
  updatedAt: string;
}

export interface ParentOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: Omit<Address, "id" | "userId" | "isDefault">;
  displayCurrency: CurrencyCode;
  settlementCurrency: CurrencyCode;
  subtotalUSD: number;
  shippingUSD: number;
  totalUSD: number;
  paymentMethod: PaymentMethodType;
  paymentStatus: PaymentStatus;
  isDemoOrder: boolean;
  subOrders: SellerSubOrder[];
  createdAt: string;
}

export interface PaymentTransaction {
  id: string;
  orderId: string;
  orderNumber: string;
  provider: string;
  providerRef: string;
  currency: CurrencyCode;
  amount: number;
  amountUSD: number;
  status: PaymentStatus;
  isDemo: boolean;
  createdAt: string;
}

export interface SellerPayout {
  id: string;
  sellerId: string;
  storeName: string;
  amountUSD: number;
  payoutMethod: string;
  accountSummary: string;
  status: PayoutStatus;
  payoutReference?: string;
  notes?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface PromotionalBanner {
  id: string;
  placement: "hero" | "mid_promo" | "seller_cta";
  badgeText: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  palette: [string, string];
  isActive: boolean;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface DemoSessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  sellerId?: string;
  storeId?: string;
}
