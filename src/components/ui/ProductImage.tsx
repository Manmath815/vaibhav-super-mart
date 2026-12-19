import React, { useState } from 'react';
import { ShoppingBasket } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  className = '',
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-forest-50 via-cream-100 to-limefresh-50 text-forest-700/70 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ShoppingBasket className="h-9 w-9 opacity-60" strokeWidth={1.6} />
        <span className="mt-1.5 max-w-[85%] truncate px-2 text-[11px] font-medium opacity-70">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};
