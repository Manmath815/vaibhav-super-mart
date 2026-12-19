import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Package,
  CheckCircle2,
  Box,
  Bike,
  Home,
  Printer,
  RotateCcw,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import type { OrderStatus } from '../types';
import {
  buildWhatsAppUrl,
  formatDateTime,
  formatINR,
  getOrderStatusMeta,
} from '../lib/utils';

const STEPS: { status: OrderStatus; label: string; labelMr: string; icon: React.ElementType }[] = [
  { status: 'placed', label: 'Order Placed', labelMr: 'ऑर्डर नोंदवली', icon: Package },
  { status: 'confirmed', label: 'Confirmed', labelMr: 'पुष्टी झाली', icon: CheckCircle2 },
  { status: 'packing', label: 'Packing Fresh', labelMr: 'पॅकिंग सुरू', icon: Box },
  { status: 'out_for_delivery', label: 'Out for Delivery', labelMr: 'डिलिव्हरीसाठी निघाली', icon: Bike },
  { status: 'delivered', label: 'Delivered', labelMr: 'पोहोचवली', icon: Home },
];

export const OrderTrackingPage: React.FC = () => {
  const { orderId: routeOrderId } = useParams<{ orderId?: string }>();
  const navigate = useNavigate();
  const { getOrderById, orders, settings } = useStore();
  const { reorderFromOrder } = useCart();
  const { lang, pick } = useLanguage();

  const [lookupId, setLookupId] = useState(routeOrderId || '');
  const activeOrder = routeOrderId ? getOrderById(routeOrderId) : undefined;
  const meta = activeOrder ? getOrderStatusMeta(activeOrder.status) : null;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupId.trim()) return;
    navigate(`/orders/${encodeURIComponent(lookupId.trim().toUpperCase())}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="no-print mb-6 text-center">
        <h1 className="text-2xl font-extrabold text-forest-900 sm:text-3xl">
          {lang === 'mr' ? 'तुमची ऑर्डर ट्रॅक करा' : 'Track Your Order'}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Enter your Order ID (try <strong>VSM-1044</strong> or <strong>VSM-1045</strong>) for live status
        </p>
        <form onSubmit={handleLookup} className="mx-auto mt-4 flex max-w-md gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Order ID (e.g. VSM-1044)"
              className="h-11 w-full rounded-2xl border border-cream-300 bg-white pl-10 pr-3 text-sm font-bold uppercase outline-none focus:border-forest-600"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-2xl bg-forest-700 px-5 text-sm font-bold text-cream-50 hover:bg-forest-800"
          >
            Track
          </button>
        </form>
      </div>

      {!activeOrder ? (
        <div className="rounded-3xl border border-cream-300 bg-white p-8 text-center shadow-card">
          {routeOrderId ? (
            <>
              <p className="text-base font-bold text-ink">No order found with ID “{routeOrderId}”</p>
              <p className="mt-1 text-sm text-ink-muted">
                Please double-check your Order ID from your confirmation receipt.
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-bold text-forest-800">Recent Live Demo Orders</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {orders.slice(0, 4).map((o) => {
                  const m = getOrderStatusMeta(o.status);
                  return (
                    <Link
                      key={o.id}
                      to={`/orders/${o.id}`}
                      className="rounded-2xl border border-cream-300 bg-cream-50 px-4 py-2.5 text-xs font-bold transition hover:border-forest-600"
                    >
                      <span className="text-forest-900">{o.id}</span>
                      <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] ${m.bg} ${m.text}`}>
                        {m.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-6 rounded-[32px] border border-cream-300 bg-white p-6 shadow-card sm:p-8">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-cream-200 pb-5">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-extrabold text-forest-950">{activeOrder.id}</h2>
                {meta && (
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${meta.bg} ${meta.text}`}>
                    {lang === 'mr' ? meta.labelMr : meta.label}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Placed on {formatDateTime(activeOrder.createdAt)} • {activeOrder.deliverySlot}
              </p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cream-300 px-3 text-xs font-bold text-ink hover:bg-cream-100"
              >
                <Printer className="h-3.5 w-3.5" />
                Invoice
              </button>
              <button
                type="button"
                onClick={() => reorderFromOrder(activeOrder)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-forest-700 px-3 text-xs font-bold text-cream-50 hover:bg-forest-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reorder
              </button>
            </div>
          </div>

          {/* Live Status Timeline */}
          {activeOrder.status !== 'cancelled' && meta && (
            <div className="py-2">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const done = meta.step >= idx;
                  const current = meta.step === idx;
                  return (
                    <div
                      key={step.status}
                      className={`relative flex flex-col items-center rounded-2xl p-3 text-center transition ${
                        current
                          ? 'bg-limefresh-100 ring-2 ring-forest-700'
                          : done
                          ? 'bg-forest-50'
                          : 'bg-cream-100 opacity-60'
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${
                          done ? 'bg-forest-700 text-limefresh-300' : 'bg-cream-300 text-ink-muted'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className="mt-2 text-[11px] font-extrabold text-forest-900">
                        {lang === 'mr' ? step.labelMr : step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Items & Details */}
          <div className="grid gap-6 md:grid-cols-12">
            <div className="md:col-span-7">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-forest-800">
                Items in Order ({activeOrder.items.length})
              </h3>
              <div className="mt-3 divide-y divide-cream-200 rounded-2xl border border-cream-200">
                {activeOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantLabel}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-ink">{pick(item.productName, item.productNameMr)}</p>
                      <p className="text-[11px] text-ink-muted">
                        {item.quantity} × {item.variantLabel} ({formatINR(item.unitPrice)})
                      </p>
                    </div>
                    <span className="font-extrabold text-forest-900">{formatINR(item.lineTotal)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 md:col-span-5">
              <div className="rounded-2xl bg-cream-100 p-4 text-xs">
                <p className="font-extrabold uppercase tracking-wider text-forest-800">
                  Delivery Address
                </p>
                <p className="mt-1.5 font-bold text-ink">{activeOrder.customerName}</p>
                <p className="text-ink-muted">
                  {activeOrder.shippingAddress.line1}, {activeOrder.shippingAddress.area},{' '}
                  {activeOrder.shippingAddress.city} – {activeOrder.shippingAddress.pincode}
                </p>
                <p className="mt-1 font-semibold text-ink-muted">Phone: {activeOrder.customerPhone}</p>
              </div>

              <div className="rounded-2xl bg-cream-100 p-4 text-xs">
                <p className="font-extrabold uppercase tracking-wider text-forest-800">
                  Payment Summary
                </p>
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between text-ink-muted">
                    <span>Subtotal</span>
                    <span>{formatINR(activeOrder.subtotal)}</span>
                  </div>
                  {activeOrder.discount > 0 && (
                    <div className="flex justify-between text-forest-700">
                      <span>Discount</span>
                      <span>−{formatINR(activeOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-ink-muted">
                    <span>Delivery</span>
                    <span>{activeOrder.deliveryFee === 0 ? 'Free' : formatINR(activeOrder.deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between border-t border-cream-300 pt-2 text-sm font-extrabold text-forest-950">
                    <span>Total ({activeOrder.paymentMethod.toUpperCase()})</span>
                    <span>{formatINR(activeOrder.total)}</span>
                  </div>
                </div>
              </div>

              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  `Hi Vaibhav Super Mart! Checking status of my order ${activeOrder.id}.`
                )}
                target="_blank"
                rel="noreferrer"
                className="no-print flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] text-xs font-bold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Need Help? Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
