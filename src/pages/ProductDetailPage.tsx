import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Clock,
  ShieldCheck,
  Leaf,
  MapPin,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { ProductImage } from '../components/ui/ProductImage';
import { ProductCard } from '../components/ui/ProductCard';
import { discountPercent, formatDateShort, formatINR } from '../lib/utils';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getProductById, getCategoryById, products, reviews, addReview, deliveryLocation } = useStore();
  const { addItem, updateQty, getItemQty, setDrawerOpen } = useCart();
  const { isFavorite, toggleFavorite, user } = useAuth();
  const { pick, t } = useLanguage();

  const product = id ? getProductById(id) : undefined;
  const [variantIdx, setVariantIdx] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewerName, setReviewerName] = useState(user?.fullName || '');

  const productReviews = useMemo(
    () => (product ? reviews.filter((r) => r.productId === product.id) : []),
    [product, reviews]
  );

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.isActive && p.categoryId === product.categoryId && p.id !== product.id)
      .slice(0, 4);
  }, [product, products]);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold text-forest-900">Product not found</h1>
        <p className="mt-2 text-sm text-ink-muted">This item may have been removed or moved.</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-forest-700 px-6 py-3 text-sm font-bold text-cream-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shop
        </Link>
      </div>
    );
  }

  const category = getCategoryById(product.categoryId);
  const variant = product.variants[variantIdx] ||
    product.variants[0] || { label: product.unit, price: product.price, mrp: product.mrp };
  const off = discountPercent(variant.price, variant.mrp);
  const qty = getItemQty(product.id, variant.label);
  const fav = isFavorite(product.id);
  const outOfStock = product.stock <= 0;

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    addReview({
      productId: product.id,
      authorName: reviewerName.trim() || 'Neighbourhood Shopper',
      authorLocation: `${deliveryLocation.area}, Pandharkawada`,
      rating: reviewRating,
      comment: reviewText.trim(),
    });
    setReviewText('');
    setReviewRating(5);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Breadcrumb */}
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink-muted">
        <Link to="/" className="hover:text-forest-700">
          {t('home')}
        </Link>
        <span>/</span>
        {category && (
          <>
            <Link to={`/category/${category.slug}`} className="hover:text-forest-700">
              {pick(category.name, category.nameMr)}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-forest-900">{pick(product.name, product.nameMr)}</span>
      </nav>

      {/* Main card */}
      <div className="grid gap-8 rounded-[32px] border border-cream-300 bg-white p-5 shadow-card lg:grid-cols-12 lg:p-8">
        {/* Image */}
        <div className="lg:col-span-5">
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-cream-100">
            {off > 0 && (
              <span className="absolute left-4 top-4 z-10 rounded-full bg-forest-700 px-3 py-1 text-xs font-extrabold text-limefresh-300 shadow-sm">
                {off}% {t('off')}
              </span>
            )}
            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-ink-muted shadow-sm transition hover:scale-105 hover:text-red-500"
              aria-label="Toggle favourite"
            >
              <Heart className={`h-5 w-5 ${fav ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
            <ProductImage
              src={product.imageUrl}
              alt={product.name}
              loading="eager"
              className="h-full w-full"
            />
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-forest-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-forest-700">
              {product.brand}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
            {outOfStock ? (
              <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">
                {t('outOfStock')}
              </span>
            ) : product.stock <= product.lowStockThreshold ? (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                Only {product.stock} {t('onlyLeft')}
              </span>
            ) : (
              <span className="rounded-full bg-limefresh-100 px-2.5 py-1 text-xs font-bold text-forest-800">
                {t('inStock')}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-extrabold leading-tight text-forest-950 sm:text-3xl">
            {product.name}
          </h1>
          <p className="mt-0.5 text-sm font-medium text-ink-muted">{product.nameMr}</p>

          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            {pick(product.description, product.descriptionMr)}
          </p>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">
                Select Pack Size
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v, idx) => {
                  const active = idx === variantIdx;
                  return (
                    <button
                      key={v.label}
                      type="button"
                      onClick={() => setVariantIdx(idx)}
                      className={`rounded-2xl border-2 px-4 py-2.5 text-left transition ${
                        active
                          ? 'border-forest-700 bg-forest-50'
                          : 'border-cream-300 bg-white hover:border-forest-300'
                      }`}
                    >
                      <p className="text-xs font-bold text-ink">{v.label}</p>
                      <p className="mt-0.5 text-sm font-extrabold text-forest-800">
                        {formatINR(v.price)}
                        {v.mrp > v.price && (
                          <span className="ml-1.5 text-[11px] font-medium text-ink-subtle line-through">
                            {formatINR(v.mrp)}
                          </span>
                        )}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Price & Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-cream-100 p-4">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-forest-900">
                  {formatINR(variant.price)}
                </span>
                {variant.mrp > variant.price && (
                  <span className="text-base font-medium text-ink-subtle line-through">
                    {formatINR(variant.mrp)}
                  </span>
                )}
              </div>
              <p className="text-[11px] font-medium text-ink-muted">Inclusive of all taxes</p>
            </div>

            {outOfStock ? (
              <span className="rounded-2xl bg-cream-300 px-6 py-3 text-sm font-bold text-ink-muted">
                Currently Unavailable
              </span>
            ) : qty === 0 ? (
              <button
                type="button"
                onClick={() => addItem(product, variant.label, 1)}
                className="inline-flex h-12 items-center gap-2 rounded-2xl bg-forest-700 px-7 text-sm font-bold text-cream-50 shadow-card transition hover:bg-forest-800 active:scale-95"
              >
                <ShoppingBag className="h-4 w-4 text-limefresh-300" />
                {t('addToCart')}
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <div className="flex h-12 items-center rounded-2xl bg-forest-700 text-cream-50 shadow-sm">
                  <button
                    onClick={() => updateQty(product.id, variant.label, qty - 1)}
                    className="flex h-full w-11 items-center justify-center rounded-l-2xl hover:bg-forest-800"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[30px] text-center text-base font-extrabold">{qty}</span>
                  <button
                    onClick={() => updateQty(product.id, variant.label, qty + 1)}
                    disabled={qty >= product.stock}
                    className="flex h-full w-11 items-center justify-center rounded-r-2xl hover:bg-forest-800 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="h-12 rounded-2xl bg-limefresh-400 px-5 text-sm font-extrabold text-forest-950 transition hover:bg-limefresh-300"
                >
                  View Basket
                </button>
              </div>
            )}
          </div>

          {/* Highlights */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-cream-200 p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-forest-800">
                Key Highlights
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-limefresh-600" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2.5 rounded-2xl border border-cream-200 p-4 text-xs">
              <div className="flex items-center gap-2 text-ink">
                <MapPin className="h-4 w-4 text-forest-700" />
                <span>
                  <strong>Origin:</strong> {product.origin}
                </span>
              </div>
              <div className="flex items-center gap-2 text-ink">
                <Clock className="h-4 w-4 text-forest-700" />
                <span>
                  <strong>Shelf Life:</strong> {product.shelfLife}
                </span>
              </div>
              <div className="flex items-center gap-2 text-ink">
                <Leaf className="h-4 w-4 text-forest-700" />
                <span>
                  <strong>Delivery:</strong> ~{deliveryLocation.etaMins} mins to {deliveryLocation.area}
                </span>
              </div>
              <div className="flex items-center gap-2 text-ink">
                <ShieldCheck className="h-4 w-4 text-forest-700" />
                <span>Easy replacement if quality isn’t fresh</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-cream-300 bg-white p-6 shadow-card lg:col-span-5">
          <h2 className="text-lg font-extrabold text-forest-900">Write a Review</h2>
          <p className="mt-0.5 text-xs text-ink-muted">Share your experience with neighbours</p>
          <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-bold text-ink">Your Rating</label>
              <div className="mt-1 flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-0.5"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-cream-400'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <input
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder="Your Name"
              className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm outline-none focus:border-forest-600"
            />
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={3}
              required
              placeholder="How was the freshness and quality?"
              className="w-full rounded-xl border border-cream-300 bg-cream-50 p-3 text-sm outline-none focus:border-forest-600"
            />
            <button
              type="submit"
              className="h-10 rounded-xl bg-forest-700 px-5 text-xs font-bold text-cream-50 transition hover:bg-forest-800"
            >
              Submit Review
            </button>
          </form>
        </div>

        <div className="rounded-3xl border border-cream-300 bg-white p-6 shadow-card lg:col-span-7">
          <h2 className="text-lg font-extrabold text-forest-900">
            Customer Reviews ({productReviews.length})
          </h2>
          {productReviews.length === 0 ? (
            <p className="mt-6 text-sm text-ink-muted">
              No reviews yet for this product. Be the first neighbour to share your thoughts!
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {productReviews.map((rev) => (
                <div key={rev.id} className="rounded-2xl bg-cream-100 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-ink">{rev.authorName}</span>
                      <span className="text-[11px] text-ink-muted">{rev.authorLocation}</span>
                    </div>
                    <span className="text-[11px] text-ink-muted">{formatDateShort(rev.createdAt)}</span>
                  </div>
                  <div className="mt-1 flex gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-ink">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-2xl font-extrabold text-forest-900">You Might Also Like</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
