import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Minus, Plus, Star, Clock } from 'lucide-react';
import type { Product } from '../../types';
import { discountPercent, formatINR } from '../../lib/utils';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, compact = false }) => {
  const { addItem, updateQty, getItemQty } = useCart();
  const { isFavorite, toggleFavorite } = useAuth();
  const { pick, t } = useLanguage();

  const defaultVariant = product.variants[0] || {
    label: product.unit,
    price: product.price,
    mrp: product.mrp,
  };
  const qty = getItemQty(product.id, defaultVariant.label);
  const off = discountPercent(defaultVariant.price, defaultVariant.mrp);
  const fav = isFavorite(product.id);
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= product.lowStockThreshold;

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-cream-300/80 bg-white p-2.5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-forest-200 hover:shadow-card-hover sm:p-3">
      {/* Discount badge */}
      {off > 0 && !outOfStock && (
        <div className="absolute left-3 top-3 z-10 rounded-full bg-forest-700 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-limefresh-300 shadow-sm">
          {off}% {t('off')}
        </div>
      )}
      {outOfStock && (
        <div className="absolute left-3 top-3 z-10 rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
          {t('outOfStock')}
        </div>
      )}

      {/* Favourite button */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          toggleFavorite(product.id);
        }}
        aria-label={fav ? 'Remove from favourites' : 'Add to favourites'}
        className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink-muted shadow-sm backdrop-blur transition hover:scale-110 hover:text-red-500"
      >
        <Heart
          className={`h-4 w-4 transition ${fav ? 'fill-red-500 text-red-500' : ''}`}
          strokeWidth={2}
        />
      </button>

      {/* Image */}
      <Link
        to={`/product/${product.id}`}
        className={`relative block overflow-hidden rounded-2xl bg-cream-100 ${
          compact ? 'aspect-[4/3]' : 'aspect-square'
        }`}
      >
        <ProductImage
          src={product.imageUrl}
          alt={pick(product.name, product.nameMr)}
          className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
            outOfStock ? 'opacity-50 grayscale' : ''
          }`}
        />
      </Link>

      {/* Meta */}
      <div className="mt-2.5 flex flex-1 flex-col px-0.5">
        <div className="flex items-center justify-between gap-1 text-[10px] font-semibold">
          <span className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-2 py-0.5 text-ink-muted">
            <Clock className="h-2.5 w-2.5 text-forest-600" />
            20m
          </span>
          <span className="inline-flex items-center gap-0.5 text-amber-600">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link to={`/product/${product.id}`} className="mt-1.5 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-forest-600">
            {product.brand}
          </p>
          <h3 className="mt-0.5 line-clamp-2 text-[13px] font-bold leading-snug text-ink transition group-hover:text-forest-700 sm:text-sm">
            {pick(product.name, product.nameMr)}
          </h3>
        </Link>

        <div className="mt-1.5 flex items-center justify-between gap-1">
          <span className="text-xs font-medium text-ink-muted">{defaultVariant.label}</span>
          {lowStock && (
            <span className="text-[10px] font-semibold text-amber-600">
              {product.stock} {t('onlyLeft')}
            </span>
          )}
        </div>

        {/* Price + Add button */}
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-cream-200 pt-2.5">
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-extrabold text-forest-900 sm:text-[15px]">
              {formatINR(defaultVariant.price)}
            </span>
            {defaultVariant.mrp > defaultVariant.price && (
              <span className="text-[11px] text-ink-subtle line-through">
                {formatINR(defaultVariant.mrp)}
              </span>
            )}
          </div>

          {outOfStock ? (
            <span className="rounded-xl bg-cream-200 px-2.5 py-1.5 text-[11px] font-semibold text-ink-subtle">
              Sold out
            </span>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={() => addItem(product, defaultVariant.label, 1)}
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-forest-700/20 bg-forest-50 px-3.5 text-xs font-bold uppercase tracking-wide text-forest-800 transition-all hover:border-forest-700 hover:bg-forest-700 hover:text-cream-50 active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
              {t('add')}
            </button>
          ) : (
            <div className="flex h-9 items-center rounded-xl bg-forest-700 text-cream-50 shadow-sm">
              <button
                type="button"
                onClick={() => updateQty(product.id, defaultVariant.label, qty - 1)}
                className="flex h-full w-8 items-center justify-center rounded-l-xl transition hover:bg-forest-800"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
              </button>
              <span className="min-w-[22px] text-center text-xs font-extrabold">{qty}</span>
              <button
                type="button"
                onClick={() => updateQty(product.id, defaultVariant.label, qty + 1)}
                disabled={qty >= product.stock}
                className="flex h-full w-8 items-center justify-center rounded-r-xl transition hover:bg-forest-800 disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
