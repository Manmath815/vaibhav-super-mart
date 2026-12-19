import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, Tag, ShoppingBag, Truck, ArrowRight, Sparkles } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useStore } from '../../contexts/StoreContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatINR } from '../../lib/utils';
import { ProductImage } from '../ui/ProductImage';

export const CartDrawer: React.FC = () => {
  const {
    items,
    itemCount,
    subtotal,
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
    updateQty,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { settings, coupons } = useStore();
  const { pick, t } = useLanguage();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!drawerOpen) return null;

  const freeThresholdProgress = Math.min(100, (subtotal / settings.freeDeliveryThreshold) * 100);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  const handleCheckout = () => {
    setDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-[95] flex justify-end bg-forest-950/45 backdrop-blur-[2px]" onClick={() => setDrawerOpen(false)}>
      <aside
        className="flex h-full w-full max-w-md animate-slide-in-right flex-col bg-cream-50 shadow-float"
        onClick={(e) => e.stopPropagation()}
        aria-label="Shopping Cart"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cream-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-ink">{t('cart')}</h2>
              <p className="text-[11px] font-medium text-ink-muted">
                {itemCount} {itemCount === 1 ? 'item' : 'items'} • Delivery in ~20 mins
              </p>
            </div>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="rounded-xl p-2 text-ink-muted transition hover:bg-cream-200 hover:text-ink"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free delivery bar */}
        {items.length > 0 && (
          <div className="border-b border-cream-200 bg-forest-50/70 px-5 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-forest-800">
              <Truck className="h-4 w-4 shrink-0 text-forest-700" />
              {freeDeliveryRemaining > 0 ? (
                <span>
                  {t('freeDeliveryUnlock')}: <strong>{formatINR(freeDeliveryRemaining)}</strong>
                </span>
              ) : (
                <span className="flex items-center gap-1 text-forest-700">
                  <Sparkles className="h-3.5 w-3.5 text-limefresh-600" />
                  {t('freeDeliveryUnlocked')}!
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-300">
              <div
                className="h-full rounded-full bg-gradient-to-r from-forest-600 to-limefresh-500 transition-all duration-500"
                style={{ width: `${freeThresholdProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-forest-50 text-forest-600">
                <ShoppingBag className="h-10 w-10" strokeWidth={1.6} />
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink">{t('emptyCart')}</h3>
              <p className="mt-1.5 max-w-xs text-sm text-ink-muted">{t('emptyCartDesc')}</p>
              <Link
                to="/shop"
                onClick={() => setDrawerOpen(false)}
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-forest-700 px-6 py-3 text-sm font-bold text-cream-50 shadow-sm transition hover:bg-forest-800"
              >
                {t('heroCta')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantLabel}`}
                  className="flex gap-3 rounded-2xl border border-cream-200 bg-white p-3 shadow-sm"
                >
                  <Link
                    to={`/product/${item.productId}`}
                    onClick={() => setDrawerOpen(false)}
                    className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream-100"
                  >
                    <ProductImage src={item.imageUrl} alt={item.name} className="h-full w-full" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.productId}`}
                        onClick={() => setDrawerOpen(false)}
                        className="line-clamp-1 text-sm font-bold text-ink hover:text-forest-700"
                      >
                        {pick(item.name, item.nameMr)}
                      </Link>
                      <button
                        onClick={() => removeItem(item.productId, item.variantLabel)}
                        className="text-ink-subtle transition hover:text-red-500"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] font-medium text-ink-muted">{item.variantLabel}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-extrabold text-forest-900">
                          {formatINR(item.unitPrice * item.quantity)}
                        </span>
                        {item.mrp > item.unitPrice && (
                          <span className="text-[11px] text-ink-subtle line-through">
                            {formatINR(item.mrp * item.quantity)}
                          </span>
                        )}
                      </div>
                      <div className="flex h-8 items-center rounded-xl bg-forest-700 text-cream-50">
                        <button
                          onClick={() => updateQty(item.productId, item.variantLabel, item.quantity - 1)}
                          className="flex h-full w-7 items-center justify-center rounded-l-xl hover:bg-forest-800"
                          aria-label="Decrease"
                        >
                          <Minus className="h-3 w-3" strokeWidth={2.5} />
                        </button>
                        <span className="min-w-[20px] text-center text-xs font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.productId, item.variantLabel, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="flex h-full w-7 items-center justify-center rounded-r-xl hover:bg-forest-800 disabled:opacity-40"
                          aria-label="Increase"
                        >
                          <Plus className="h-3 w-3" strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Coupon section */}
              <div className="rounded-2xl border border-dashed border-forest-300 bg-white p-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-forest-800">
                  <Tag className="h-3.5 w-3.5" />
                  Apply Coupon
                </p>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between rounded-xl bg-limefresh-50 px-3 py-2 text-xs">
                    <div>
                      <span className="font-extrabold text-forest-800">{appliedCoupon.code}</span>
                      <span className="ml-2 text-forest-700">saved {formatINR(couponDiscount)}!</span>
                    </div>
                    <button
                      onClick={() => {
                        removeCoupon();
                        setCouponMsg(null);
                      }}
                      className="font-bold text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <>
                    <form onSubmit={handleApply} className="flex gap-2">
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder={t('couponPlaceholder')}
                        className="h-9 flex-1 rounded-xl border border-cream-300 bg-cream-50 px-3 text-xs font-semibold uppercase outline-none focus:border-forest-600"
                      />
                      <button
                        type="submit"
                        className="h-9 rounded-xl bg-forest-700 px-3.5 text-xs font-bold text-cream-50 transition hover:bg-forest-800"
                      >
                        {t('applyCoupon')}
                      </button>
                    </form>
                    {couponMsg && (
                      <p
                        className={`mt-1.5 text-[11px] font-medium ${
                          couponMsg.ok ? 'text-forest-700' : 'text-red-600'
                        }`}
                      >
                        {couponMsg.text}
                      </p>
                    )}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {coupons
                        .filter((c) => c.isActive)
                        .slice(0, 3)
                        .map((c) => (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => {
                              const res = applyCoupon(c.code);
                              setCouponMsg({ ok: res.ok, text: res.message });
                            }}
                            className="rounded-lg border border-forest-200 bg-forest-50 px-2 py-1 text-[10px] font-bold text-forest-800 transition hover:bg-forest-100"
                          >
                            {c.code}
                          </button>
                        ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bill Summary & CTA */}
        {items.length > 0 && (
          <div className="border-t border-cream-200 bg-white px-5 py-4 shadow-[0_-6px_24px_rgba(19,78,46,0.06)]">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-ink-muted">
                <span>{t('subtotal')}</span>
                <span className="font-semibold text-ink">{formatINR(subtotal)}</span>
              </div>
              {itemSavings > 0 && (
                <div className="flex justify-between text-forest-700">
                  <span>MRP Savings</span>
                  <span className="font-semibold">−{formatINR(itemSavings)}</span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex justify-between text-forest-700">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span className="font-semibold">−{formatINR(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-muted">
                <span>{t('deliveryFee')}</span>
                <span className="font-semibold text-forest-700">
                  {deliveryFee === 0 ? t('freeDelivery') : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-cream-200 pt-2 text-base font-extrabold text-forest-900">
                <span>{t('total')}</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            {belowMinimum && (
              <p className="mt-2.5 rounded-xl bg-amber-50 px-3 py-2 text-center text-[11px] font-semibold text-amber-800">
                {t('minOrderNotice')} {formatINR(settings.minOrderAmount)} • Add{' '}
                {formatINR(minimumRemaining)} more to checkout
              </p>
            )}

            <div className="mt-3 flex gap-2">
              <Link
                to="/cart"
                onClick={() => setDrawerOpen(false)}
                className="flex h-12 items-center justify-center rounded-2xl border border-cream-300 px-4 text-xs font-bold text-ink transition hover:bg-cream-100"
              >
                View Cart
              </Link>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={belowMinimum}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-forest-700 px-5 text-sm font-bold text-cream-50 shadow-sm transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>{t('checkout')}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
