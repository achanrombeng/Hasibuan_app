import { ApiProduct } from '@/types/shop';
import { Link } from '@inertiajs/react';
import React from 'react';
import { ProductImagePlaceholder } from './ProductImagePlaceholder';

interface ProductCardProps {
  product: ApiProduct;
  className?: string;
  onClick?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  className = '',
  onClick,
}) => {
  const imageUrl =
    product.primary_image?.image_url || product.images?.[0]?.image_url;

  return (
    <Link
      href={`/shop/products/${product.slug}`}
      onClick={onClick}
      className={`group flex flex-col border border-neutral-200/80 bg-[#fafaf9] p-2.5 transition-all duration-300 hover:border-neutral-400 sm:p-4 ${className}`}
    >
      {/* Product Image Frame */}
      <div className="relative mb-2.5 aspect-square w-full overflow-hidden bg-white sm:mb-4">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.name}
            className="rh-image-zoom h-full w-full object-contain p-2 transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <ProductImagePlaceholder
            name={product.name}
            sku={product.sku}
            category={product.category?.name}
            size="md"
          />
        )}

        {/* Hasibuan Hover Overlay Action */}
        <div className="absolute inset-0 hidden items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/15 md:flex">
          <span className="bg-white px-5 py-2.5 text-[10px] font-medium tracking-[0.25em] text-neutral-900 uppercase opacity-0 shadow-md transition-opacity duration-300 group-hover:opacity-100">
            VIEW PIECE
          </span>
        </div>
      </div>

      {/* Product Meta & Typography */}
      <div className="mt-auto space-y-1 sm:space-y-1.5">
        <span className="block truncate text-[9px] font-light tracking-[0.16em] text-neutral-400 uppercase sm:text-[10px] sm:tracking-[0.25em]">
          {product.category?.name || 'COLLECTION'}
        </span>
        <h4 className="line-clamp-1 font-serif text-sm font-normal tracking-[0.04em] text-neutral-900 uppercase transition-colors group-hover:text-neutral-600 sm:text-base">
          {product.name}
        </h4>
        <p className="line-clamp-1 text-[10px] font-light tracking-wide text-neutral-500 sm:text-[11px]">
          {product.sku
            ? `SKU: ${product.sku}`
            : 'Handcrafted Teak & All-Weather Fiber'}
        </p>

        {/* Pricing & Trade Note */}
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 border-t border-neutral-200/60 pt-2 text-[9px] tracking-[0.08em] text-neutral-800 sm:text-[11px] sm:tracking-wider">
          <span className="font-medium">TRADE & RESIDENCE</span>
          <span className="text-[9px] tracking-[0.15em] text-neutral-500 uppercase sm:text-[10px] sm:tracking-[0.2em]">
            EXPLORE
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
