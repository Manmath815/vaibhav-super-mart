import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle, ShieldCheck } from 'lucide-react';
import { Logo } from '../ui/Logo';
import { useStore } from '../../contexts/StoreContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { buildWhatsAppUrl, formatTime12h } from '../../lib/utils';

export const Footer: React.FC = () => {
  const { settings, categories } = useStore();
  const { t, pick } = useLanguage();

  return (
    <footer className="mt-16 bg-forest-950 pb-24 text-cream-200 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Logo dark />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream-300/80">
              {t('footerDesc')}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  'Hi Vaibhav Super Mart! I would like help with my grocery order.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-limefresh-400 px-4 py-2 text-xs font-extrabold text-forest-950 transition hover:bg-limefresh-300"
              >
                <MessageCircle className="h-4 w-4" />
                {t('whatsappSupport')}
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-limefresh-300">
              {t('categories')}
            </h4>
            <ul className="mt-4 grid grid-cols-1 gap-2 text-sm">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="text-cream-300/85 transition hover:text-limefresh-300"
                  >
                    {pick(cat.name, cat.nameMr)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-limefresh-300">
              {t('quickLinks')}
            </h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link to="/shop" className="text-cream-300/85 transition hover:text-limefresh-300">
                  {t('shopAll')}
                </Link>
              </li>
              <li>
                <Link to="/shop?filter=offers" className="text-cream-300/85 transition hover:text-limefresh-300">
                  {t('todaysOffers')}
                </Link>
              </li>
              <li>
                <Link to="/track" className="text-cream-300/85 transition hover:text-limefresh-300">
                  {t('trackOrder')}
                </Link>
              </li>
              <li>
                <Link to="/account" className="text-cream-300/85 transition hover:text-limefresh-300">
                  {t('account')}
                </Link>
              </li>
              <li>
                <Link to="/cart" className="text-cream-300/85 transition hover:text-limefresh-300">
                  {t('cart')}
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-limefresh-300/90 transition hover:text-limefresh-200"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Info */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-limefresh-300">
              {t('storeInfo')}
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-cream-300/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-limefresh-400" />
                <span>{pick(settings.address, settings.addressMr)}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-limefresh-400" />
                <a href={`tel:${settings.phone}`} className="hover:text-white">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-limefresh-400" />
                <a href={`mailto:${settings.email}`} className="hover:text-white">
                  {settings.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-limefresh-400" />
                <span>
                  Mon–Sun {formatTime12h(settings.openingHour)} – {formatTime12h(settings.closingHour)}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-cream-300/60 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.storeName}. {t('rightsReserved')}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {['UPI', 'Cash on Delivery', 'Visa', 'Mastercard', 'RuPay'].map((pay) => (
              <span
                key={pay}
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-cream-200"
              >
                {pay}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
