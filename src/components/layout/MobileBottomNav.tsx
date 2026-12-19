import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, Search, ShoppingBag, User, MessageCircle } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useStore } from '../../contexts/StoreContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { buildWhatsAppUrl } from '../../lib/utils';

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const { itemCount, setDrawerOpen } = useCart();
  const { settings } = useStore();
  const { t } = useLanguage();

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <>
      {/* Floating WhatsApp Support Button */}
      <a
        href={buildWhatsAppUrl(
          settings.whatsapp,
          'Hello Vaibhav Super Mart! I need help placing a grocery order.'
        )}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp Support"
        className="no-print fixed bottom-20 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-float transition hover:scale-110 active:scale-95 md:bottom-6 md:right-6 md:h-13 md:w-auto md:gap-2 md:px-4"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden text-xs font-extrabold md:inline">{t('whatsappSupport')}</span>
      </a>

      {/* App-style Bottom Tab Bar on Mobile */}
      <nav className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-cream-300 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-5 items-center">
          <Link
            to="/"
            className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
              isActive('/') ? 'text-forest-700' : 'text-ink-muted'
            }`}
          >
            <Home className="h-5 w-5" />
            <span>{t('home')}</span>
          </Link>
          <Link
            to="/shop"
            className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
              isActive('/category') ? 'text-forest-700' : 'text-ink-muted'
            }`}
          >
            <LayoutGrid className="h-5 w-5" />
            <span>{t('categories')}</span>
          </Link>
          <Link
            to="/shop?focus=search"
            className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
              isActive('/shop') ? 'text-forest-700' : 'text-ink-muted'
            }`}
          >
            <Search className="h-5 w-5" />
            <span>{t('search')}</span>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold text-ink-muted"
          >
            <div className="relative">
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-limefresh-400 px-1 text-[9px] font-extrabold text-forest-950">
                  {itemCount}
                </span>
              )}
            </div>
            <span>{t('cart')}</span>
          </button>
          <Link
            to="/account"
            className={`flex flex-col items-center gap-0.5 py-1 text-[10px] font-bold ${
              isActive('/account') || isActive('/login') ? 'text-forest-700' : 'text-ink-muted'
            }`}
          >
            <User className="h-5 w-5" />
            <span>{t('account')}</span>
          </Link>
        </div>
      </nav>
    </>
  );
};
