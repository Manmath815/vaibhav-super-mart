import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Truck,
  Leaf,
  ShieldCheck,
  Sparkles,
  Star,
  MapPin,
  Phone,
  MessageCircle,
  BadgePercent,
  Flame,
} from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { useLanguage } from '../contexts/LanguageContext';
import { POPULAR_BRANDS } from '../data/seed';
import { ProductCard } from '../components/ui/ProductCard';
import { ProductImage } from '../components/ui/ProductImage';
import { buildWhatsAppUrl, formatINR, formatTime12h, isStoreOpenNow } from '../lib/utils';

const SectionHeader: React.FC<{
  badge?: string;
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaTo?: string;
  icon?: React.ReactNode;
}> = ({ badge, title, subtitle, ctaText, ctaTo, icon }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      {badge && (
        <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-forest-700">
          {icon}
          {badge}
        </span>
      )}
      <h2 className="text-2xl font-extrabold tracking-tight text-forest-900 sm:text-[28px]">
        {title}
      </h2>
      {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
    </div>
    {ctaText && ctaTo && (
      <Link
        to={ctaTo}
        className="group inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-white px-4 py-2 text-xs font-bold text-forest-800 shadow-sm transition hover:border-forest-600 hover:bg-forest-50"
      >
        <span>{ctaText}</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </Link>
    )}
  </div>
);

export const HomePage: React.FC = () => {
  const { products, categories, reviews, settings, deliveryLocation } = useStore();
  const { t, pick, lang } = useLanguage();

  // Deal countdown to midnight
  const [timeLeft, setTimeLeft] = useState({ h: '08', m: '24', s: '15' });
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft({
        h: String(h).padStart(2, '0'),
        m: String(m).padStart(2, '0'),
        s: String(s).padStart(2, '0'),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const activeProducts = products.filter((p) => p.isActive);
  const specialOffers = activeProducts.filter((p) => p.isSpecialOffer).slice(0, 5);
  const bestSellers = activeProducts.filter((p) => p.isBestSeller).slice(0, 5);
  const featured = activeProducts.filter((p) => p.isFeatured).slice(0, 5);
  const recentlyAdded = activeProducts.filter((p) => p.isRecentlyAdded).slice(0, 5);
  const storeReviews = reviews.filter((r) => !r.productId).slice(0, 4);
  const isOpen = isStoreOpenNow(settings.openingHour, settings.closingHour);

  return (
    <div className="pb-6">
      {/* 1. HERO BANNER */}
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-7">
        <div className="relative overflow-hidden rounded-[32px] border border-cream-300/80 bg-cream-100 shadow-card">
          <img
            src={`${import.meta.env.BASE_URL}images/hero-fresh.jpg`}
            alt="Fresh organic vegetables, fruits and dairy from Vaibhav Super Mart"
            className="absolute inset-0 h-full w-full object-cover object-right"
          />
          {/* Subtle readability gradient on left side */}
          <div className="absolute inset-0 bg-gradient-to-r from-cream-100 via-cream-100/92 to-cream-100/15 sm:via-cream-100/88" />

          <div className="relative z-10 flex min-h-[380px] max-w-2xl flex-col justify-center px-6 py-12 sm:min-h-[440px] sm:px-12 sm:py-16">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-forest-200 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-forest-800 shadow-sm backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-limefresh-500 animate-pulse" />
              {t('heroBadge')}
            </div>

            <h1 className="mt-5 whitespace-pre-line text-3xl font-extrabold leading-[1.12] tracking-tight text-forest-900 sm:text-5xl">
              {t('heroTitle')}
            </h1>

            <p className="mt-4 max-w-lg text-sm font-medium leading-relaxed text-ink-muted sm:text-base">
              {t('heroSubtitle')}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/shop"
                className="inline-flex h-12 items-center gap-2 rounded-2xl bg-forest-700 px-6 text-sm font-bold text-cream-50 shadow-card-hover transition hover:bg-forest-800 active:scale-95"
              >
                {t('heroCta')}
                <ArrowRight className="h-4 w-4 text-limefresh-300" />
              </Link>
              <Link
                to="/shop?filter=offers"
                className="inline-flex h-12 items-center gap-2 rounded-2xl border border-forest-700/20 bg-white/95 px-6 text-sm font-bold text-forest-800 shadow-sm backdrop-blur transition hover:border-forest-600 hover:bg-forest-50"
              >
                <BadgePercent className="h-4 w-4 text-limefresh-600" />
                {t('heroSecondary')}
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-forest-800">
              <span className="inline-flex items-center gap-1.5">
                <Leaf className="h-4 w-4 text-limefresh-600" />
                100% Freshness Guarantee
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-limefresh-600" />
                Free above {formatINR(settings.freeDeliveryThreshold)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-limefresh-600" />
                {deliveryLocation.etaMins}m to {deliveryLocation.area}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. VALUE STRIP */}
      <section className="mx-auto mt-6 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              icon: <Clock className="h-5 w-5 text-forest-700" />,
              title: lang === 'mr' ? '२०–३० मिनिटे डिलिव्हरी' : '20–30 Min Express',
              desc: lang === 'mr' ? `${settings.deliveryRadiusKm} किमी परिसरात जलद सेवा` : `Within ${settings.deliveryRadiusKm} km radius`,
            },
            {
              icon: <Leaf className="h-5 w-5 text-forest-700" />,
              title: lang === 'mr' ? 'दररोज ताजा माल' : 'Farm-Fresh Daily',
              desc: lang === 'mr' ? 'शेतातून थेट सकाळची आवक' : 'Morning sourced produce',
            },
            {
              icon: <Truck className="h-5 w-5 text-forest-700" />,
              title: lang === 'mr' ? 'मोफत घरपोच डिलिव्हरी' : 'Free Local Delivery',
              desc: `${lang === 'mr' ? 'खरेदी' : 'On orders above'} ${formatINR(settings.freeDeliveryThreshold)}`,
            },
            {
              icon: <ShieldCheck className="h-5 w-5 text-forest-700" />,
              title: lang === 'mr' ? 'COD आणि UPI उपलब्ध' : 'COD & Secure UPI',
              desc: lang === 'mr' ? 'रोख किंवा ऑनलाइन पेमेंट' : 'Easy, trusted checkout',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-center gap-3 rounded-2xl border border-cream-300/80 bg-white p-3.5 shadow-sm"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-limefresh-100">
                {item.icon}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-forest-900 sm:text-sm">
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-ink-muted">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. SHOP BY CATEGORY (All 10 categories) */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge={lang === 'mr' ? '१० विभाग' : '10 Aisles'}
          title={t('shopByCategory')}
          subtitle={
            lang === 'mr'
              ? 'रोजच्या गरजेचे सर्व काही एकाच ठिकाणी'
              : 'Everything your kitchen and home need, neatly organised'
          }
          ctaText={t('viewAll')}
          ctaTo="/shop"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 sm:gap-4">
          {categories
            .filter((c) => c.isActive)
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group flex flex-col items-center rounded-3xl border border-cream-300/80 bg-white p-3 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-forest-300 hover:shadow-card-hover"
              >
                <div
                  className="aspect-[4/3] w-full overflow-hidden rounded-2xl"
                  style={{ backgroundColor: cat.accentColor }}
                >
                  <ProductImage
                    src={cat.imageUrl}
                    alt={pick(cat.name, cat.nameMr)}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <h3 className="mt-2.5 line-clamp-2 text-xs font-extrabold text-ink group-hover:text-forest-700 sm:text-[13px]">
                  {pick(cat.name, cat.nameMr)}
                </h3>
              </Link>
            ))}
        </div>
      </section>

      {/* 4. TODAY'S SPECIAL OFFERS */}
      <section className="mt-14 bg-cream-200/70 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-limefresh-300">
                <Flame className="h-3.5 w-3.5" />
                Flash Deals
              </span>
              <h2 className="text-2xl font-extrabold tracking-tight text-forest-900 sm:text-[28px]">
                {t('todaysOffers')}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 rounded-2xl border border-forest-200 bg-white px-3.5 py-2 shadow-sm">
                <span className="text-[11px] font-semibold text-ink-muted">Ends in</span>
                {[timeLeft.h, timeLeft.m, timeLeft.s].map((unit, i) => (
                  <React.Fragment key={i}>
                    <span className="rounded-lg bg-forest-900 px-2 py-0.5 font-mono text-xs font-bold text-limefresh-300">
                      {unit}
                    </span>
                    {i < 2 && <span className="font-bold text-forest-800">:</span>}
                  </React.Fragment>
                ))}
              </div>
              <Link
                to="/shop?filter=offers"
                className="hidden items-center gap-1.5 rounded-full bg-forest-700 px-4 py-2 text-xs font-bold text-cream-50 transition hover:bg-forest-800 sm:inline-flex"
              >
                {t('viewAll')}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4">
            {specialOffers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. BEST-SELLING PRODUCTS */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge={lang === 'mr' ? 'लोकप्रिय' : 'Customer Favourites'}
          title={t('bestSellers')}
          subtitle={
            lang === 'mr'
              ? 'पांढरकवडा परिसरात सर्वाधिक मागवले जाणारे'
              : 'Most reordered weekly essentials across Pandharkawada'
          }
          ctaText={t('viewAll')}
          ctaTo="/shop?filter=bestseller"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. SPECIAL LOCAL FESTIVAL OFFERS BANNER */}
      {settings.festivalBannerEnabled && (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[32px] bg-forest-900 shadow-float">
            <img
              src={`${import.meta.env.BASE_URL}images/festival-banner.jpg`}
              alt="Festive grocery hamper with pure ghee, dry fruits and spices"
              className="absolute inset-0 h-full w-full object-cover object-right opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-900/92 to-forest-900/20" />
            <div className="relative z-10 max-w-xl px-7 py-12 sm:px-12 sm:py-16">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-limefresh-400/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-limefresh-300 ring-1 ring-limefresh-400/40">
                <Sparkles className="h-3.5 w-3.5" />
                {lang === 'mr' ? 'महाराष्ट्र सण विशेष' : 'Local Festive Edit'}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight text-cream-50 sm:text-4xl">
                {pick(settings.festivalTitle, settings.festivalTitleMr)}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-cream-200/90 sm:text-base">
                {pick(settings.festivalSubtitle, settings.festivalSubtitleMr)}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/shop?filter=festival"
                  className="inline-flex h-11 items-center gap-2 rounded-2xl bg-limefresh-400 px-5 text-sm font-extrabold text-forest-950 transition hover:bg-limefresh-300"
                >
                  {t('festivalCta')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. FEATURED PRODUCTS */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge={lang === 'mr' ? 'निवडक' : 'Editor Picks'}
          title={t('featuredProducts')}
          ctaText={t('viewAll')}
          ctaTo="/shop?filter=featured"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 8. RECENTLY ADDED */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge={lang === 'mr' ? 'नवीन आवक' : 'Just Landed'}
          title={t('recentlyAdded')}
          ctaText={t('viewAll')}
          ctaTo="/shop?sort=newest"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4">
          {recentlyAdded.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 9. POPULAR BRANDS */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <SectionHeader title={t('popularBrands')} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {POPULAR_BRANDS.map((brand) => (
            <Link
              key={brand.name}
              to={`/shop?brand=${encodeURIComponent(brand.name)}`}
              className="group flex flex-col items-center justify-center rounded-2xl border border-cream-300/80 bg-white p-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-card"
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-black text-white shadow-sm transition group-hover:scale-105"
                style={{ backgroundColor: brand.color }}
              >
                {brand.name.charAt(0)}
              </div>
              <p className="mt-2 text-xs font-extrabold text-ink">{brand.name}</p>
              <p className="text-[10px] text-ink-muted">{brand.tagline}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 10. CUSTOMER REVIEWS */}
      <section className="mt-14 bg-forest-50/70 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader
            badge="4.9 ★ Average Rating"
            title={t('customerReviews')}
            subtitle="Real feedback from families living across Gandhi Ward, Library Rd & Pandharkawada."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {storeReviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col rounded-3xl border border-cream-300/80 bg-white p-5 shadow-card"
              >
                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-ink">“{rev.comment}”</p>
                <div className="mt-4 flex items-center gap-2.5 border-t border-cream-200 pt-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-700 text-xs font-bold text-limefresh-300">
                    {rev.authorName.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-ink">{rev.authorName}</p>
                    <p className="text-[11px] text-ink-muted">{rev.authorLocation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. STORE ADDRESS, HOURS & CONTACT */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-[32px] border border-cream-300 bg-white shadow-card lg:grid lg:grid-cols-12">
          <div className="relative h-64 lg:col-span-5 lg:h-auto">
            <img
              src={`${import.meta.env.BASE_URL}images/store-front.jpg`}
              alt="Inside Vaibhav Super Mart neighbourhood store"
              className="h-full w-full object-cover"
            />
            <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-forest-900 shadow-sm">
              <span
                className={`h-2 w-2 rounded-full ${isOpen ? 'bg-limefresh-500' : 'bg-amber-500'}`}
              />
              {isOpen ? t('openNow') : t('closedNow')}
            </div>
          </div>

          <div className="p-7 sm:p-10 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-forest-700">
              <MapPin className="h-3.5 w-3.5" />
              Library Rd, Gandhi Ward, Pandharkawada
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-forest-900 sm:text-3xl">
              {t('visitStore')}
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              {pick(settings.tagline, settings.taglineMr)} Walk in to pick your own produce or order on WhatsApp for doorstep delivery in minutes.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-cream-100 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-forest-700">
                  Address
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {pick(settings.address, settings.addressMr)}
                </p>
              </div>
              <div className="rounded-2xl bg-cream-100 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-forest-700">
                  {t('storeHours')} & Radius
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  Mon–Sun {formatTime12h(settings.openingHour)} – {formatTime12h(settings.closingHour)}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Delivery radius: {settings.deliveryRadiusKm} km • Min order{' '}
                  {formatINR(settings.minOrderAmount)}
                </p>
              </div>
              <div className="rounded-2xl border border-forest-100 bg-forest-50/70 p-3.5 text-xs text-forest-900 sm:col-span-2">
                <p className="font-bold">
                  <Clock className="mr-1.5 inline h-3.5 w-3.5 text-forest-700" />
                  {lang === 'mr' ? 'दुकानातील गर्दीची वेळ:' : 'Best time to visit:'}{' '}
                  <span className="font-medium text-ink-muted">
                    {lang === 'mr'
                      ? 'गुरुवारी सकाळी सर्वात शांत • शुक्रवारी दुपारी व संध्याकाळी सर्वाधिक गर्दी.'
                      : 'Quietest around Thursday mornings • Historically busiest on Friday afternoons & evenings.'}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Vaibhav+Super+Mart+Library+Rd+Gandhi+Ward+Pandharkawada+Maharashtra+445302"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-2xl bg-forest-700 px-5 text-sm font-bold text-cream-50 transition hover:bg-forest-800"
              >
                <MapPin className="h-4 w-4 text-limefresh-300" />
                {t('directions')}
              </a>
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex h-11 items-center gap-2 rounded-2xl border border-cream-300 bg-white px-5 text-sm font-bold text-forest-900 transition hover:bg-cream-100"
              >
                <Phone className="h-4 w-4 text-forest-700" />
                {t('callUs')}
              </a>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  'Hi Vaibhav Super Mart (Pandharkawada)! Can you help me with my grocery list?'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-2xl border border-forest-200 bg-limefresh-50 px-5 text-sm font-bold text-forest-900 transition hover:bg-limefresh-100"
              >
                <MessageCircle className="h-4 w-4 text-forest-700" />
                {t('whatsappSupport')}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
