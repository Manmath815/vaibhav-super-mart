import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  Banknote,
  Smartphone,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  AlertCircle,
} from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { useLanguage } from '../contexts/LanguageContext';
import type { Address, PaymentMethod } from '../types';
import { formatINR } from '../lib/utils';

const DELIVERY_SLOTS = [
  { id: 'Express (20-30 mins)', label: 'Express Delivery', sub: 'Arrives in 20–30 mins' },
  { id: 'Evening (5:00 PM - 8:00 PM)', label: 'Evening Slot', sub: 'Today, 5:00 – 8:00 PM' },
  { id: 'Tomorrow Morning (8:00 AM - 11:00 AM)', label: 'Tomorrow Morning', sub: 'Fresh batch, 8:00 – 11:00 AM' },
];

export const CheckoutPage: React.FC = () => {
  const {
    items,
    subtotal,
    appliedCoupon,
    couponDiscount,
    deliveryFee,
    total,
    belowMinimum,
    clearCart,
  } = useCart();
  const { user, addresses, saveAddress } = useAuth();
  const { settings, createOrder, deliveryLocation, showToast } = useStore();
  const { t, pick } = useLanguage();
  const navigate = useNavigate();

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
  const [selectedAddressId, setSelectedAddressId] = useState<string>(defaultAddr?.id || 'new');
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [line1, setLine1] = useState('');
  const [landmark, setLandmark] = useState('');
  const [area, setArea] = useState(deliveryLocation.area);
  const [pincode, setPincode] = useState(deliveryLocation.pincode);
  const [saveNewAddr, setSaveNewAddr] = useState(true);
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0].id);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isPlacing, setIsPlacing] = useState(false);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-forest-900">No items to checkout</h1>
        <p className="mt-2 text-sm text-ink-muted">Add groceries to your basket before checking out.</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-2xl bg-forest-700 px-6 text-sm font-bold text-cream-50"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (belowMinimum) {
      setError(`Minimum order amount is ${formatINR(settings.minOrderAmount)}.`);
      return;
    }

    let finalAddress: Address;
    let finalName = customerName.trim();
    let finalPhone = customerPhone.replace(/\D/g, '').slice(-10);

    if (selectedAddressId !== 'new') {
      const found = addresses.find((a) => a.id === selectedAddressId);
      if (!found) {
        setError('Please select a valid delivery address.');
        return;
      }
      finalAddress = found;
      finalName = finalName || found.recipientName;
      finalPhone = finalPhone || found.phone;
    } else {
      if (!finalName) {
        setError('Please enter your full name.');
        return;
      }
      if (finalPhone.length !== 10) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
      }
      if (!line1.trim()) {
        setError('Please enter your flat/house number and street address.');
        return;
      }
      const cleanPin = pincode.replace(/\D/g, '');
      if (cleanPin.length !== 6) {
        setError('Please enter a valid 6-digit pincode.');
        return;
      }
      if (!settings.serviceablePincodes.includes(cleanPin)) {
        setError(
          `Sorry, pincode ${cleanPin} is currently outside our ${settings.deliveryRadiusKm} km delivery radius.`
        );
        return;
      }
      const addrPayload = {
        label: 'Home',
        recipientName: finalName,
        phone: finalPhone,
        line1: line1.trim(),
        landmark: landmark.trim(),
        area: area.trim() || 'Gandhi Ward (Library Rd)',
        city: 'Pandharkawada',
        pincode: cleanPin,
        distanceKm: 1.5,
      };
      finalAddress =
        user && saveNewAddr
          ? saveAddress(addrPayload)
          : { ...addrPayload, id: `addr-guest-${Date.now()}` };
    }

    if (paymentMethod === 'upi' && upiId.trim() && !upiId.includes('@')) {
      setError('Please enter a valid UPI ID (e.g., name@okaxis).');
      return;
    }

    setIsPlacing(true);
    // Simulate brief payment gateway processing for online payment
    await new Promise((res) => setTimeout(res, paymentMethod === 'cod' ? 350 : 900));

    const order = createOrder({
      userId: user?.id,
      customerName: finalName,
      customerEmail: customerEmail.trim(),
      customerPhone: finalPhone,
      isGuest: !user,
      shippingAddress: finalAddress,
      deliverySlot,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      status: 'placed',
      items: items.map((i) => ({
        productId: i.productId,
        productName: i.name,
        productNameMr: i.nameMr,
        variantLabel: i.variantLabel,
        unitPrice: i.unitPrice,
        mrp: i.mrp,
        quantity: i.quantity,
        lineTotal: i.unitPrice * i.quantity,
        imageUrl: i.imageUrl,
      })),
      subtotal,
      discount: couponDiscount,
      couponCode: appliedCoupon?.code,
      deliveryFee,
      total,
      notes: notes.trim(),
    });

    clearCart();
    setIsPlacing(false);
    showToast(`Order ${order.id} placed successfully!`);
    navigate(`/order-confirmation/${order.id}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <Link
        to="/cart"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-forest-700 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Cart
      </Link>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-900 sm:text-3xl">Checkout</h1>
          <p className="text-sm text-ink-muted">
            {user ? `Signed in as ${user.fullName}` : 'Checking out as Guest • '}{' '}
            {!user && (
              <Link to="/login" className="font-bold text-forest-700 underline">
                Sign in for saved addresses
              </Link>
            )}
          </p>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid gap-6 lg:grid-cols-12">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Delivery Address */}
          <section className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-forest-900">
              <MapPin className="h-5 w-5 text-forest-700" />
              1. Delivery Address
            </h2>

            {addresses.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => {
                  const active = selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`rounded-2xl border-2 p-4 text-left transition ${
                        active
                          ? 'border-forest-700 bg-forest-50'
                          : 'border-cream-200 bg-cream-50/50 hover:border-forest-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase text-forest-800">
                          {addr.label}
                        </span>
                        {active && <CheckCircle2 className="h-4 w-4 text-forest-700" />}
                      </div>
                      <p className="mt-2 text-sm font-bold text-ink">{addr.recipientName}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {addr.line1}, {addr.area}, {addr.city} – {addr.pincode}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-ink-muted">+91 {addr.phone}</p>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSelectedAddressId('new')}
                  className={`flex min-h-[110px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-4 text-xs font-bold transition ${
                    selectedAddressId === 'new'
                      ? 'border-forest-700 bg-forest-50 text-forest-800'
                      : 'border-cream-400 text-ink-muted hover:border-forest-400'
                  }`}
                >
                  + Add New Delivery Address
                </button>
              </div>
            )}

            {selectedAddressId === 'new' && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Full Name *</label>
                  <input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rohan Deshmukh"
                    className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Mobile Number *</label>
                  <input
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    inputMode="numeric"
                    className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-ink">
                    Flat / House No., Building & Street *
                  </label>
                  <input
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="e.g. House 14, Library Rd, Gandhi Ward"
                    className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Landmark (Optional)</label>
                  <input
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near temple / signal"
                    className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Email (for receipt)</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Area / Locality *</label>
                  <input
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="Gandhi Ward"
                    className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Pincode *</label>
                  <input
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    maxLength={6}
                    placeholder="445302"
                    className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
                  />
                  <p className="mt-1 text-[10px] text-ink-muted">
                    Serviceable: {settings.serviceablePincodes.join(', ')}
                  </p>
                </div>
                {user && (
                  <label className="flex items-center gap-2 text-xs font-semibold text-ink sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={saveNewAddr}
                      onChange={(e) => setSaveNewAddr(e.target.checked)}
                      className="h-4 w-4 rounded accent-forest-700"
                    />
                    Save this address to my account for faster checkout
                  </label>
                )}
              </div>
            )}
          </section>

          {/* 2. Delivery Slot */}
          <section className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-forest-900">
              <Clock className="h-5 w-5 text-forest-700" />
              2. Preferred Delivery Slot
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {DELIVERY_SLOTS.map((slot) => {
                const active = deliverySlot === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setDeliverySlot(slot.id)}
                    className={`rounded-2xl border-2 p-3.5 text-left transition ${
                      active
                        ? 'border-forest-700 bg-forest-50'
                        : 'border-cream-200 hover:border-forest-300'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-forest-900">{slot.label}</p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">{slot.sub}</p>
                  </button>
                );
              })}
            </div>
            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold text-ink">
                Delivery Instructions (Optional)
              </label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Ring bell gently, leave with watchman, prefer green bananas"
                className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
              />
            </div>
          </section>

          {/* 3. Payment Method */}
          <section className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-forest-900">
              <ShieldCheck className="h-5 w-5 text-forest-700" />
              3. Payment Method
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { id: 'upi' as PaymentMethod, label: 'UPI / GPay / PhonePe', icon: Smartphone, sub: 'Instant online payment' },
                { id: 'cod' as PaymentMethod, label: 'Cash on Delivery', icon: Banknote, sub: 'Pay cash or UPI at door' },
                { id: 'card' as PaymentMethod, label: 'Credit / Debit Card', icon: CreditCard, sub: 'Visa, Mastercard, RuPay' },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`rounded-2xl border-2 p-4 text-left transition ${
                      active
                        ? 'border-forest-700 bg-forest-50'
                        : 'border-cream-200 hover:border-forest-300'
                    }`}
                  >
                    <Icon className="h-5 w-5 text-forest-700" />
                    <p className="mt-2 text-xs font-extrabold text-ink">{m.label}</p>
                    <p className="text-[11px] text-ink-muted">{m.sub}</p>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'upi' && (
              <div className="mt-4 rounded-2xl bg-cream-100 p-4">
                <label className="mb-1 block text-xs font-bold text-ink">
                  UPI ID (optional demo field)
                </label>
                <input
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis / @ybl"
                  className="h-10 w-full max-w-sm rounded-xl border border-cream-300 bg-white px-3 text-sm outline-none focus:border-forest-600"
                />
                <p className="mt-1.5 text-[11px] text-ink-muted">
                  Simulated instant UPI payment verification for demo checkout.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right column summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl border border-cream-300 bg-white p-5 shadow-card sm:p-6">
            <h2 className="text-base font-extrabold text-forest-900">Order Summary</h2>
            <div className="mt-4 max-h-60 space-y-2.5 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantLabel}`}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-ink">{pick(item.name, item.nameMr)}</p>
                    <p className="text-[11px] text-ink-muted">
                      {item.quantity} × {item.variantLabel}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-forest-900">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-cream-200 pt-4 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>{t('subtotal')}</span>
                <span className="font-semibold text-ink">{formatINR(subtotal)}</span>
              </div>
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
              <div className="flex justify-between border-t border-cream-200 pt-3 text-lg font-extrabold text-forest-950">
                <span>{t('total')}</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isPlacing || belowMinimum}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-forest-700 text-sm font-bold text-cream-50 shadow-card transition hover:bg-forest-800 disabled:opacity-60"
            >
              {isPlacing
                ? 'Confirming Order...'
                : paymentMethod === 'cod'
                ? `Place Order (${formatINR(total)})`
                : `Pay & Place Order (${formatINR(total)})`}
            </button>

            <p className="mt-3 text-center text-[11px] text-ink-muted">
              Freshness promise: Instant replacement on any damaged or stale item.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
};
