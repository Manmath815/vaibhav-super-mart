import React, { useState, useEffect } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';
import type { Category, Product } from '../../types';
import { Modal } from '../ui/Modal';
import { discountPercent, readImageAsDataUrl, slugify } from '../../lib/utils';

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  categories: Category[];
  onSave: (data: Omit<Product, 'id' | 'createdAt'> & { id?: string }) => void;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  open,
  onClose,
  product,
  categories,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [nameMr, setNameMr] = useState('');
  const [brand, setBrand] = useState('Vaibhav Fresh');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'fruits-vegetables');
  const [unit, setUnit] = useState('1 kg');
  const [price, setPrice] = useState('100');
  const [mrp, setMrp] = useState('120');
  const [stock, setStock] = useState('25');
  const [lowStockThreshold, setLowStockThreshold] = useState('8');
  const [description, setDescription] = useState('');
  const [descriptionMr, setDescriptionMr] = useState('');
  const [origin, setOrigin] = useState('Local Maharashtra Farms');
  const [shelfLife, setShelfLife] = useState('See pack');
  const [imageUrl, setImageUrl] = useState('');
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isSpecialOffer, setIsSpecialOffer] = useState(false);
  const [isRecentlyAdded, setIsRecentlyAdded] = useState(true);
  const [isFestivalSpecial, setIsFestivalSpecial] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name);
      setNameMr(product.nameMr);
      setBrand(product.brand);
      setCategoryId(product.categoryId);
      setUnit(product.unit);
      setPrice(String(product.price));
      setMrp(String(product.mrp));
      setStock(String(product.stock));
      setLowStockThreshold(String(product.lowStockThreshold));
      setDescription(product.description);
      setDescriptionMr(product.descriptionMr);
      setOrigin(product.origin);
      setShelfLife(product.shelfLife);
      setImageUrl(product.imageUrl);
      setIsBestSeller(product.isBestSeller);
      setIsFeatured(product.isFeatured);
      setIsSpecialOffer(product.isSpecialOffer);
      setIsRecentlyAdded(product.isRecentlyAdded);
      setIsFestivalSpecial(product.isFestivalSpecial);
      setIsActive(product.isActive);
    } else {
      setName('');
      setNameMr('');
      setBrand('Vaibhav Fresh');
      setCategoryId(categories[0]?.id || 'fruits-vegetables');
      setUnit('1 kg');
      setPrice('');
      setMrp('');
      setStock('25');
      setLowStockThreshold('10');
      setDescription('');
      setDescriptionMr('');
      setOrigin('Pandharkawada, Maharashtra');
      setShelfLife('See pack');
      setImageUrl('');
      setIsBestSeller(false);
      setIsFeatured(false);
      setIsSpecialOffer(false);
      setIsRecentlyAdded(true);
      setIsFestivalSpecial(false);
      setIsActive(true);
    }
  }, [product, categories, open]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await readImageAsDataUrl(file);
      setImageUrl(dataUrl);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Math.max(0, Number(price) || 0);
    const numMrp = Math.max(numPrice, Number(mrp) || numPrice);
    const numStock = Math.max(0, Math.floor(Number(stock) || 0));

    onSave({
      id: product?.id,
      sku: product?.sku || `VSM-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      name: name.trim(),
      nameMr: nameMr.trim() || name.trim(),
      slug: slugify(name),
      categoryId,
      brand: brand.trim() || 'Vaibhav Fresh',
      unit: unit.trim() || '1 unit',
      variants: [{ label: unit.trim() || '1 unit', price: numPrice, mrp: numMrp }],
      price: numPrice,
      mrp: numMrp,
      stock: numStock,
      lowStockThreshold: Math.max(1, Number(lowStockThreshold) || 8),
      description: description.trim() || `Fresh quality ${name.trim()} from Vaibhav Super Mart.`,
      descriptionMr: descriptionMr.trim() || nameMr.trim() || name.trim(),
      highlights: product?.highlights || ['Quality checked daily', 'Fresh stock', 'Fair local pricing'],
      origin: origin.trim(),
      shelfLife: shelfLife.trim(),
      imageUrl: imageUrl.trim(),
      rating: product?.rating ?? 4.7,
      reviewCount: product?.reviewCount ?? 12,
      isBestSeller,
      isFeatured,
      isSpecialOffer,
      isRecentlyAdded,
      isFestivalSpecial,
      isActive,
    });
    onClose();
  };

  const pct = discountPercent(Number(price) || 0, Number(mrp) || 0);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Edit Product' : 'Add New Product'}
      subtitle="Upload image, set price & discount, manage stock and storefront visibility"
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Image Upload */}
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-dashed border-forest-300 bg-forest-50/50 p-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm">
            {imageUrl ? (
              <img src={imageUrl} alt="Preview" className="h-full w-full object-cover" />
            ) : (
              <ImageIcon className="h-7 w-7 text-forest-400" />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-forest-700 px-3.5 py-2 text-xs font-bold text-cream-50 transition hover:bg-forest-800">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? 'Processing...' : 'Upload Product Image'}
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
            <input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Or paste image URL (https://...)"
              className="h-9 w-full rounded-xl border border-cream-300 bg-white px-3 text-xs outline-none focus:border-forest-600"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-ink">Product Name (English) *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Organic Brown Sugar"
              className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm outline-none focus:border-forest-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink">Product Name (Marathi)</label>
            <input
              value={nameMr}
              onChange={(e) => setNameMr(e.target.value)}
              placeholder="उदा. सेंद्रिय ब्राऊन शुगर"
              className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm outline-none focus:border-forest-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-ink">Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm font-semibold outline-none focus:border-forest-600"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink">Brand</label>
            <input
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm outline-none focus:border-forest-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-ink">Pack Size / Unit *</label>
            <input
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="e.g. 500 g, 1 kg, 1 L"
              className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm outline-none focus:border-forest-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-ink">Selling ₹ *</label>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm outline-none focus:border-forest-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-ink">
                MRP ₹ {pct > 0 && <span className="text-forest-700">({pct}% off)</span>}
              </label>
              <input
                type="number"
                min={0}
                value={mrp}
                onChange={(e) => setMrp(e.target.value)}
                className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm outline-none focus:border-forest-600"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-ink">Stock Quantity *</label>
            <input
              type="number"
              required
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm outline-none focus:border-forest-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink">Low-Stock Alert At</label>
            <input
              type="number"
              min={1}
              value={lowStockThreshold}
              onChange={(e) => setLowStockThreshold(e.target.value)}
              className="h-10 w-full rounded-xl border border-cream-300 bg-cream-50 px-3 text-sm outline-none focus:border-forest-600"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-ink">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of freshness, origin, and uses..."
            className="w-full rounded-xl border border-cream-300 bg-cream-50 p-3 text-sm outline-none focus:border-forest-600"
          />
        </div>

        {/* Merchandising flags */}
        <div className="rounded-2xl bg-cream-100 p-4">
          <p className="mb-2 text-xs font-bold text-forest-900">Visibility & Storefront Tags</p>
          <div className="flex flex-wrap gap-3 text-xs font-semibold text-ink">
            {[
              { label: 'Active', val: isActive, set: setIsActive },
              { label: 'Best Seller', val: isBestSeller, set: setIsBestSeller },
              { label: 'Featured', val: isFeatured, set: setIsFeatured },
              { label: 'Special Offer', val: isSpecialOffer, set: setIsSpecialOffer },
              { label: 'Recently Added', val: isRecentlyAdded, set: setIsRecentlyAdded },
              { label: 'Festival Special', val: isFestivalSpecial, set: setIsFestivalSpecial },
            ].map((flag) => (
              <label key={flag.label} className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={flag.val}
                  onChange={(e) => flag.set(e.target.checked)}
                  className="h-4 w-4 rounded accent-forest-700"
                />
                {flag.label}
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-2xl border border-cream-300 px-5 text-sm font-bold text-ink hover:bg-cream-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-11 rounded-2xl bg-forest-700 px-6 text-sm font-bold text-cream-50 hover:bg-forest-800"
          >
            {product ? 'Save Changes' : 'Add Product'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
