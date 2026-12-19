import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Search,
  ShoppingBag,
  User,
  ChevronDown,
  Globe,
  ShieldCheck,
  Clock,
  Truck,
  X,
  LogOut,
  Package,
  Heart,
  Sparkles,
} from 'lucide-react';
import { Logo } from '../ui/Logo';
import { ProductImage } from '../ui/ProductImage';
import { useLanguage } from '../../contexts/LanguageContext';
import { useStore } from '../../contexts/StoreContext';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatINR, formatTime12h, isStoreOpenNow } from '../../lib/utils';

export const Header: React.FC = () => {
  const { lang, toggleLang, t, pick } = useLanguage();
  const { settings, products, deliveryLocation, setLocationModalOpen } = useStore();
  const { itemCount, subtotal, setDrawerOpen } = useCart();
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const isOpen = isStoreOpenNow(settings.openingHour, settings.closingHour);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.isActive &&
          (p.name.toLowerCase().includes(q) ||
            p.nameMr.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.categoryId.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [query, products]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    navigate(query.trim() ? `/shop?q=${encodeURIComponent(query.trim())}` : '/shop');
  };

  return (
    <header className="sticky top-0 z-50 bg-cream-50/95 backdrop-blur-md">
      {/* Top announcement strip */}
      <div className="bg-forest-900 text-cream-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-[11px] font-medium sm:px-6">
          <div className="flex items-center gap-3 overflow-hidden">
            <span className="inline-flex shrink-0 items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isOpen ? 'bg-limefresh-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              {isOpen ? t('openNow') : t('closedNow')}: {formatTime12h(settings.openingHour)} –{' '}
              {formatTime12h(settings.closingHour)}
            </span>
            <span className="hidden text-cream-300/40 sm:inline">|</span>
            <span className="hidden truncate items-center gap-1 text-limefresh-300 sm:inline-flex">
              <Sparkles className="h-3 w-3" />
              Free local delivery above {formatINR(settings.freeDeliveryThreshold)} • Library Rd, Pandharkawada
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Link to="/track" className="hidden items-center gap-1 hover:text-limefresh-300 md:inline-flex">
              <Truck className="h-3 w-3" />
              {t('trackOrder')}
            </Link>
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-bold text-limefresh-300 transition hover:bg-white/20"
              aria-label="Switch language"
            >
              <Globe className="h-3 w-3" />
              {lang === 'en' ? 'मराठी' : 'English'}
            </button>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="border-b border-cream-300/80 shadow-[0_2px_16px_rgba(19,78,46,0.04)]">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
          {/* Logo */}
          <Link to="/" className="group shrink-0">
            <Logo />
          </Link>

          {/* Delivery location selector */}
          <button
            type="button"
            onClick={() => setLocationModalOpen(true)}
            className="hidden shrink-0 items-center gap-2 rounded-2xl border border-cream-300 bg-white px-3 py-1.5 text-left transition hover:border-forest-400 lg:flex"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-limefresh-100 text-forest-800">
              <MapPin className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-forest-700">
                <Clock className="h-2.5 w-2.5" />
                {deliveryLocation.etaMins} mins
              </div>
              <div className="flex max-w-[140px] items-center gap-1 text-xs font-bold text-ink">
                <span className="truncate">{deliveryLocation.area}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
              </div>
            </div>
          </button>

          {/* Search bar with suggestions */}
          <div ref={searchRef} className="relative flex-1">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-700" />
              <input
                type="text"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="h-11 w-full rounded-2xl border border-cream-300 bg-white pl-10 pr-9 text-sm font-medium text-ink shadow-sm outline-none transition placeholder:text-ink-subtle focus:border-forest-600 focus:ring-4 focus:ring-forest-700/10"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-muted hover:bg-cream-200"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>

            {/* Instant Search Dropdown */}
            {searchFocused && query.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-3xl border border-cream-300 bg-white shadow-float">
                {suggestions.length > 0 ? (
                  <>
                    <div className="divide-y divide-cream-200">
                      {suggestions.map((p) => (
                        <Link
                          key={p.id}
                          to={`/product/${p.id}`}
                          onClick={() => {
                            setSearchFocused(false);
                            setQuery('');
                          }}
                          className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-forest-50/70"
                        >
                          <ProductImage
                            src={p.imageUrl}
                            alt={p.name}
                            className="h-11 w-11 shrink-0 rounded-xl bg-cream-100"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-ink">
                              {pick(p.name, p.nameMr)}
                            </p>
                            <p className="text-[11px] text-ink-muted">
                              {p.brand} • {p.unit}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-extrabold text-forest-800">
                            {formatINR(p.price)}
                          </span>
                        </Link>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="block w-full bg-cream-100 px-4 py-2.5 text-center text-xs font-bold text-forest-800 transition hover:bg-forest-50"
                    >
                      View all results for “{query}”
                    </button>
                  </>
                ) : (
                  <div className="px-4 py-6 text-center text-sm text-ink-muted">
                    {t('noResults')} “{query}”
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right action buttons */}
          <div className="hidden items-center gap-2 md:flex">
            {/* Admin shortcut */}
            <Link
              to={isAdmin ? '/admin' : '/admin/login'}
              className="inline-flex h-10 items-center gap-1.5 rounded-2xl border border-cream-300 bg-white px-3 text-xs font-bold text-ink-muted transition hover:border-forest-400 hover:text-forest-800"
              title="Admin Portal"
            >
              <ShieldCheck className="h-4 w-4 text-forest-700" />
              <span className="hidden xl:inline">{t('admin')}</span>
            </Link>

            {/* Account / Login */}
            {user ? (
              <div ref={accountRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="inline-flex h-10 items-center gap-2 rounded-2xl border border-cream-300 bg-white px-3 text-xs font-bold text-ink transition hover:border-forest-400"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest-700 text-[11px] font-bold text-limefresh-300">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[90px] truncate">{user.fullName.split(' ')[0]}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
                </button>
                {accountMenuOpen && (
                  <div className="absolute right-0 top-[calc(100%+8px)] w-52 overflow-hidden rounded-2xl border border-cream-300 bg-white p-1.5 shadow-float">
                    <div className="border-b border-cream-200 px-3 py-2">
                      <p className="truncate text-xs font-bold text-ink">{user.fullName}</p>
                      <p className="truncate text-[11px] text-ink-muted">{user.email}</p>
                    </div>
                    <Link
                      to="/account"
                      onClick={() => setAccountMenuOpen(false)}
                      className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-ink hover:bg-forest-50"
                    >
                      <User className="h-3.5 w-3.5 text-forest-700" />
                      My Profile
                    </Link>
                    <Link
                      to="/account?tab=orders"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-ink hover:bg-forest-50"
                    >
                      <Package className="h-3.5 w-3.5 text-forest-700" />
                      Order History
                    </Link>
                    <Link
                      to="/account?tab=favorites"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-ink hover:bg-forest-50"
                    >
                      <Heart className="h-3.5 w-3.5 text-forest-700" />
                      Favourites
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-forest-700 hover:bg-forest-50"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        logout();
                        setAccountMenuOpen(false);
                        navigate('/');
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-cream-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex h-10 items-center gap-1.5 rounded-2xl border border-cream-300 bg-white px-4 text-xs font-bold text-ink transition hover:border-forest-400 hover:text-forest-800"
              >
                <User className="h-4 w-4 text-forest-700" />
                {t('login')}
              </Link>
            )}

            {/* Cart Trigger */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="group relative inline-flex h-10 items-center gap-2 rounded-2xl bg-forest-700 px-4 text-xs font-bold text-cream-50 shadow-sm transition hover:bg-forest-800 active:scale-95"
            >
              <ShoppingBag className="h-4 w-4 text-limefresh-300" />
              {itemCount > 0 ? (
                <div className="flex items-center gap-1.5 leading-none">
                  <span>{formatINR(subtotal)}</span>
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-limefresh-400 px-1 text-[10px] font-extrabold text-forest-950">
                    {itemCount}
                  </span>
                </div>
              ) : (
                <span>{t('cart')}</span>
              )}
            </button>
          </div>

          {/* Mobile compact cart button */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-forest-700 text-cream-50 md:hidden"
            aria-label="Open cart"
          >
            <ShoppingBag className="h-4 w-4" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-limefresh-400 px-1 text-[10px] font-extrabold text-forest-950 ring-2 ring-cream-50">
                {itemCount}
              </span>
            )}
          </button>
        </div>

        {/* Mobile location row */}
        <div className="flex items-center justify-between border-t border-cream-200 bg-cream-50 px-4 py-1.5 lg:hidden">
          <button
            type="button"
            onClick={() => setLocationModalOpen(true)}
            className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-forest-800"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-limefresh-600" />
            <span className="truncate">
              {t('deliverTo')}: <strong>{deliveryLocation.area}</strong> ({deliveryLocation.etaMins}m)
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          </button>
          <Link to="/shop" className="shrink-0 text-xs font-bold text-forest-700">
            {t('shopAll')} →
          </Link>
        </div>
      </div>
    </header>
  );
};
