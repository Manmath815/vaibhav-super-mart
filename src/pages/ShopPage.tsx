import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, Search, RotateCcw } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { useLanguage } from '../contexts/LanguageContext';
import { ProductCard } from '../components/ui/ProductCard';
import { discountPercent, formatINR } from '../lib/utils';

type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'discount' | 'rating' | 'newest';

export const ShopPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, categories } = useStore();
  const { pick, t } = useLanguage();

  const initialQuery = searchParams.get('q') || '';
  const initialFilter = searchParams.get('filter') || '';
  const initialBrand = searchParams.get('brand') || '';
  const initialSort = (searchParams.get('sort') as SortOption) || 'relevance';

  const [selectedCategory, setSelectedCategory] = useState(slug || 'all');
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [maxPrice, setMaxPrice] = useState(1200);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [offersOnly, setOffersOnly] = useState(initialFilter === 'offers');
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(slug || 'all');
  }, [slug]);

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
    setSelectedBrand(searchParams.get('brand') || '');
    const f = searchParams.get('filter') || '';
    setOffersOnly(f === 'offers');
    const s = searchParams.get('sort') as SortOption;
    if (s) setSortBy(s);
  }, [searchParams]);

  const activeFilterTag = searchParams.get('filter') || '';

  const brands = useMemo(
    () => Array.from(new Set(products.filter((p) => p.isActive).map((p) => p.brand))).sort(),
    [products]
  );

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.isActive);

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.categoryId === selectedCategory);
    }
    if (activeFilterTag === 'bestseller') list = list.filter((p) => p.isBestSeller);
    if (activeFilterTag === 'featured') list = list.filter((p) => p.isFeatured);
    if (activeFilterTag === 'festival') list = list.filter((p) => p.isFestivalSpecial);
    if (offersOnly) list = list.filter((p) => p.isSpecialOffer || discountPercent(p.price, p.mrp) >= 10);
    if (selectedBrand) list = list.filter((p) => p.brand === selectedBrand);
    if (inStockOnly) list = list.filter((p) => p.stock > 0);
    list = list.filter((p) => p.price <= maxPrice);

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.nameMr.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    switch (sortBy) {
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...list].sort((a, b) => b.price - a.price);
      case 'discount':
        return [...list].sort(
          (a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp)
        );
      case 'rating':
        return [...list].sort((a, b) => b.rating - a.rating);
      case 'newest':
        return [...list].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      default:
        return list;
    }
  }, [products, selectedCategory, activeFilterTag, offersOnly, selectedBrand, inStockOnly, maxPrice, searchQuery, sortBy]);

  const currentCat = categories.find((c) => c.slug === selectedCategory || c.id === selectedCategory);

  const resetAll = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSelectedBrand('');
    setMaxPrice(1200);
    setInStockOnly(false);
    setOffersOnly(false);
    setSortBy('relevance');
    setSearchParams({});
  };

  const FiltersPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-forest-900">
          Filters
        </h3>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1 text-xs font-bold text-forest-700 hover:underline"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Price Range */}
      <div>
        <div className="mb-2 flex items-center justify-between text-xs font-bold text-ink">
          <span>Max Price</span>
          <span className="text-forest-700">{formatINR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={50}
          max={1200}
          step={25}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-forest-700"
        />
        <div className="mt-1 flex justify-between text-[10px] text-ink-muted">
          <span>₹50</span>
          <span>₹1,200+</span>
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2.5 border-t border-cream-200 pt-4">
        <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-ink">
          <span>In Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded accent-forest-700"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-ink">
          <span>Special Offers (10%+ off)</span>
          <input
            type="checkbox"
            checked={offersOnly}
            onChange={(e) => setOffersOnly(e.target.checked)}
            className="h-4 w-4 rounded accent-forest-700"
          />
        </label>
      </div>

      {/* Brand Filter */}
      <div className="border-t border-cream-200 pt-4">
        <p className="mb-2.5 text-xs font-bold text-ink">Brand</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedBrand('')}
            className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
              !selectedBrand
                ? 'bg-forest-700 text-cream-50'
                : 'bg-cream-100 text-ink-muted hover:bg-cream-200'
            }`}
          >
            All
          </button>
          {brands.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => setSelectedBrand(brand)}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                selectedBrand === brand
                  ? 'bg-forest-700 text-cream-50'
                  : 'bg-cream-100 text-ink-muted hover:bg-cream-200'
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Breadcrumb & heading */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-ink-muted">
            <Link to="/" className="hover:text-forest-700">
              {t('home')}
            </Link>{' '}
            / <span className="text-forest-800">{currentCat ? pick(currentCat.name, currentCat.nameMr) : t('shopAll')}</span>
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-forest-900 sm:text-3xl">
            {currentCat
              ? pick(currentCat.name, currentCat.nameMr)
              : activeFilterTag === 'festival'
              ? 'Festive Pantry Specials'
              : activeFilterTag === 'bestseller'
              ? t('bestSellers')
              : offersOnly
              ? t('todaysOffers')
              : t('shopAll')}
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Showing <strong>{filtered.length}</strong> fresh products
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter items..."
              className="h-10 w-full rounded-2xl border border-cream-300 bg-white pl-9 pr-3 text-xs font-semibold outline-none focus:border-forest-600"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-10 rounded-2xl border border-cream-300 bg-white px-3 text-xs font-bold text-ink outline-none focus:border-forest-600"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount">Biggest Discount</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Recently Added</option>
          </select>
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-2xl border border-cream-300 bg-white px-3.5 text-xs font-bold text-forest-800 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Category Pills Carousel */}
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('all');
            setSearchParams({});
          }}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
            selectedCategory === 'all'
              ? 'bg-forest-700 text-cream-50 shadow-sm'
              : 'border border-cream-300 bg-white text-ink-muted hover:border-forest-400'
          }`}
        >
          All Categories
        </button>
        {categories
          .filter((c) => c.isActive)
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                selectedCategory === cat.slug || selectedCategory === cat.id
                  ? 'bg-forest-700 text-cream-50 shadow-sm'
                  : 'border border-cream-300 bg-white text-ink-muted hover:border-forest-400'
              }`}
            >
              {pick(cat.name, cat.nameMr)}
            </button>
          ))}
      </div>

      {/* Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28 rounded-3xl border border-cream-300/80 bg-white p-5 shadow-card">
            {FiltersPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-cream-400 bg-white px-6 py-20 text-center">
              <Search className="h-10 w-10 text-forest-400" />
              <h3 className="mt-4 text-lg font-bold text-ink">{t('noResults')}</h3>
              <p className="mt-1 max-w-sm text-sm text-ink-muted">
                Try adjusting your filters, clearing search terms, or browsing another aisle.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-5 rounded-2xl bg-forest-700 px-5 py-2.5 text-sm font-bold text-cream-50 transition hover:bg-forest-800"
              >
                {t('resetFilters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 sm:gap-4">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-[90] flex justify-end bg-forest-950/45 lg:hidden"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="h-full w-80 max-w-[88vw] animate-slide-in-right overflow-y-auto bg-white p-6 shadow-float"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-cream-200 pb-3">
              <h3 className="text-base font-extrabold text-ink">Filter Products</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="rounded-xl p-1.5 hover:bg-cream-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            {FiltersPanel}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-8 h-11 w-full rounded-2xl bg-forest-700 text-sm font-bold text-cream-50"
            >
              Show {filtered.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
