import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  Category,
  Coupon,
  DeliveryLocation,
  Order,
  OrderStatus,
  Product,
  Review,
  StoreSettings,
} from '../types';
import {
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_SETTINGS,
} from '../data/seed';
import { generateId } from '../lib/utils';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  coupons: Coupon[];
  orders: Order[];
  reviews: Review[];
  settings: StoreSettings;
  deliveryLocation: DeliveryLocation;
  setDeliveryLocation: (loc: DeliveryLocation) => void;
  locationModalOpen: boolean;
  setLocationModalOpen: (open: boolean) => void;
  toasts: Toast[];
  showToast: (message: string, type?: Toast['type']) => void;
  dismissToast: (id: string) => void;
  // Product CRUD
  saveProduct: (product: Omit<Product, 'id' | 'createdAt'> & { id?: string }) => Product;
  deleteProduct: (id: string) => void;
  adjustStock: (productId: string, delta: number, absolute?: boolean) => void;
  // Category CRUD
  saveCategory: (cat: Omit<Category, 'id'> & { id?: string }) => Category;
  deleteCategory: (id: string) => void;
  // Coupon CRUD
  saveCoupon: (coupon: Coupon) => void;
  deleteCoupon: (code: string) => void;
  // Orders
  createOrder: (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'statusHistory'>) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  // Reviews
  addReview: (review: Omit<Review, 'id' | 'createdAt' | 'isVerified'>) => void;
  // Settings
  updateSettings: (next: Partial<StoreSettings>) => void;
  // Reset demo data
  resetDemoData: () => void;
  // Helpers
  getCategoryById: (id: string) => Category | undefined;
  getProductById: (id: string) => Product | undefined;
  getOrderById: (id: string) => Order | undefined;
  lowStockProducts: Product[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

const KEYS = {
  products: 'vsm_products_v2',
  categories: 'vsm_categories_v2',
  coupons: 'vsm_coupons_v2',
  orders: 'vsm_orders_v2',
  reviews: 'vsm_reviews_v2',
  settings: 'vsm_settings_v2',
  location: 'vsm_location_v2',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => loadJson(KEYS.products, SEED_PRODUCTS));
  const [categories, setCategories] = useState<Category[]>(() => loadJson(KEYS.categories, SEED_CATEGORIES));
  const [coupons, setCoupons] = useState<Coupon[]>(() => loadJson(KEYS.coupons, SEED_COUPONS));
  const [orders, setOrders] = useState<Order[]>(() => loadJson(KEYS.orders, SEED_ORDERS));
  const [reviews, setReviews] = useState<Review[]>(() => loadJson(KEYS.reviews, SEED_REVIEWS));
  const [settings, setSettings] = useState<StoreSettings>(() => loadJson(KEYS.settings, SEED_SETTINGS));
  const [deliveryLocation, setDeliveryLocationState] = useState<DeliveryLocation>(() =>
    loadJson(KEYS.location, {
      area: 'Gandhi Ward (Library Rd)',
      pincode: '445302',
      distanceKm: 0.4,
      etaMins: 15,
      isServiceable: true,
    })
  );
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Persist changes
  useEffect(() => {
    try {
      localStorage.setItem(KEYS.products, JSON.stringify(products));
    } catch {
      // quota guard
    }
  }, [products]);
  useEffect(() => {
    localStorage.setItem(KEYS.categories, JSON.stringify(categories));
  }, [categories]);
  useEffect(() => {
    localStorage.setItem(KEYS.coupons, JSON.stringify(coupons));
  }, [coupons]);
  useEffect(() => {
    localStorage.setItem(KEYS.orders, JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem(KEYS.reviews, JSON.stringify(reviews));
  }, [reviews]);
  useEffect(() => {
    localStorage.setItem(KEYS.settings, JSON.stringify(settings));
  }, [settings]);
  useEffect(() => {
    localStorage.setItem(KEYS.location, JSON.stringify(deliveryLocation));
  }, [deliveryLocation]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: Toast['type'] = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const setDeliveryLocation = useCallback((loc: DeliveryLocation) => {
    setDeliveryLocationState(loc);
  }, []);

  const saveProduct = useCallback(
    (input: Omit<Product, 'id' | 'createdAt'> & { id?: string }): Product => {
      if (input.id) {
        const existing = products.find((p) => p.id === input.id);
        const updated: Product = existing
          ? { ...existing, ...input, id: existing.id }
          : { ...input, id: input.id, createdAt: new Date().toISOString() };
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        showToast('Product updated successfully');
        return updated;
      }
      const created: Product = {
        ...input,
        id: generateId('prod'),
        createdAt: new Date().toISOString(),
      };
      setProducts((prev) => [created, ...prev]);
      showToast('New product added to store');
      return created;
    },
    [products, showToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast('Product removed from catalog', 'info');
    },
    [showToast]
  );

  const adjustStock = useCallback((productId: string, delta: number, absolute = false) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, stock: Math.max(0, absolute ? delta : p.stock + delta) }
          : p
      )
    );
  }, []);

  const saveCategory = useCallback(
    (cat: Omit<Category, 'id'> & { id?: string }): Category => {
      if (cat.id) {
        const existing = categories.find((c) => c.id === cat.id);
        const updated: Category = existing
          ? { ...existing, ...cat, id: existing.id }
          : { ...cat, id: cat.id };
        setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        showToast('Category updated');
        return updated;
      }
      const created: Category = { ...cat, id: cat.slug || generateId('cat') };
      setCategories((prev) => [...prev, created]);
      showToast('Category created');
      return created;
    },
    [categories, showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Category deleted', 'info');
    },
    [showToast]
  );

  const saveCoupon = useCallback(
    (coupon: Coupon) => {
      const code = coupon.code.toUpperCase().trim();
      setCoupons((prev) => {
        const exists = prev.some((c) => c.code === code);
        if (exists) return prev.map((c) => (c.code === code ? { ...coupon, code } : c));
        return [{ ...coupon, code }, ...prev];
      });
      showToast(`Coupon ${code} saved`);
    },
    [showToast]
  );

  const deleteCoupon = useCallback(
    (code: string) => {
      setCoupons((prev) => prev.filter((c) => c.code !== code));
      showToast(`Coupon ${code} deleted`, 'info');
    },
    [showToast]
  );

  const createOrder = useCallback(
    (input: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'statusHistory'>): Order => {
      const now = new Date().toISOString();
      const nextNum = 1046 + orders.length;
      const newOrder: Order = {
        ...input,
        id: `VSM-${nextNum}`,
        statusHistory: [
          {
            status: 'placed',
            timestamp: now,
            note: 'Order received at Vaibhav Super Mart',
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      setOrders((prev) => [newOrder, ...prev]);

      // Decrement stock for ordered items
      setProducts((prev) =>
        prev.map((prod) => {
          const orderedQty = input.items
            .filter((i) => i.productId === prod.id)
            .reduce((sum, i) => sum + i.quantity, 0);
          return orderedQty > 0 ? { ...prod, stock: Math.max(0, prod.stock - orderedQty) } : prod;
        })
      );

      // Increment coupon usage
      if (input.couponCode) {
        setCoupons((prev) =>
          prev.map((c) =>
            c.code === input.couponCode ? { ...c, usageCount: c.usageCount + 1 } : c
          )
        );
      }

      return newOrder;
    },
    [orders.length]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, note?: string) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          return {
            ...o,
            status,
            paymentStatus: status === 'delivered' ? 'paid' : o.paymentStatus,
            statusHistory: [...o.statusHistory, { status, timestamp: now, note }],
            updatedAt: now,
          };
        })
      );
      showToast(`Order ${orderId} updated`);
    },
    [showToast]
  );

  const addReview = useCallback(
    (review: Omit<Review, 'id' | 'createdAt' | 'isVerified'>) => {
      const created: Review = {
        ...review,
        id: generateId('rev'),
        isVerified: true,
        createdAt: new Date().toISOString(),
      };
      setReviews((prev) => [created, ...prev]);
      if (review.productId) {
        setProducts((prev) =>
          prev.map((p) => {
            if (p.id !== review.productId) return p;
            const totalScore = p.rating * p.reviewCount + review.rating;
            const nextCount = p.reviewCount + 1;
            return {
              ...p,
              reviewCount: nextCount,
              rating: Number((totalScore / nextCount).toFixed(1)),
            };
          })
        );
      }
      showToast('Thank you for your review!');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (next: Partial<StoreSettings>) => {
      setSettings((prev) => ({ ...prev, ...next }));
      showToast('Store settings saved');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    setProducts(SEED_PRODUCTS);
    setCategories(SEED_CATEGORIES);
    setCoupons(SEED_COUPONS);
    setOrders(SEED_ORDERS);
    setReviews(SEED_REVIEWS);
    setSettings(SEED_SETTINGS);
    showToast('Demo data restored', 'info');
  }, [showToast]);

  const getCategoryById = useCallback(
    (id: string) => categories.find((c) => c.id === id || c.slug === id),
    [categories]
  );

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id || p.slug === id),
    [products]
  );

  const getOrderById = useCallback(
    (id: string) => orders.find((o) => o.id.toLowerCase() === id.trim().toLowerCase()),
    [orders]
  );

  const lowStockProducts = products.filter((p) => p.isActive && p.stock <= p.lowStockThreshold);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        coupons,
        orders,
        reviews,
        settings,
        deliveryLocation,
        setDeliveryLocation,
        locationModalOpen,
        setLocationModalOpen,
        toasts,
        showToast,
        dismissToast,
        saveProduct,
        deleteProduct,
        adjustStock,
        saveCategory,
        deleteCategory,
        saveCoupon,
        deleteCoupon,
        createOrder,
        updateOrderStatus,
        addReview,
        updateSettings,
        resetDemoData,
        getCategoryById,
        getProductById,
        getOrderById,
        lowStockProducts,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
