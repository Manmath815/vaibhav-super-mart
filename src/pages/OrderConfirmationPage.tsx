import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Truck, MessageCircle, ArrowRight, ShoppingBag } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { useLanguage } from '../contexts/LanguageContext';
import { buildWhatsAppUrl, formatINR } from '../lib/utils';

export const OrderConfirmationPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { getOrderById, settings } = useStore();
  const { t, pick } = useLanguage();

  const order = orderId ? getOrderById(orderId) : undefined;

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-forest-900">Order not found</h1>
        <Link to="/track" className="mt-4 inline-block text-sm font-bold text-forest-700 underline">
          Search orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="overflow-hidden rounded-[32px] border border-cream-300 bg-white p-7 text-center shadow-card sm:p-10">
        <div className="mx-auto flex h-20 w-20 animate-pop items-center justify-center rounded-3xl bg-limefresh-100 text-forest-700">
          <CheckCircle2 className="h-11 w-11" />
        </div>

        <p className="mt-5 inline-flex rounded-full bg-forest-50 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-forest-700">
          Order #{order.id}
        </p>
        <h1 className="mt-3 text-2xl font-extrabold text-forest-950 sm:text-3xl">
          {t('orderPlaced')}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Thank you, <strong>{order.customerName}</strong>! Our Library Rd, Pandharkawada team is handpicking your fresh groceries right now.
        </p>

        <div className="mt-6 grid gap-3 rounded-2xl bg-cream-100 p-4 text-left text-xs sm:grid-cols-2">
          <div>
            <p className="font-bold uppercase tracking-wider text-ink-muted">Delivery Slot</p>
            <p className="mt-0.5 text-sm font-bold text-forest-900">{order.deliverySlot}</p>
          </div>
          <div>
            <p className="font-bold uppercase tracking-wider text-ink-muted">Total Amount</p>
            <p className="mt-0.5 text-sm font-extrabold text-forest-900">
              {formatINR(order.total)}{' '}
              <span className="font-semibold text-ink-muted">
                ({order.paymentMethod.toUpperCase()})
              </span>
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="font-bold uppercase tracking-wider text-ink-muted">Delivering To</p>
            <p className="mt-0.5 text-sm font-semibold text-ink">
              {order.shippingAddress.line1}, {order.shippingAddress.area}, {order.shippingAddress.city} –{' '}
              {order.shippingAddress.pincode}
            </p>
          </div>
        </div>

        <div className="mt-6 divide-y divide-cream-200 rounded-2xl border border-cream-200 text-left text-xs">
          {order.items.map((item) => (
            <div key={`${item.productId}-${item.variantLabel}`} className="flex items-center justify-between px-4 py-2.5">
              <span>
                <strong>{item.quantity}×</strong> {pick(item.productName, item.productNameMr)} ({item.variantLabel})
              </span>
              <span className="font-bold text-forest-900">{formatINR(item.lineTotal)}</span>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to={`/orders/${order.id}`}
            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-forest-700 px-6 text-sm font-bold text-cream-50 transition hover:bg-forest-800"
          >
            <Truck className="h-4 w-4 text-limefresh-300" />
            Track Live Status
          </Link>
          <a
            href={buildWhatsAppUrl(
              settings.whatsapp,
              `Hi Vaibhav Super Mart! I just placed order ${order.id} (Total: ${formatINR(order.total)}). Please confirm delivery ETA.`
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[#25D366] px-5 text-sm font-bold text-white transition hover:brightness-95"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp Store
          </a>
        </div>

        <Link
          to="/shop"
          className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-forest-700 hover:underline"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          Continue Shopping
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};
