import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, Tag, Truck, ArrowRight, ShoppingBag, Sparkles } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useStore } from '../contexts/StoreContext';
import { useLanguage } from '../contexts/LanguageContext';
import { formatINR } from '../lib/utils';
import { ProductImage } from '../components/ui/ProductImage';

export const CartPage: React.FC = () => {
  const {
    items,
    subtotal,
    itemSavings,
    appliedCoupon,
    couponDiscount,
    deliveryFee,
    freeDeliveryRemaining,
    belowMinimum,
    minimumRemaining,
    total,
    updateQty,
    removeItem,
    applyCoupon,
    removeCoupon,
    clearCart,
  } = useCart();
  const { coupons, settings } = useStore();
  const { pick, t } = useLanguage();
  const navigate = useNavigate();

  const [code, setCode] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(code);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCode('');
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-forest-50 text-forest-700">
          <ShoppingBag className="h-12 w-12" strokeWidth={1.6} />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-forest-900">{t('emptyCart')}</h1>
        <p className="mt-2 text-sm text-ink-muted">{t('emptyCartDesc')}</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-2xl bg-forest-700 px-7 text-sm font-bold text-cream-50 shadow-card transition hover:bg-forest-800"
        >
          {t('heroCta')}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-900 sm:text-3xl">Your Shopping Basket</h1>
          <p className="text-sm text-ink-muted">{items.length} unique items ready for delivery</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-bold text-red-600 hover:underline"
        >
          Clear Basket
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Items */}
        <div className="space-y-3 lg:col-span-8">
          <div className="rounded-2xl border border-forest-200 bg-forest-50/80 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-bold text-forest-800">
              <Truck className="h-4 w-4" />
              {freeDeliveryRemaining > 0 ? (
                <span>
                  Add <strong>{formatINR(freeDeliveryRemaining)}</strong> more for FREE local delivery
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-limefresh-600" />
                  {t('freeDeliveryUnlocked')}!
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-300">
              <div
                className="h-full rounded-full bg-gradient-to-r from-forest-700 to-limefresh-500 transition-all duration-500"
                style={{ width: `${Math.min(100, (subtotal / settings.freeDeliveryThreshold) * 100)}%` }}
              />
            </div>
          </div>

          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variantLabel}`}
              className="flex flex-wrap items-center gap-4 rounded-3xl border border-cream-300 bg-white p-4 shadow-card sm:flex-nowrap"
            >
              <Link
                to={`/product/${item.productId}`}
                className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream-100"
              >
                <ProductImage src={item.imageUrl} alt={item.name} className="h-full w-full" />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-forest-600">
                  {item.brand}
                </p>
                <Link
                  to={`/product/${item.productId}`}
                  className="text-sm font-extrabold text-ink hover:text-forest-700 sm:text-base"
                >
                  {pick(item.name, item.nameMr)}
                </Link>
                <p className="text-xs text-ink-muted">{item.variantLabel}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex h-9 items-center rounded-xl bg-forest-700 text-cream-50">
                  <button
                    onClick={() => updateQty(item.productId, item.variantLabel, item.quantity - 1)}
                    className="flex h-full w-8 items-center justify-center rounded-l-xl hover:bg-forest-800"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[24px] text-center text-xs font-bold">{item.quantity}</span>
                  <button
                    onClick={() => updateQty(item.productId, item.variantLabel, item.quantity + 1)}
                    disabled={item.quantity >= item.maxStock}
                    className="flex h-full w-8 items-center justify-center rounded-r-xl hover:bg-forest-800 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="w-20 text-right">
                  <p className="text-sm font-extrabold text-forest-900">
                    {formatINR(item.unitPrice * item.quantity)}
                  </p>
                  {item.mrp > item.unitPrice && (
                    <p className="text-[11px] text-ink-subtle line-through">
                      {formatINR(item.mrp * item.quantity)}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => removeItem(item.productId, item.variantLabel)}
                  className="rounded-xl p-2 text-ink-subtle transition hover:bg-red-50 hover:text-red-600"
                  aria-label="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="space-y-4 lg:col-span-4">
          {/* Coupons */}
          <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-forest-900">
              <Tag className="h-4 w-4 text-forest-700" />
              Offers & Coupons
            </h2>
            {appliedCoupon ? (
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-limefresh-50 p-3 text-xs">
                <div>
                  <p className="font-extrabold text-forest-900">{appliedCoupon.code} applied</p>
                  <p className="text-forest-700">You save {formatINR(couponDiscount)}!</p>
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
                <form onSubmit={handleApply} className="mt-3 flex gap-2">
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Enter code"
                    className="h-10 flex-1 rounded-xl border border-cream-300 bg-cream-50 px-3 text-xs font-bold uppercase outline-none focus:border-forest-600"
                  />
                  <button
                    type="submit"
                    className="h-10 rounded-xl bg-forest-700 px-4 text-xs font-bold text-cream-50 hover:bg-forest-800"
                  >
                    Apply
                  </button>
                </form>
                {couponMsg && (
                  <p className={`mt-2 text-xs font-medium ${couponMsg.ok ? 'text-forest-700' : 'text-red-600'}`}>
                    {couponMsg.text}
                  </p>
                )}
                <div className="mt-3 space-y-2">
                  {coupons
                    .filter((c) => c.isActive)
                    .map((c) => (
                      <div
                        key={c.code}
                        className="flex items-center justify-between rounded-2xl border border-dashed border-cream-400 bg-cream-50 p-2.5"
                      >
                        <div>
                          <p className="text-xs font-extrabold text-forest-900">{c.code}</p>
                          <p className="text-[10px] text-ink-muted">{c.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const res = applyCoupon(c.code);
                            setCouponMsg({ ok: res.ok, text: res.message });
                          }}
                          className="rounded-lg bg-forest-700 px-2.5 py-1 text-[10px] font-bold text-cream-50"
                        >
                          Use
                        </button>
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>

          {/* Bill */}
          <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card">
            <h2 className="text-sm font-extrabold text-forest-900">Bill Details</h2>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>{t('subtotal')}</span>
                <span className="font-semibold text-ink">{formatINR(subtotal)}</span>
              </div>
              {itemSavings > 0 && (
                <div className="flex justify-between text-forest-700">
                  <span>MRP Discount</span>
                  <span className="font-semibold">−{formatINR(itemSavings)}</span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex justify-between text-forest-700">
                  <span>Coupon Savings</span>
                  <span className="font-semibold">−{formatINR(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-muted">
                <span>{t('deliveryFee')}</span>
                <span className="font-semibold text-forest-700">
                  {deliveryFee === 0 ? t('freeDelivery') : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-cream-200 pt-3 text-lg font-extrabold text-forest-950">
                <span>{t('total')}</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            {belowMinimum && (
              <p className="mt-3 rounded-xl bg-amber-50 p-2.5 text-center text-xs font-semibold text-amber-800">
                Min order {formatINR(settings.minOrderAmount)} • Add {formatINR(minimumRemaining)} more
              </p>
            )}

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              disabled={belowMinimum}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-forest-700 text-sm font-bold text-cream-50 shadow-sm transition hover:bg-forest-800 disabled:opacity-50"
            >
              {t('checkout')}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
