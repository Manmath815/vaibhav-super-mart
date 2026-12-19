import React, { useState, useMemo } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  User,
  MapPin,
  Heart,
  Package,
  LogOut,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  Truck,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { useCart } from '../contexts/CartContext';
import { ProductCard } from '../components/ui/ProductCard';
import { formatDateShort, formatINR, getOrderStatusMeta } from '../lib/utils';

type Tab = 'profile' | 'orders' | 'addresses' | 'favorites';

export const AccountPage: React.FC = () => {
  const {
    user,
    addresses,
    favorites,
    logout,
    updateProfile,
    saveAddress,
    deleteAddress,
    setDefaultAddress,
  } = useAuth();
  const { orders, products, showToast } = useStore();
  const { reorderFromOrder } = useCart();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialTab = (searchParams.get('tab') as Tab) || 'orders';
  const [tab, setTab] = useState<Tab>(initialTab);

  // Profile form
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');

  // Address form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrArea, setAddrArea] = useState('Gandhi Ward (Library Rd)');
  const [addrPin, setAddrPin] = useState('445302');

  const myOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(
      (o) => o.userId === user.id || o.customerEmail.toLowerCase() === user.email.toLowerCase()
    );
  }, [orders, user]);

  const favProducts = useMemo(
    () => products.filter((p) => favorites.includes(p.id)),
    [products, favorites]
  );

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-forest-50 text-forest-700">
          <User className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-forest-900">Sign in to your account</h1>
        <p className="mt-2 text-sm text-ink-muted">
          View previous orders, reorder in one tap, save delivery addresses, and manage favourites.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/login"
            className="inline-flex h-11 items-center rounded-2xl bg-forest-700 px-6 text-sm font-bold text-cream-50"
          >
            Sign In / Register
          </Link>
          <Link
            to="/track"
            className="inline-flex h-11 items-center rounded-2xl border border-cream-300 bg-white px-5 text-sm font-bold text-forest-800"
          >
            Track Guest Order
          </Link>
        </div>
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName, phone });
    showToast('Profile updated');
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine1.trim()) return;
    saveAddress({
      label: addrLabel,
      recipientName: user.fullName,
      phone: user.phone || '9822000000',
      line1: addrLine1.trim(),
      area: addrArea.trim(),
      city: 'Pandharkawada',
      pincode: addrPin.trim(),
      distanceKm: 1.5,
      isDefault: addresses.length === 0,
    });
    setAddrLine1('');
    setShowAddrForm(false);
    showToast('Address saved');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header banner */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-forest-900 p-6 text-cream-50 shadow-card">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-limefresh-400 text-xl font-black text-forest-950">
            {user.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-extrabold">{user.fullName}</h1>
            <p className="text-xs text-cream-200/80">
              {user.email} • {user.phone || 'No phone added'}
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="inline-flex h-10 items-center gap-2 rounded-2xl bg-white/10 px-4 text-xs font-bold text-cream-50 transition hover:bg-white/20"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'orders' as Tab, label: `Orders (${myOrders.length})`, icon: Package },
          { id: 'favorites' as Tab, label: `Favourites (${favProducts.length})`, icon: Heart },
          { id: 'addresses' as Tab, label: `Addresses (${addresses.length})`, icon: MapPin },
          { id: 'profile' as Tab, label: 'Profile Settings', icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-2xl px-4 text-xs font-bold transition ${
                active
                  ? 'bg-forest-700 text-cream-50 shadow-sm'
                  : 'border border-cream-300 bg-white text-ink-muted hover:border-forest-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {myOrders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-cream-400 bg-white p-12 text-center">
              <Package className="mx-auto h-10 w-10 text-forest-400" />
              <p className="mt-3 text-base font-bold text-ink">No orders yet</p>
              <Link
                to="/shop"
                className="mt-4 inline-flex h-10 items-center rounded-2xl bg-forest-700 px-5 text-xs font-bold text-cream-50"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            myOrders.map((order) => {
              const meta = getOrderStatusMeta(order.status);
              return (
                <div
                  key={order.id}
                  className="rounded-3xl border border-cream-300 bg-white p-5 shadow-card"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-extrabold text-forest-950">{order.id}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.bg} ${meta.text}`}>
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-xs text-ink-muted">
                        {formatDateShort(order.createdAt)} • {order.items.length} items •{' '}
                        {order.paymentMethod.toUpperCase()}
                      </p>
                    </div>
                    <p className="text-lg font-extrabold text-forest-900">{formatINR(order.total)}</p>
                  </div>
                  <p className="mt-3 text-xs text-ink-muted">
                    {order.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      to={`/orders/${order.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cream-300 px-3.5 text-xs font-bold text-ink hover:bg-cream-100"
                    >
                      <Truck className="h-3.5 w-3.5 text-forest-700" />
                      Track Order
                    </Link>
                    <button
                      type="button"
                      onClick={() => reorderFromOrder(order)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-forest-700 px-3.5 text-xs font-bold text-cream-50 hover:bg-forest-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reorder Basket
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'favorites' && (
        <div>
          {favProducts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-cream-400 bg-white p-12 text-center">
              <Heart className="mx-auto h-10 w-10 text-forest-400" />
              <p className="mt-3 text-base font-bold text-ink">No favourite items yet</p>
              <p className="mt-1 text-xs text-ink-muted">
                Tap the heart icon on any product to save it here for quick shopping.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">
              {favProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`rounded-3xl border-2 bg-white p-5 shadow-sm ${
                  addr.isDefault ? 'border-forest-700' : 'border-cream-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-forest-50 px-3 py-0.5 text-[11px] font-bold text-forest-800">
                    {addr.label}
                  </span>
                  {addr.isDefault && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-forest-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Default
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm font-bold text-ink">{addr.recipientName}</p>
                <p className="mt-1 text-xs text-ink-muted">
                  {addr.line1}, {addr.area}, {addr.city} – {addr.pincode}
                </p>
                <div className="mt-4 flex gap-3 text-xs font-bold">
                  {!addr.isDefault && (
                    <button
                      onClick={() => setDefaultAddress(addr.id)}
                      className="text-forest-700 hover:underline"
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    onClick={() => deleteAddress(addr.id)}
                    className="inline-flex items-center gap-1 text-red-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {!showAddrForm ? (
            <button
              onClick={() => setShowAddrForm(true)}
              className="inline-flex h-11 items-center gap-2 rounded-2xl bg-forest-700 px-5 text-xs font-bold text-cream-50"
            >
              <Plus className="h-4 w-4" /> Add New Address
            </button>
          ) : (
            <form
              onSubmit={handleAddAddress}
              className="grid gap-3 rounded-3xl border border-cream-300 bg-white p-5 shadow-card sm:grid-cols-2"
            >
              <h3 className="text-sm font-extrabold text-forest-900 sm:col-span-2">
                New Delivery Address
              </h3>
              <select
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                className="h-10 rounded-xl border border-cream-300 bg-cream-50 px-3 text-xs font-bold"
              >
                <option>Home</option>
                <option>Office</option>
                <option>Parents</option>
              </select>
              <input
                required
                value={addrPin}
                onChange={(e) => setAddrPin(e.target.value)}
                placeholder="Pincode (e.g. 445302)"
                className="h-10 rounded-xl border border-cream-300 bg-cream-50 px-3 text-xs"
              />
              <input
                required
                value={addrLine1}
                onChange={(e) => setAddrLine1(e.target.value)}
                placeholder="Flat / House No., Building & Road"
                className="h-10 rounded-xl border border-cream-300 bg-cream-50 px-3 text-xs sm:col-span-2"
              />
              <input
                required
                value={addrArea}
                onChange={(e) => setAddrArea(e.target.value)}
                placeholder="Area / Locality"
                className="h-10 rounded-xl border border-cream-300 bg-cream-50 px-3 text-xs sm:col-span-2"
              />
              <div className="flex gap-2 sm:col-span-2">
                <button
                  type="submit"
                  className="h-10 rounded-xl bg-forest-700 px-5 text-xs font-bold text-cream-50"
                >
                  Save Address
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddrForm(false)}
                  className="h-10 rounded-xl border border-cream-300 px-4 text-xs font-bold text-ink"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-lg space-y-4 rounded-3xl border border-cream-300 bg-white p-6 shadow-card"
        >
          <h2 className="text-base font-extrabold text-forest-900">Edit Profile</h2>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink">Full Name</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink">Email</label>
            <input
              disabled
              value={user.email}
              className="h-11 w-full rounded-xl border border-cream-200 bg-cream-100 px-3.5 text-sm text-ink-muted"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink">Phone Number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-2xl bg-forest-700 px-6 text-sm font-bold text-cream-50 hover:bg-forest-800"
          >
            Save Changes
          </button>
        </form>
      )}
    </div>
  );
};
