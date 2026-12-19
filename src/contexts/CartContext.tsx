import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { CartItem, Coupon, Order, Product } from '../types';
import { calculateDelivery } from '../lib/utils';
import { useStore } from './StoreContext';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  mrpTotal: number;
  itemSavings: number;
  appliedCoupon: Coupon | null;
  couponDiscount: number;
  deliveryFee: number;
  freeDeliveryRemaining: number;
  belowMinimum: boolean;
  minimumRemaining: number;
  total: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (product: Product, variantLabel?: string, qty?: number) => void;
  removeItem: (productId: string, variantLabel: string) => void;
  updateQty: (productId: string, variantLabel: string, qty: number) => void;
  getItemQty: (productId: string, variantLabel?: string) => number;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  clearCart: () => void;
  reorderFromOrder: (order: Order) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = 'vsm_cart_v1';
const COUPON_KEY = 'vsm_coupon_v1';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { coupons, settings, products, showToast } = useStore();
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [couponCode, setCouponCode] = useState<string>(() => localStorage.getItem(COUPON_KEY) || '');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (couponCode) localStorage.setItem(COUPON_KEY, couponCode);
    else localStorage.removeItem(COUPON_KEY);
  }, [couponCode]);

  const addItem = useCallback(
    (product: Product, variantLabel?: string, qty = 1) => {
      if (product.stock <= 0) {
        showToast('Sorry, this item is currently out of stock', 'error');
        return;
      }
      const chosen =
        product.variants.find((v) => v.label === variantLabel) ||
        product.variants[0] || {
          label: product.unit,
          price: product.price,
          mrp: product.mrp,
        };

      setItems((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.variantLabel === chosen.label
        );
        if (idx >= 0) {
          const next = [...prev];
          const updatedQty = Math.min(product.stock, next[idx].quantity + qty);
          next[idx] = { ...next[idx], quantity: updatedQty, maxStock: product.stock };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            variantLabel: chosen.label,
            name: product.name,
            nameMr: product.nameMr,
            brand: product.brand,
            imageUrl: product.imageUrl,
            unitPrice: chosen.price,
            mrp: chosen.mrp,
            quantity: Math.min(product.stock, qty),
            maxStock: product.stock,
          },
        ];
      });
      showToast(`Added ${product.name} to basket`);
    },
    [showToast]
  );

  const removeItem = useCallback((productId: string, variantLabel: string) => {
    setItems((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantLabel === variantLabel))
    );
  }, []);

  const updateQty = useCallback(
    (productId: string, variantLabel: string, qty: number) => {
      if (qty <= 0) {
        removeItem(productId, variantLabel);
        return;
      }
      setItems((prev) =>
        prev.map((i) => {
          if (i.productId !== productId || i.variantLabel !== variantLabel) return i;
          return { ...i, quantity: Math.min(i.maxStock || 99, qty) };
        })
      );
    },
    [removeItem]
  );

  const getItemQty = useCallback(
    (productId: string, variantLabel?: string) => {
      if (variantLabel) {
        return items.find((i) => i.productId === productId && i.variantLabel === variantLabel)?.quantity || 0;
      }
      return items
        .filter((i) => i.productId === productId)
        .reduce((sum, i) => sum + i.quantity, 0);
    },
    [items]
  );

  const itemCount = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((s, i) => s + i.unitPrice * i.quantity, 0), [items]);
  const mrpTotal = useMemo(() => items.reduce((s, i) => s + i.mrp * i.quantity, 0), [items]);
  const itemSavings = Math.max(0, mrpTotal - subtotal);

  const appliedCoupon = useMemo(() => {
    if (!couponCode) return null;
    const c = coupons.find((x) => x.code === couponCode.toUpperCase() && x.isActive);
    if (!c) return null;
    if (subtotal < c.minOrderAmount) return null;
    return c;
  }, [couponCode, coupons, subtotal]);

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon || subtotal <= 0) return 0;
    if (appliedCoupon.discountType === 'flat') {
      return Math.min(subtotal, appliedCoupon.discountValue);
    }
    const raw = (subtotal * appliedCoupon.discountValue) / 100;
    return Math.round(
      appliedCoupon.maxDiscount ? Math.min(raw, appliedCoupon.maxDiscount) : raw
    );
  }, [appliedCoupon, subtotal]);

  const { deliveryFee, freeDeliveryRemaining, belowMinimum, minimumRemaining } = useMemo(
    () => calculateDelivery(subtotal, settings),
    [subtotal, settings]
  );

  const total = Math.max(0, subtotal - couponDiscount + deliveryFee);

  const applyCoupon = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const code = rawCode.trim().toUpperCase();
      if (!code) return { ok: false, message: 'Please enter a coupon code.' };
      const found = coupons.find((c) => c.code === code);
      if (!found || !found.isActive) {
        return { ok: false, message: 'Invalid or expired coupon code.' };
      }
      if (new Date(found.expiresAt) < new Date()) {
        return { ok: false, message: 'This coupon has expired.' };
      }
      if (subtotal < found.minOrderAmount) {
        return {
          ok: false,
          message: `Add ₹${found.minOrderAmount - subtotal} more to unlock ${found.code}.`,
        };
      }
      setCouponCode(found.code);
      showToast(`Coupon ${found.code} applied!`);
      return { ok: true, message: `${found.code} applied successfully!` };
    },
    [coupons, subtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setCouponCode('');
    showToast('Coupon removed', 'info');
  }, [showToast]);

  const clearCart = useCallback(() => {
    setItems([]);
    setCouponCode('');
  }, []);

  const reorderFromOrder = useCallback(
    (order: Order) => {
      let addedCount = 0;
      order.items.forEach((oi) => {
        const prod = products.find((p) => p.id === oi.productId);
        if (prod && prod.stock > 0) {
          addItem(prod, oi.variantLabel, oi.quantity);
          addedCount++;
        }
      });
      if (addedCount > 0) {
        setDrawerOpen(true);
      } else {
        showToast('Items from that order are currently out of stock', 'error');
      }
    },
    [products, addItem, showToast]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        mrpTotal,
        itemSavings,
        appliedCoupon,
        couponDiscount,
        deliveryFee,
        freeDeliveryRemaining,
        belowMinimum,
        minimumRemaining,
        total,
        drawerOpen,
        setDrawerOpen,
        addItem,
        removeItem,
        updateQty,
        getItemQty,
        applyCoupon,
        removeCoupon,
        clearCart,
        reorderFromOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
