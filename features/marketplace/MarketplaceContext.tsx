"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import type {
  Address,
  AppNotification,
  AuditLogEntry,
  CartItem,
  Category,
  CountryConfig,
  CurrencyCode,
  CurrencyConfig,
  CustomerAccount,
  DeliveryMethodType,
  DemoSessionUser,
  LanguageCode,
  LanguageConfig,
  OrderStatus,
  ParentOrder,
  PaymentMethodType,
  PaymentTransaction,
  PayoutStatus,
  PlatformSettings,
  Product,
  ProductReview,
  PromotionalBanner,
  SellerDocumentMetadata,
  SellerPayout,
  SellerProfile,
  SellerStatus,
  SellerStore,
  SellerSubscriptionTier,
  UserRole,
} from "@/types";
import { INITIAL_LANGUAGES, translate, type TranslationKeys } from "@/lib/i18n/dictionaries";
import { INITIAL_CURRENCIES, convertCurrency, convertToUSD, formatMoney, resolveSettlementCurrency } from "@/utils/currency";
import { DEMO_UI_COOKIE, isDemoModeEnabled, type DemoUiHint } from "@/lib/security/demo-mode";
import {
  INITIAL_ADDRESSES,
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_COUNTRIES,
  INITIAL_CUSTOMERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PAYOUTS,
  INITIAL_PLATFORM_SETTINGS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SELLERS,
  INITIAL_STORES,
  INITIAL_TRANSACTIONS,
} from "@/lib/demo-data";

const STORAGE_KEY = "global_market_demo_state_v2";

interface MarketplaceState {
  platformSettings: PlatformSettings;
  languages: LanguageConfig[];
  currencies: CurrencyConfig[];
  countries: CountryConfig[];
  categories: Category[];
  sellers: SellerProfile[];
  stores: SellerStore[];
  products: Product[];
  customers: CustomerAccount[];
  addresses: Address[];
  reviews: ProductReview[];
  orders: ParentOrder[];
  transactions: PaymentTransaction[];
  payouts: SellerPayout[];
  banners: PromotionalBanner[];
  notifications: AppNotification[];
  auditLogs: AuditLogEntry[];
  cart: CartItem[];
  wishlistProductIds: string[];
  activeLanguage: LanguageCode;
  activeCurrency: CurrencyCode;
  activeCountry: string;
  currentUser: DemoSessionUser;
}

const DEFAULT_STATE: MarketplaceState = {
  platformSettings: INITIAL_PLATFORM_SETTINGS,
  languages: INITIAL_LANGUAGES,
  currencies: INITIAL_CURRENCIES,
  countries: INITIAL_COUNTRIES,
  categories: INITIAL_CATEGORIES,
  sellers: INITIAL_SELLERS,
  stores: INITIAL_STORES,
  products: INITIAL_PRODUCTS,
  customers: INITIAL_CUSTOMERS,
  addresses: INITIAL_ADDRESSES,
  reviews: INITIAL_REVIEWS,
  orders: INITIAL_ORDERS,
  transactions: INITIAL_TRANSACTIONS,
  payouts: INITIAL_PAYOUTS,
  banners: INITIAL_BANNERS,
  notifications: INITIAL_NOTIFICATIONS,
  auditLogs: [
    {
      id: "aud-1",
      actor: "Super Admin",
      action: "Initialized Demo Sandbox",
      target: "Global Market Platform",
      timestamp: "2026-12-10T09:00:00Z",
    },
  ],
  cart: [
    { id: "ci-seed-1", productId: "prod-1", variantId: "v-1-2", storeId: "store-1", quantity: 1 },
    { id: "ci-seed-2", productId: "prod-6", variantId: "v-6-1", storeId: "store-2", quantity: 1 },
  ],
  wishlistProductIds: ["prod-6", "prod-27"],
  activeLanguage: "en",
  activeCurrency: "USD",
  activeCountry: "US",
  currentUser: {
    id: "cust-1",
    name: "Sophia Fernando",
    email: "sophia.fernando@customer-demo.example",
    role: "customer",
  },
};

interface SellerRegistrationInput {
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  countryCode: string;
  businessAddress: string;
  businessType: string;
  storeName?: string;
  ownerId?: string;
  ownerMobile?: string;
  ownerMobileCountryCode?: string;
  ownerMobileDialCode?: string;
  ownerMobileNumber?: string;
  personalEmail?: string;
  nationality?: string;
  subscriptionTier?: SellerSubscriptionTier;
  subscriptionPlan?: SellerProfile["subscriptionPlan"];
  subscriptionMonthlyFee?: number;
  submittedDocuments?: SellerDocumentMetadata[];
}

interface CheckoutInput {
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateProvince?: string;
  postalCode: string;
  countryCode: string;
  paymentMethod: PaymentMethodType;
}

interface MarketplaceContextValue extends MarketplaceState {
  isHydrated: boolean;
  demoModeEnabled: boolean;
  direction: "ltr" | "rtl";
  t: (key: keyof TranslationKeys) => string;
  formatProductPrice: (amount: number, fromCurrency: CurrencyCode) => string;
  formatUSD: (amountUSD: number) => string;
  setLanguage: (code: LanguageCode) => void;
  setCurrency: (code: CurrencyCode) => void;
  setCountry: (code: string, applySuggestedLocale?: boolean) => void;
  switchDemoRole: (role: UserRole, sellerId?: string) => void;
  loginAsCustomer: (email: string, name?: string, countryCode?: string, phone?: string) => void;
  updateCustomerProfile: (updates: Partial<Pick<CustomerAccount, "name" | "phone" | "notificationEmail" | "notificationOrders">>) => void;
  updateSellerProfile: (sellerId: string, updates: Partial<Pick<SellerProfile, "fullName" | "phone" | "businessAddress" | "businessType">>) => void;
  logoutToGuest: () => void;
  // Cart & Wishlist
  addToCart: (productId: string, quantity?: number, variantId?: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  // Checkout & Orders
  placeMultiVendorOrder: (input: CheckoutInput) => ParentOrder | null;
  updateSubOrderStatus: (subOrderId: string, status: OrderStatus, note?: string) => void;
  updateShipmentDetails: (
    subOrderId: string,
    payload: {
      deliveryMethod: DeliveryMethodType;
      courierName?: string;
      trackingNumber?: string;
      deliveryPersonName?: string;
      deliveryPersonPhone?: string;
      estimatedDeliveryDate?: string;
      shipmentStatus: OrderStatus;
      deliveryNotes?: string;
      eventLocation?: string;
    }
  ) => void;
  // Seller Registration & Store & Product CRUD
  registerSeller: (input: SellerRegistrationInput) => SellerProfile;
  updateSellerStatus: (sellerId: string, status: SellerStatus, reason?: string) => void;
  updateSellerCommission: (sellerId: string, customRate?: number) => void;
  updateStoreDetails: (storeId: string, updates: Partial<SellerStore>) => void;
  saveProduct: (product: Omit<Product, "id" | "createdAt"> & { id?: string }) => Product;
  deleteProduct: (productId: string) => void;
  // Reviews & Addresses
  addReview: (review: Omit<ProductReview, "id" | "createdAt">) => void;
  addAddress: (address: Omit<Address, "id" | "userId">) => void;
  deleteAddress: (addressId: string) => void;
  // Payouts & Admin Controls
  requestPayout: (sellerId: string, amountUSD: number, payoutMethod: string, accountSummary: string) => void;
  updatePayoutStatus: (payoutId: string, status: PayoutStatus, notes?: string, payoutReference?: string) => void;
  updatePlatformSettings: (updates: Partial<PlatformSettings>) => void;
  upsertCategory: (category: Category) => void;
  deleteCategory: (categoryId: string) => void;
  toggleLanguageActive: (code: LanguageCode) => void;
  updateCurrencyConfig: (code: CurrencyCode, updates: Partial<CurrencyConfig>) => void;
  updateCountryConfig: (code: string, updates: Partial<CountryConfig>) => void;
  upsertBanner: (banner: PromotionalBanner) => void;
  markAllNotificationsRead: () => void;
  resetDemoState: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

interface StoreSnapshot {
  state: MarketplaceState;
  isHydrated: boolean;
}

const STORE_DEFAULTS_SNAPSHOT: StoreSnapshot = {
  state: DEFAULT_STATE,
  isHydrated: true,
};

let clientSnapshot: StoreSnapshot | null = null;
const storeListeners = new Set<() => void>();

function applyUiHint(base: MarketplaceState, hint?: DemoUiHint): MarketplaceState {
  if (!hint) return base;
  return {
    ...base,
    activeLanguage: hint.lang ?? base.activeLanguage,
    activeCurrency: hint.curr ?? base.activeCurrency,
    activeCountry: hint.country ?? base.activeCountry,
    wishlistProductIds: Array.isArray(hint.wishIds) ? hint.wishIds : base.wishlistProductIds,
    cart:
      typeof hint.cartCount === "number" && hint.cartCount >= 0
        ? Array.from({ length: hint.cartCount }, (_, i) => ({
            id: `ssr-ci-${i}`,
            productId: `ssr-prod-${i}`,
            storeId: "ssr-store",
            quantity: 1,
          }))
        : base.cart,
    currentUser: {
      id: hint.id ?? base.currentUser.id,
      name: hint.name ?? base.currentUser.name,
      email: hint.email ?? base.currentUser.email,
      role: hint.role ?? base.currentUser.role,
      sellerId: hint.sellerId,
      storeId: hint.storeId,
    },
  };
}

function writeDemoUiCookie(state: MarketplaceState) {
  if (typeof document === "undefined" || !isDemoModeEnabled()) return;
  try {
    const hint: DemoUiHint = {
      id: state.currentUser.id,
      name: state.currentUser.name,
      email: state.currentUser.email,
      role: state.currentUser.role,
      sellerId: state.currentUser.sellerId,
      storeId: state.currentUser.storeId,
      lang: state.activeLanguage,
      curr: state.activeCurrency,
      country: state.activeCountry,
      wishIds: state.wishlistProductIds.slice(0, 30),
      cartCount: state.cart.reduce((sum, ci) => sum + ci.quantity, 0),
    };
    document.cookie = `${DEMO_UI_COOKIE}=${encodeURIComponent(
      JSON.stringify(hint)
    )}; Path=/; Max-Age=2592000; SameSite=Lax`;
  } catch {
    // Ignore cookie write limits
  }
}

function subscribeStore(listener: () => void): () => void {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}

function readClientSnapshot(): StoreSnapshot {
  if (typeof window === "undefined") return STORE_DEFAULTS_SNAPSHOT;
  if (clientSnapshot) return clientSnapshot;

  let nextState = DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MarketplaceState>;
      nextState = {
        ...DEFAULT_STATE,
        ...parsed,
        stores: (parsed.stores ?? DEFAULT_STATE.stores).map((st) => {
          const seed = INITIAL_STORES.find((s) => s.id === st.id);
          return seed
            ? {
                ...seed,
                ...st,
                logoUrl: st.logoUrl || seed.logoUrl,
                bannerUrl: st.bannerUrl || seed.bannerUrl,
              }
            : st;
        }),
        products: (parsed.products ?? DEFAULT_STATE.products).map((prod) => {
          const seed = INITIAL_PRODUCTS.find((p) => p.id === prod.id);
          const hasLegacySvg = prod.images.every((img) => img.startsWith("svg://"));
          return seed && hasLegacySvg ? { ...prod, images: seed.images } : prod;
        }),
        platformSettings: {
          ...DEFAULT_STATE.platformSettings,
          ...(parsed.platformSettings ?? {}),
        },
      };
    }
  } catch {
    // Ignore corrupt localStorage and start with defaults
  }

  writeDemoUiCookie(nextState);
  clientSnapshot = { state: nextState, isHydrated: true };
  return clientSnapshot;
}

function setState(updater: MarketplaceState | ((prev: MarketplaceState) => MarketplaceState)) {
  const current = readClientSnapshot();
  const nextState = typeof updater === "function" ? updater(current.state) : updater;
  if (nextState === current.state) return;
  clientSnapshot = { state: nextState, isHydrated: true };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore storage quota errors
    }
    writeDemoUiCookie(nextState);
  }
  storeListeners.forEach((listener) => listener());
}

export function MarketplaceProvider({
  children,
  initialUiHint,
}: {
  children: React.ReactNode;
  initialUiHint?: DemoUiHint;
}) {
  const serverSnapshot = useMemo<StoreSnapshot>(
    () => ({
      state: applyUiHint(DEFAULT_STATE, initialUiHint),
      isHydrated: true,
    }),
    [initialUiHint]
  );
  const getServerSnapshot = useCallback(() => serverSnapshot, [serverSnapshot]);
  const getClientSnapshot = useCallback(() => {
    const snap = readClientSnapshot();
    return snap;
  }, []);

  const { state, isHydrated } = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );

  const direction = useMemo<"ltr" | "rtl">(() => {
    const lang = state.languages.find((l) => l.code === state.activeLanguage);
    return lang?.direction ?? "ltr";
  }, [state.activeLanguage, state.languages]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dir = direction;
      document.documentElement.lang = state.activeLanguage;
    }
  }, [direction, state.activeLanguage]);

  const t = useCallback(
    (key: keyof TranslationKeys) => translate(state.activeLanguage, key),
    [state.activeLanguage]
  );

  const formatProductPrice = useCallback(
    (amount: number, fromCurrency: CurrencyCode) => {
      const converted = convertCurrency(amount, fromCurrency, state.activeCurrency, state.currencies);
      return formatMoney(converted, state.activeCurrency, state.currencies);
    },
    [state.activeCurrency, state.currencies]
  );

  const formatUSD = useCallback(
    (amountUSD: number) => {
      const converted = convertCurrency(amountUSD, "USD", state.activeCurrency, state.currencies);
      return formatMoney(converted, state.activeCurrency, state.currencies);
    },
    [state.activeCurrency, state.currencies]
  );

  const setLanguage = useCallback((code: LanguageCode) => {
    setState((s) => ({ ...s, activeLanguage: code }));
  }, []);

  const setCurrency = useCallback((code: CurrencyCode) => {
    setState((s) => ({ ...s, activeCurrency: code }));
  }, []);

  const setCountry = useCallback((code: string, applySuggestedLocale = true) => {
    setState((s) => {
      const country = s.countries.find((c) => c.code === code);
      if (!country) return { ...s, activeCountry: code };
      const currencyActive = s.currencies.some((cu) => cu.code === country.defaultCurrency && cu.isActive);
      const langActive = s.languages.some((la) => la.code === country.suggestedLanguage && la.isActive);
      return {
        ...s,
        activeCountry: code,
        activeCurrency: applySuggestedLocale && currencyActive ? country.defaultCurrency : s.activeCurrency,
        activeLanguage: applySuggestedLocale && langActive ? country.suggestedLanguage : s.activeLanguage,
      };
    });
  }, []);

  const switchDemoRole = useCallback((role: UserRole, sellerId = "sel-1") => {
    if (!isDemoModeEnabled()) {
      return;
    }
    setState((s) => {
      if (role === "super_admin") {
        return {
          ...s,
          currentUser: {
            id: "admin-1",
            name: "Platform Owner (Super Admin)",
            email: "owner@marketplace-demo.example",
            role: "super_admin",
          },
        };
      }
      if (role === "seller") {
        const seller = s.sellers.find((sel) => sel.id === sellerId) ?? s.sellers[0];
        const store = s.stores.find((st) => st.sellerId === seller.id);
        return {
          ...s,
          currentUser: {
            id: seller.userId,
            name: seller.fullName,
            email: seller.email,
            role: "seller",
            sellerId: seller.id,
            storeId: store?.id,
          },
        };
      }
      const customer = s.customers[0];
      return {
        ...s,
        currentUser: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          role: "customer",
        },
      };
    });
  }, []);

  const loginAsCustomer = useCallback(
    (email: string, name?: string, countryCode = "US", phone = "") => {
      setState((s) => {
        const existing = s.customers.find((c) => c.email.toLowerCase() === email.toLowerCase());
        if (existing) {
          return {
            ...s,
            currentUser: {
              id: existing.id,
              name: existing.name,
              email: existing.email,
              role: "customer",
            },
          };
        }
        const newCust: CustomerAccount = {
          id: `cust-${Date.now()}`,
          name: name?.trim() || email.split("@")[0],
          email,
          phone: phone.trim(),
          countryCode,
          preferredLanguage: s.activeLanguage,
          preferredCurrency: s.activeCurrency,
          notificationEmail: true,
          notificationOrders: true,
          createdAt: new Date().toISOString(),
        };
        return {
          ...s,
          customers: [newCust, ...s.customers],
          currentUser: {
            id: newCust.id,
            name: newCust.name,
            email: newCust.email,
            role: "customer",
          },
        };
      });
    },
    []
  );

  const updateCustomerProfile = useCallback(
    (
      updates: Partial<
        Pick<CustomerAccount, "name" | "phone" | "notificationEmail" | "notificationOrders">
      >
    ) => {
      setState((s) => ({
        ...s,
        customers: s.customers.map((c) =>
          c.id === s.currentUser.id ? { ...c, ...updates } : c
        ),
        currentUser: updates.name
          ? { ...s.currentUser, name: updates.name }
          : s.currentUser,
      }));
    },
    []
  );

  const updateSellerProfile = useCallback(
    (
      sellerId: string,
      updates: Partial<
        Pick<SellerProfile, "fullName" | "phone" | "businessAddress" | "businessType">
      >
    ) => {
      setState((s) => ({
        ...s,
        sellers: s.sellers.map((se) => (se.id === sellerId ? { ...se, ...updates } : se)),
      }));
    },
    []
  );

  const logoutToGuest = useCallback(() => {
    setState((s) => ({
      ...s,
      currentUser: {
        id: "guest",
        name: "Guest Shopper",
        email: "guest@marketplace-demo.example",
        role: "customer",
      },
    }));
  }, []);

  const addToCart = useCallback((productId: string, quantity = 1, variantId?: string) => {
    setState((s) => {
      const product = s.products.find((p) => p.id === productId);
      if (!product || product.stockQuantity <= 0) return s;
      const chosenVariantId = variantId ?? product.variants[0]?.id;
      const existingIndex = s.cart.findIndex(
        (ci) => ci.productId === productId && ci.variantId === chosenVariantId
      );
      if (existingIndex >= 0) {
        const nextCart = [...s.cart];
        nextCart[existingIndex] = {
          ...nextCart[existingIndex],
          quantity: Math.min(product.stockQuantity, nextCart[existingIndex].quantity + quantity),
        };
        return { ...s, cart: nextCart };
      }
      return {
        ...s,
        cart: [
          ...s.cart,
          {
            id: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            productId,
            variantId: chosenVariantId,
            storeId: product.storeId,
            quantity: Math.min(product.stockQuantity, quantity),
          },
        ],
      };
    });
  }, []);

  const updateCartQuantity = useCallback((cartItemId: string, quantity: number) => {
    setState((s) => {
      if (quantity <= 0) {
        return { ...s, cart: s.cart.filter((ci) => ci.id !== cartItemId) };
      }
      return {
        ...s,
        cart: s.cart.map((ci) => {
          if (ci.id !== cartItemId) return ci;
          const product = s.products.find((p) => p.id === ci.productId);
          const maxQty = product ? product.stockQuantity : 99;
          return { ...ci, quantity: Math.min(maxQty, quantity) };
        }),
      };
    });
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setState((s) => ({ ...s, cart: s.cart.filter((ci) => ci.id !== cartItemId) }));
  }, []);

  const clearCart = useCallback(() => {
    setState((s) => ({ ...s, cart: [] }));
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setState((s) => {
      const exists = s.wishlistProductIds.includes(productId);
      return {
        ...s,
        wishlistProductIds: exists
          ? s.wishlistProductIds.filter((id) => id !== productId)
          : [...s.wishlistProductIds, productId],
      };
    });
  }, []);

  const placeMultiVendorOrder = useCallback(
    (input: CheckoutInput): ParentOrder | null => {
      if (state.cart.length === 0) return null;
      const now = new Date().toISOString();
      const orderNum = `GLB-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const parentId = `ord-${Date.now()}`;

      // Group cart items by seller store
      const grouped = new Map<string, CartItem[]>();
      for (const item of state.cart) {
        const list = grouped.get(item.storeId) ?? [];
        list.push(item);
        grouped.set(item.storeId, list);
      }

      const subOrders: ParentOrder["subOrders"] = [];
      let totalSubtotalUSD = 0;
      let totalShippingUSD = 0;
      let storeIdx = 1;

      grouped.forEach((items, storeId) => {
        const store = state.stores.find((st) => st.id === storeId);
        const seller = state.sellers.find((se) => se.id === store?.sellerId);
        if (!store || !seller) return;

        let subSubtotalUSD = 0;
        const orderItems = items
          .map((ci, idx) => {
            const product = state.products.find((p) => p.id === ci.productId);
            if (!product) return null;
            const variant = product.variants.find((v) => v.id === ci.variantId);
            const rawUnit = variant?.priceOverride ?? product.discountPrice ?? product.basePrice;
            const unitPriceUSD = convertToUSD(rawUnit, product.baseCurrency, state.currencies);
            const lineTotalUSD = unitPriceUSD * ci.quantity;
            subSubtotalUSD += lineTotalUSD;
            const variantLabel = [variant?.size, variant?.color].filter(Boolean).join(" / ") || undefined;
            return {
              id: `oi-${Date.now()}-${storeIdx}-${idx}`,
              productId: product.id,
              variantId: variant?.id,
              productTitle: product.title,
              variantLabel,
              quantity: ci.quantity,
              unitPriceUSD,
              originalUnitPrice: rawUnit,
              originalCurrency: product.baseCurrency,
              lineTotalUSD,
            };
          })
          .filter((x): x is NonNullable<typeof x> => Boolean(x));

        const zone = store.shippingZones.find((z) => z.countryCode === input.countryCode && z.isActive);
        const rawShipFee = zone
          ? zone.freeShippingThreshold &&
            convertCurrency(subSubtotalUSD, "USD", zone.currency, state.currencies) >= zone.freeShippingThreshold
            ? 0
            : zone.baseFee
          : 18;
        const shipUSD = zone ? convertToUSD(rawShipFee, zone.currency, state.currencies) : 18;

        const ratePercent = seller.customCommissionRate ?? state.platformSettings.commissionPercent;
        const fixedFee = state.platformSettings.commissionModel !== "percentage" ? state.platformSettings.commissionFixed : 0;
        const commissionUSD = Number(((subSubtotalUSD * ratePercent) / 100 + fixedFee).toFixed(2));
        const sellerNetUSD = Number((subSubtotalUSD + shipUSD - commissionUSD).toFixed(2));

        totalSubtotalUSD += subSubtotalUSD;
        totalShippingUSD += shipUSD;

        const subId = `sub-${Date.now()}-${storeIdx}`;
        const defaultMethod = store.deliveryMethods[0] ?? "third_party_courier";
        subOrders.push({
          id: subId,
          parentOrderId: parentId,
          subOrderNumber: `${orderNum}-S${storeIdx}`,
          storeId: store.id,
          sellerId: seller.id,
          customerId: state.currentUser.id,
          customerName: input.recipientName,
          status: "pending",
          subtotalUSD: Number(subSubtotalUSD.toFixed(2)),
          shippingUSD: Number(shipUSD.toFixed(2)),
          commissionUSD,
          sellerNetUSD,
          items: orderItems,
          createdAt: now,
          updatedAt: now,
          shipment: {
            id: `shp-${Date.now()}-${storeIdx}`,
            sellerOrderId: subId,
            storeId: store.id,
            deliveryMethod: defaultMethod,
            shipmentStatus: "pending",
            estimatedDeliveryDate: new Date(Date.now() + 5 * 86400_000).toISOString().slice(0, 10),
            deliveryNotes: "Awaiting seller confirmation and dispatch arrangement.",
            events: [
              {
                id: `ev-${Date.now()}-${storeIdx}`,
                status: "pending",
                location: store.address,
                note: `Sub-order routed to ${store.storeName} for independent fulfillment`,
                timestamp: now,
              },
            ],
          },
        });
        storeIdx += 1;
      });

      const settlementCurrency = resolveSettlementCurrency(input.paymentMethod, state.activeCurrency);
      const totalUSD = Number((totalSubtotalUSD + totalShippingUSD).toFixed(2));
      const settlementAmount = Number(convertCurrency(totalUSD, "USD", settlementCurrency, state.currencies).toFixed(2));

      const newOrder: ParentOrder = {
        id: parentId,
        orderNumber: orderNum,
        customerId: state.currentUser.id,
        customerName: input.recipientName,
        customerEmail: state.currentUser.email,
        shippingAddress: {
          label: "Checkout Address",
          recipientName: input.recipientName,
          phone: input.phone,
          addressLine1: input.addressLine1,
          addressLine2: input.addressLine2,
          city: input.city,
          stateProvince: input.stateProvince,
          postalCode: input.postalCode,
          countryCode: input.countryCode,
        },
        displayCurrency: state.activeCurrency,
        settlementCurrency,
        subtotalUSD: Number(totalSubtotalUSD.toFixed(2)),
        shippingUSD: Number(totalShippingUSD.toFixed(2)),
        totalUSD,
        paymentMethod: input.paymentMethod,
        paymentStatus: "demo_simulated",
        isDemoOrder: true,
        subOrders,
        createdAt: now,
      };

      const providerLabel =
        input.paymentMethod === "stripe_demo"
          ? "Stripe (DEMO ONLY)"
          : input.paymentMethod === "paypal_demo"
          ? "PayPal (DEMO ONLY)"
          : input.paymentMethod === "cod_demo"
          ? "Cash on Delivery (DEMO ONLY)"
          : "Regional Gateway (DEMO ONLY)";

      const newTx: PaymentTransaction = {
        id: `tx-${Date.now()}`,
        orderId: parentId,
        orderNumber: orderNum,
        provider: providerLabel,
        providerRef: `DEMO-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
        currency: settlementCurrency,
        amount: settlementAmount,
        amountUSD: totalUSD,
        status: "demo_simulated",
        isDemo: true,
        createdAt: now,
      };

      setState((s) => ({
        ...s,
        orders: [newOrder, ...s.orders],
        transactions: [newTx, ...s.transactions],
        cart: [],
        // Decrement inventory quantities on checkout
        products: s.products.map((p) => {
          const orderedQty = s.cart
            .filter((ci) => ci.productId === p.id)
            .reduce((sum, ci) => sum + ci.quantity, 0);
          if (orderedQty <= 0) return p;
          return { ...p, stockQuantity: Math.max(0, p.stockQuantity - orderedQty) };
        }),
        notifications: [
          {
            id: `not-${Date.now()}`,
            userId: s.currentUser.id,
            title: `Order ${orderNum} Placed (Demo)`,
            body: `Split into ${subOrders.length} independent seller sub-order(s).`,
            link: "/account",
            isRead: false,
            createdAt: now,
          },
          ...s.notifications,
        ],
      }));

      return newOrder;
    },
    [state]
  );

  const canSellerMutate = (
    s: MarketplaceState,
    targetStoreId?: string,
    targetSellerId?: string
  ): boolean => {
    if (s.currentUser.role === "super_admin") return true;
    if (s.currentUser.role !== "seller") return false;
    const seller = s.sellers.find((se) => se.id === s.currentUser.sellerId);
    if (!seller || seller.status !== "approved") return false;
    if (targetSellerId && seller.id !== targetSellerId) return false;
    if (targetStoreId && s.currentUser.storeId !== targetStoreId) return false;
    return true;
  };

  const updateSubOrderStatus = useCallback((subOrderId: string, status: OrderStatus, note?: string) => {
    const now = new Date().toISOString();
    setState((s) => {
      const targetSub = s.orders.flatMap((o) => o.subOrders).find((sub) => sub.id === subOrderId);
      if (!targetSub || !canSellerMutate(s, targetSub.storeId)) return s;
      return {
        ...s,
        orders: s.orders.map((ord) => ({
          ...ord,
          subOrders: ord.subOrders.map((sub) => {
            if (sub.id !== subOrderId) return sub;
            return {
              ...sub,
              status,
              updatedAt: now,
              shipment: {
                ...sub.shipment,
                shipmentStatus: status,
                events: [
                  ...sub.shipment.events,
                  {
                    id: `ev-${Date.now()}`,
                    status,
                    location: "Seller Fulfillment Center",
                    note: note || `Order status updated to ${status.replace(/_/g, " ")}`,
                    timestamp: now,
                  },
                ],
              },
            };
          }),
        })),
      };
    });
  }, []);

  const updateShipmentDetails: MarketplaceContextValue["updateShipmentDetails"] = useCallback(
    (subOrderId, payload) => {
      const now = new Date().toISOString();
      setState((s) => {
        const targetSub = s.orders.flatMap((o) => o.subOrders).find((sub) => sub.id === subOrderId);
        if (!targetSub || !canSellerMutate(s, targetSub.storeId)) return s;
        return {
          ...s,
          orders: s.orders.map((ord) => ({
            ...ord,
            subOrders: ord.subOrders.map((sub) => {
              if (sub.id !== subOrderId) return sub;
              return {
                ...sub,
                status: payload.shipmentStatus,
                updatedAt: now,
                shipment: {
                  ...sub.shipment,
                  deliveryMethod: payload.deliveryMethod,
                  courierName: payload.courierName,
                  trackingNumber: payload.trackingNumber,
                  deliveryPersonName: payload.deliveryPersonName,
                  deliveryPersonPhone: payload.deliveryPersonPhone,
                  estimatedDeliveryDate: payload.estimatedDeliveryDate,
                  shipmentStatus: payload.shipmentStatus,
                  deliveryNotes: payload.deliveryNotes,
                  events: [
                    ...sub.shipment.events,
                    {
                      id: `ev-${Date.now()}`,
                      status: payload.shipmentStatus,
                      location: payload.eventLocation || "Seller Dispatch",
                      note:
                        payload.deliveryNotes ||
                        `Delivery updated via ${payload.deliveryMethod.replace(/_/g, " ")}`,
                      timestamp: now,
                    },
                  ],
                },
              };
            }),
          })),
        };
      });
    },
    []
  );

  const registerSeller = useCallback(
    (input: SellerRegistrationInput): SellerProfile => {
      const newSeller: SellerProfile = {
        id: `sel-${Date.now()}`,
        userId: `user-sel-${Date.now()}`,
        fullName: input.fullName,
        businessName: input.businessName,
        email: input.email,
        phone: input.phone,
        countryCode: input.countryCode,
        businessAddress: input.businessAddress,
        businessType: input.businessType,
        status: "pending",
        subscriptionPlan:
          input.subscriptionPlan ??
          (state.platformSettings.freeSellerRegistration ? "Free Starter" : "Pro Global"),
        subscriptionMonthlyFee:
          input.subscriptionMonthlyFee ?? state.platformSettings.sellerSubscriptionMonthlyFee,
        subscriptionStatus: "active",
        createdAt: new Date().toISOString(),
        ownerId: input.ownerId,
        ownerMobile: input.ownerMobile,
        ownerMobileCountryCode: input.ownerMobileCountryCode,
        ownerMobileDialCode: input.ownerMobileDialCode,
        ownerMobileNumber: input.ownerMobileNumber,
        personalEmail: input.personalEmail,
        nationality: input.nationality,
        subscriptionTier: input.subscriptionTier,
        submittedDocuments: input.submittedDocuments,
      };
      setState((s) => ({
        ...s,
        sellers: [newSeller, ...s.sellers],
        notifications: [
          {
            id: `not-${Date.now()}`,
            userId: "admin-1",
            title: "New Seller Application",
            body: `${input.businessName} (${input.countryCode}) submitted registration for review.`,
            link: "/admin",
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          ...s.notifications,
        ],
      }));
      return newSeller;
    },
    [state.platformSettings]
  );

  const updateSellerStatus = useCallback((sellerId: string, status: SellerStatus, reason?: string) => {
    setState((s) => {
      if (s.currentUser.role !== "super_admin") return s;
      const seller = s.sellers.find((se) => se.id === sellerId);
      if (!seller) return s;
      const existingStore = s.stores.find((st) => st.sellerId === sellerId);
      let nextStores = s.stores;

      if (status === "approved" && !existingStore) {
        const slugBase = seller.businessName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        const country = s.countries.find((c) => c.code === seller.countryCode);
        const newStore: SellerStore = {
          id: `store-${Date.now()}`,
          sellerId: seller.id,
          slug: `${slugBase}-${Math.floor(10 + Math.random() * 89)}`,
          storeName: seller.businessName,
          tagline: `Independent ${seller.businessType} in ${country?.name ?? seller.countryCode}`,
          description: `Official marketplace store of ${seller.businessName}, operating from ${seller.businessAddress}.`,
          logoText: seller.businessName.slice(0, 2).toUpperCase(),
          bannerPalette: ["#0f172a", "#1e293b"],
          contactEmail: seller.email,
          contactPhone: seller.phone,
          countryCode: seller.countryCode,
          address: seller.businessAddress,
          baseCurrency: country?.defaultCurrency ?? "USD",
          ratingAvg: 5.0,
          reviewCount: 0,
          isFeatured: false,
          isActive: true,
          accentColor: "#0f172a",
          layoutStyle: "editorial",
          shippingPolicy: "Dispatched directly by seller within 2 business days.",
          returnPolicy: "14-day return policy on unused items.",
          privacyPolicy: "Buyer data is used strictly for fulfillment.",
          socialLinks: {},
          shippingZones: [
            {
              countryCode: seller.countryCode,
              baseFee: 5,
              currency: country?.defaultCurrency ?? "USD",
              estimatedDaysMin: 1,
              estimatedDaysMax: 3,
              isActive: true,
            },
            {
              countryCode: "US",
              baseFee: 18,
              currency: country?.defaultCurrency ?? "USD",
              estimatedDaysMin: 4,
              estimatedDaysMax: 8,
              isActive: true,
            },
          ],
          deliveryMethods: ["seller_own_delivery", "third_party_courier", "customer_pickup"],
        };
        nextStores = [newStore, ...s.stores];
      } else if (existingStore) {
        nextStores = s.stores.map((st) =>
          st.sellerId === sellerId ? { ...st, isActive: status === "approved" } : st
        );
      }

      return {
        ...s,
        sellers: s.sellers.map((se) =>
          se.id === sellerId ? { ...se, status, rejectionReason: reason } : se
        ),
        stores: nextStores,
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            actor: "Super Admin",
            action: `Updated seller status to ${status}`,
            target: seller.businessName,
            timestamp: new Date().toISOString(),
          },
          ...s.auditLogs,
        ],
      };
    });
  }, []);

  const updateSellerCommission = useCallback((sellerId: string, customRate?: number) => {
    setState((s) => {
      if (s.currentUser.role !== "super_admin") return s;
      return {
        ...s,
        sellers: s.sellers.map((se) =>
          se.id === sellerId ? { ...se, customCommissionRate: customRate } : se
        ),
      };
    });
  }, []);

  const updateStoreDetails = useCallback((storeId: string, updates: Partial<SellerStore>) => {
    setState((s) => {
      if (!canSellerMutate(s, storeId)) return s;
      return {
        ...s,
        stores: s.stores.map((st) => (st.id === storeId ? { ...st, ...updates } : st)),
      };
    });
  }, []);

  const saveProduct = useCallback(
    (productInput: Omit<Product, "id" | "createdAt"> & { id?: string }): Product => {
      const id = productInput.id ?? `prod-${Date.now()}`;
      const saved: Product = {
        ...productInput,
        id,
        createdAt: new Date().toISOString(),
      };
      setState((s) => {
        if (!canSellerMutate(s, saved.storeId)) return s;
        const exists = s.products.some((p) => p.id === id);
        return {
          ...s,
          products: exists
            ? s.products.map((p) => (p.id === id ? { ...p, ...saved, createdAt: p.createdAt } : p))
            : [saved, ...s.products],
        };
      });
      return saved;
    },
    []
  );

  const deleteProduct = useCallback((productId: string) => {
    setState((s) => {
      const target = s.products.find((p) => p.id === productId);
      if (!target || !canSellerMutate(s, target.storeId)) return s;
      return {
        ...s,
        products: s.products.filter((p) => p.id !== productId),
        cart: s.cart.filter((ci) => ci.productId !== productId),
      };
    });
  }, []);

  const addReview = useCallback((review: Omit<ProductReview, "id" | "createdAt">) => {
    const newRev: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((s) => {
      const updatedReviews = [newRev, ...s.reviews];
      const prodReviews = updatedReviews.filter((r) => r.productId === review.productId);
      const avg = prodReviews.reduce((sum, r) => sum + r.rating, 0) / prodReviews.length;
      return {
        ...s,
        reviews: updatedReviews,
        products: s.products.map((p) =>
          p.id === review.productId
            ? { ...p, ratingAvg: Number(avg.toFixed(1)), reviewCount: prodReviews.length }
            : p
        ),
      };
    });
  }, []);

  const addAddress = useCallback((address: Omit<Address, "id" | "userId">) => {
    setState((s) => ({
      ...s,
      addresses: [
        ...(address.isDefault
          ? s.addresses.map((a) => (a.userId === s.currentUser.id ? { ...a, isDefault: false } : a))
          : s.addresses),
        { ...address, id: `addr-${Date.now()}`, userId: s.currentUser.id },
      ],
    }));
  }, []);

  const deleteAddress = useCallback((addressId: string) => {
    setState((s) => ({ ...s, addresses: s.addresses.filter((a) => a.id !== addressId) }));
  }, []);

  const requestPayout = useCallback(
    (sellerId: string, amountUSD: number, payoutMethod: string, accountSummary: string) => {
      setState((s) => {
        if (!canSellerMutate(s, undefined, sellerId)) return s;
        const store = s.stores.find((st) => st.sellerId === sellerId);
        const newPayout: SellerPayout = {
          id: `pay-${Date.now()}`,
          sellerId,
          storeName: store?.storeName ?? "Seller Store",
          amountUSD,
          payoutMethod,
          accountSummary,
          status: "pending",
          createdAt: new Date().toISOString(),
        };
        return { ...s, payouts: [newPayout, ...s.payouts] };
      });
    },
    []
  );

  const updatePayoutStatus = useCallback(
    (payoutId: string, status: PayoutStatus, notes?: string, payoutReference?: string) => {
      setState((s) => {
        if (s.currentUser.role !== "super_admin") return s;
        const target = s.payouts.find((p) => p.id === payoutId);
        return {
          ...s,
          payouts: s.payouts.map((p) =>
            p.id === payoutId
              ? {
                  ...p,
                  status,
                  notes: notes ?? p.notes,
                  payoutReference: payoutReference ?? p.payoutReference,
                  reviewedAt: new Date().toISOString(),
                }
              : p
          ),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actor: "Super Admin",
              action: `Marked payout ${status}`,
              target: `${target?.storeName ?? payoutId}${payoutReference ? ` (Ref: ${payoutReference})` : ""}`,
              timestamp: new Date().toISOString(),
            },
            ...s.auditLogs,
          ],
        };
      });
    },
    []
  );

  const updatePlatformSettings = useCallback((updates: Partial<PlatformSettings>) => {
    setState((s) =>
      s.currentUser.role !== "super_admin"
        ? s
        : { ...s, platformSettings: { ...s.platformSettings, ...updates } }
    );
  }, []);

  const upsertCategory = useCallback((category: Category) => {
    setState((s) => {
      if (s.currentUser.role !== "super_admin") return s;
      const exists = s.categories.some((c) => c.id === category.id);
      return {
        ...s,
        categories: exists
          ? s.categories.map((c) => (c.id === category.id ? category : c))
          : [...s.categories, category],
      };
    });
  }, []);

  const deleteCategory = useCallback((categoryId: string) => {
    setState((s) =>
      s.currentUser.role !== "super_admin"
        ? s
        : { ...s, categories: s.categories.filter((c) => c.id !== categoryId) }
    );
  }, []);

  const toggleLanguageActive = useCallback((code: LanguageCode) => {
    setState((s) =>
      s.currentUser.role !== "super_admin"
        ? s
        : {
            ...s,
            languages: s.languages.map((l) =>
              l.code === code && !l.isDefault ? { ...l, isActive: !l.isActive } : l
            ),
          }
    );
  }, []);

  const updateCurrencyConfig = useCallback((code: CurrencyCode, updates: Partial<CurrencyConfig>) => {
    setState((s) =>
      s.currentUser.role !== "super_admin"
        ? s
        : {
            ...s,
            currencies: s.currencies.map((c) => (c.code === code ? { ...c, ...updates } : c)),
          }
    );
  }, []);

  const updateCountryConfig = useCallback((code: string, updates: Partial<CountryConfig>) => {
    setState((s) =>
      s.currentUser.role !== "super_admin"
        ? s
        : {
            ...s,
            countries: s.countries.map((c) => (c.code === code ? { ...c, ...updates } : c)),
          }
    );
  }, []);

  const upsertBanner = useCallback((banner: PromotionalBanner) => {
    setState((s) => {
      if (s.currentUser.role !== "super_admin") return s;
      const exists = s.banners.some((b) => b.id === banner.id);
      return {
        ...s,
        banners: exists
          ? s.banners.map((b) => (b.id === banner.id ? banner : b))
          : [banner, ...s.banners],
      };
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  }, []);

  const resetDemoState = useCallback(() => {
    if (!isDemoModeEnabled()) return;
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      writeDemoUiCookie(DEFAULT_STATE);
    }
    clientSnapshot = { state: DEFAULT_STATE, isHydrated: true };
    storeListeners.forEach((listener) => listener());
  }, []);

  const demoModeEnabled = isDemoModeEnabled(undefined, { allowAppUrlFallback: true });

  const value: MarketplaceContextValue = {
    ...state,
    isHydrated,
    demoModeEnabled,
    direction,
    t,
    formatProductPrice,
    formatUSD,
    setLanguage,
    setCurrency,
    setCountry,
    switchDemoRole,
    loginAsCustomer,
    updateCustomerProfile,
    updateSellerProfile,
    logoutToGuest,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    placeMultiVendorOrder,
    updateSubOrderStatus,
    updateShipmentDetails,
    registerSeller,
    updateSellerStatus,
    updateSellerCommission,
    updateStoreDetails,
    saveProduct,
    deleteProduct,
    addReview,
    addAddress,
    deleteAddress,
    requestPayout,
    updatePayoutStatus,
    updatePlatformSettings,
    upsertCategory,
    deleteCategory,
    toggleLanguageActive,
    updateCurrencyConfig,
    updateCountryConfig,
    upsertBanner,
    markAllNotificationsRead,
    resetDemoState,
  };

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error("useMarketplace must be used inside MarketplaceProvider");
  }
  return ctx;
}
