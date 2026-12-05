import {
  BreadcrumbStructuredData,
  ProductStructuredData,
  SEOHead,
} from '@/components/seo';
import {
  ProductCard,
  ProductImagePlaceholder,
  saveToRecentlyViewed,
} from '@/components/shop';
import { ShopLayout } from '@/layouts/ShopLayout';
import { cn } from '@/lib/utils';
import { SharedData, SiteSettings } from '@/types';
import { ApiProduct, ProductImage, ProductReview } from '@/types/shop';
import { Link, router, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';

interface Props {
  product: ApiProduct;
  relatedProducts: ApiProduct[];
  userReview?: ProductReview;
}

export default function ProductShow({
  product,
  relatedProducts,
  userReview,
}: Props) {
  const { siteSettings } = usePage<{ siteSettings?: SiteSettings }>().props;
  const siteName = siteSettings?.site_name || 'Ronica Furniture';

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [prevProductId, setPrevProductId] = useState(product.id);

  if (product.id !== prevProductId) {
    setPrevProductId(product.id);
    setSelectedImageIndex(0);
    setIsZoomed(false);
  }

  useEffect(() => {
    saveToRecentlyViewed(product);
  }, [product]);

  const images = product.images?.length ? product.images : [];

  const productUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/shop/products/${product.slug}`
      : `/shop/products/${product.slug}`;
  const productImages = images.map((img) => img.image_url);

  const breadcrumbItems = [
    {
      name: 'Home',
      url:
        typeof window !== 'undefined'
          ? `${window.location.origin}/shop`
          : '/shop',
    },
    {
      name: 'Products',
      url:
        typeof window !== 'undefined'
          ? `${window.location.origin}/shop/products`
          : '/shop/products',
    },
    ...(product.category
      ? [
          {
            name: product.category.name,
            url:
              typeof window !== 'undefined'
                ? `${window.location.origin}/shop/products?filter[category]=${product.category.slug}`
                : `/shop/products?filter[category]=${product.category.slug}`,
          },
        ]
      : []),
    { name: product.name, url: productUrl },
  ];

  return (
    <>
      <SEOHead
        title={product.name}
        description={
          product.short_description ||
          product.description?.replace(/<[^>]*>/g, '').substring(0, 160) ||
          `Discover ${product.name} by ${siteName}. Handcrafted solid teak furniture.`
        }
        keywords={
          [
            ...(product.meta_keywords
              ? product.meta_keywords.split(',').map((k: string) => k.trim())
              : []),
            product.name,
            product.category?.name || 'furniture',
            product.sku,
          ].filter(Boolean) as string[]
        }
        image={images[0]?.image_url}
        url={productUrl}
        type="product"
        product={{
          availability: product.is_in_stock ? 'in stock' : 'out of stock',
          brand: siteName,
          category: product.category?.name,
          sku: product.sku,
        }}
      />
      <ProductStructuredData
        data={{
          name: product.name,
          description:
            product.short_description ||
            product.description?.replace(/<[^>]*>/g, '') ||
            '',
          image: productImages,
          sku: product.sku,
          brand: siteName,
          category: product.category?.name,
          availability: product.is_in_stock ? 'InStock' : 'OutOfStock',
          url: productUrl,
          rating:
            product.review_count > 0
              ? {
                  value: product.average_rating,
                  count: product.review_count,
                }
              : undefined,
        }}
      />
      <BreadcrumbStructuredData items={breadcrumbItems} />

      <ShopLayout showFooter={true} showWhatsApp={false}>
        <div className="min-h-screen bg-[#fcfcfb] text-neutral-900 selection:bg-neutral-900 selection:text-white">
          {/* Subtle Top Border Line */}
          <div className="h-[1px] w-full bg-neutral-200/60" />

          {/* Main Container */}
          <div className="mx-auto max-w-[1780px] px-4 pt-4 pb-12 sm:px-8 sm:pt-6 sm:pb-16 md:px-12 lg:px-16 lg:pb-24">
            {/* RH Architectural Breadcrumb & Back */}
            <RHBreadcrumb product={product} />

            {/* RH Main Hero Section: Left Gallery & Right Configurator Rail */}
            <div className="mt-4 mb-12 grid grid-cols-1 items-start gap-6 sm:mt-6 sm:mb-16 sm:gap-10 lg:mb-20 lg:grid-cols-12 lg:gap-16 xl:gap-20">
              {/* Left Column: RH Multi-View Gallery (7 cols on LG, 8 cols on XL) */}
              <div className="lg:col-span-7 xl:col-span-8">
                <RHGallery
                  images={images}
                  selectedIndex={selectedImageIndex}
                  setSelectedIndex={setSelectedImageIndex}
                  onZoom={() => setIsZoomed(true)}
                  product={product}
                />
              </div>

              {/* Right Column: RH Stately Sticky Rail (5 cols on LG, 4 cols on XL) */}
              <div className="lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4">
                <RHProductSummary product={product} />
              </div>
            </div>

            {/* Collection Bundle / Linked Products Section */}
            {product.linked_products && product.linked_products.length > 0 && (
              <RHCollectionBundleSection
                linkedProducts={product.linked_products}
                collectionName={product.name}
              />
            )}

            {/* RH Stately Accordions: Details, Dimensions, Care, Delivery */}
            <div className="mb-14 border-t border-neutral-200/80 pt-10 sm:mb-20 sm:pt-14 lg:mb-24 lg:pt-16">
              <RHEditorialAccordions product={product} />
            </div>

            {/* Customer Reviews Section */}
            {product.reviews && product.reviews.length > 0 && (
              <RHCustomerReviews
                reviews={product.reviews}
                averageRating={product.average_rating}
                reviewCount={product.review_count}
                ratingCountData={product.rating_counts}
                productId={product.id}
                userReview={userReview}
              />
            )}

            {/* Related Products / Complementary Pieces */}
            {relatedProducts.length > 0 && (
              <RHRelatedProducts products={relatedProducts} />
            )}
          </div>
        </div>

        {/* RH Fullscreen Editorial Lightbox */}
        <AnimatePresence>
          {isZoomed && (
            <RHZoomModal
              onClose={() => setIsZoomed(false)}
              images={images}
              currentIndex={selectedImageIndex}
              setCurrentIndex={setSelectedImageIndex}
              productTitle={product.name}
            />
          )}
        </AnimatePresence>
      </ShopLayout>
    </>
  );
}

// ============================================================================
// 1. RH BREADCRUMB
// ============================================================================
function RHBreadcrumb({ product }: { product: ApiProduct }) {
  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else {
      router.visit('/shop/products');
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-neutral-200/60 pb-4 sm:gap-4 sm:pb-5">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-[10px] font-light tracking-[0.16em] text-neutral-400 uppercase sm:gap-2 sm:text-[11px] sm:tracking-[0.25em]"
      >
        <Link
          href="/shop"
          className="shrink-0 transition-colors hover:text-neutral-900"
        >
          Home
        </Link>
        <span className="shrink-0 text-neutral-300">/</span>
        <Link
          href="/shop/products"
          className="shrink-0 transition-colors hover:text-neutral-900"
        >
          Catalog
        </Link>
        {product.category && (
          <>
            <span className="shrink-0 text-neutral-300">/</span>
            <Link
              href={`/shop/products?filter[category]=${product.category.slug}`}
              className="shrink-0 transition-colors hover:text-neutral-900"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span className="shrink-0 text-neutral-300">/</span>
        <span className="max-w-full min-w-0 truncate font-normal text-neutral-800 sm:max-w-md">
          {product.name}
        </span>
      </nav>

      <button
        type="button"
        onClick={handleBack}
        className="group inline-flex cursor-pointer items-center gap-2 text-[10px] font-light tracking-[0.14em] text-neutral-500 uppercase transition-colors hover:text-neutral-950 sm:text-[11px] sm:tracking-[0.2em]"
      >
        <ArrowLeft
          size={13}
          className="transition-transform duration-200 group-hover:-translate-x-1"
        />
        <span>Return to Collection</span>
      </button>
    </div>
  );
}

// ============================================================================
// 2. RH GALLERY (High-Res Showcase & Multi-Angle Thumbnails)
// ============================================================================
interface RHGalleryProps {
  images: ProductImage[];
  selectedIndex: number;
  setSelectedIndex: (i: number) => void;
  onZoom: () => void;
  product: ApiProduct;
}

function RHGallery({
  images,
  selectedIndex,
  setSelectedIndex,
  onZoom,
  product,
}: RHGalleryProps) {
  const hasImages = images && images.length > 0;

  return (
    <div className="flex flex-col-reverse gap-3 sm:gap-4 md:flex-row md:items-start md:gap-6">
      {/* Left Vertical Thumbnail Strip (Desktop) */}
      {images.length > 1 && (
        <div className="no-scrollbar flex flex-row gap-2 overflow-x-auto pb-1 sm:gap-3 md:w-24 md:flex-col md:overflow-visible md:pb-0">
          {images.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={cn(
                'group relative aspect-square w-16 flex-shrink-0 cursor-pointer overflow-hidden border bg-white p-1.5 transition-all duration-200 sm:w-20 sm:p-2 md:w-full',
                idx === selectedIndex
                  ? 'border-neutral-950 shadow-xs ring-1 ring-neutral-950'
                  : 'border-neutral-200/80 opacity-70 hover:border-neutral-400 hover:opacity-100',
              )}
            >
              <img
                src={img.image_url}
                alt=""
                className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute right-1 bottom-1 font-mono text-[9px] tracking-wider text-neutral-400">
                0{idx + 1}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Main Large Exhibition Frame */}
      <div className="relative flex-1">
        <div
          className={cn(
            'group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border border-neutral-200/90 bg-white p-5 pt-11 pb-11 shadow-xs transition-all duration-300 sm:aspect-[16/11] sm:p-10 lg:aspect-[4/3] xl:aspect-[16/12]',
            hasImages ? 'cursor-zoom-in' : '',
          )}
          onClick={hasImages ? onZoom : undefined}
        >
          {hasImages ? (
            <AnimatePresence mode="wait">
              <motion.img
                key={selectedIndex}
                src={images[selectedIndex]?.image_url}
                alt={images[selectedIndex]?.alt_text || product.name}
                className="h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              />
            </AnimatePresence>
          ) : (
            <ProductImagePlaceholder
              name={product.name}
              sku={product.sku}
              category={product.category?.name}
              size="xl"
            />
          )}

          {/* Top Indicators: Image Counter & Provenance Badge */}
          <div className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2 sm:top-4 sm:right-4 sm:left-4">
            <span className="inline-flex max-w-[70%] min-w-0 items-center gap-1.5 border border-neutral-200 bg-white/95 px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-neutral-700 uppercase backdrop-blur-sm sm:max-w-none sm:px-3 sm:py-1 sm:text-[10px] sm:tracking-[0.2em]">
              <Sparkles size={11} className="shrink-0 text-neutral-500" />
              <span className="truncate">
                {product.is_featured
                  ? 'Featured Product'
                  : product.material ||
                    product.category?.name ||
                    'Handcrafted Design'}
              </span>
            </span>

            {hasImages && (
              <span className="shrink-0 border border-neutral-200 bg-white/95 px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-neutral-600 backdrop-blur-sm sm:px-3 sm:py-1 sm:text-[10px] sm:tracking-[0.2em]">
                0{selectedIndex + 1} / 0{images.length}
              </span>
            )}
          </div>

          {/* Bottom Zoom Trigger */}
          {hasImages && (
            <div className="pointer-events-none absolute right-2.5 bottom-2.5 flex items-center gap-2 sm:right-4 sm:bottom-4">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onZoom();
                }}
                className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 border border-neutral-200 bg-white/95 px-2.5 py-1 text-[9px] font-light tracking-[0.16em] text-neutral-800 uppercase shadow-xs backdrop-blur-sm transition-all duration-200 hover:border-neutral-900 hover:bg-neutral-950 hover:text-white sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-[10px] sm:tracking-[0.25em]"
              >
                <Maximize2 size={12} />
                <span>Expand View</span>
              </button>
            </div>
          )}

          {/* Slide Navigation Chevrons */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex(
                    selectedIndex > 0 ? selectedIndex - 1 : images.length - 1,
                  );
                }}
                className="absolute top-1/2 left-2 -translate-y-1/2 cursor-pointer border border-neutral-200 bg-white/90 p-2 text-neutral-700 opacity-85 shadow-sm backdrop-blur-sm transition-all duration-200 hover:border-neutral-900 hover:bg-neutral-950 hover:text-white sm:left-3 sm:p-2.5 md:opacity-0 md:group-hover:opacity-100"
                aria-label="Previous photograph"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex(
                    selectedIndex < images.length - 1 ? selectedIndex + 1 : 0,
                  );
                }}
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer border border-neutral-200 bg-white/90 p-2 text-neutral-700 opacity-85 shadow-sm backdrop-blur-sm transition-all duration-200 hover:border-neutral-900 hover:bg-neutral-950 hover:text-white sm:right-3 sm:p-2.5 md:opacity-0 md:group-hover:opacity-100"
                aria-label="Next photograph"
              >
                <ChevronRight size={16} />
              </button>
            </>
          )}
        </div>

        {/* Photographic Caption / Angle Indicator */}
        {hasImages && images[selectedIndex]?.alt_text && (
          <p className="mt-2.5 text-center font-mono text-[10px] tracking-wider text-neutral-400 uppercase sm:mt-3 sm:text-[11px]">
            {images[selectedIndex]?.alt_text}
          </p>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 3. RH PRODUCT SUMMARY (Right Rail: Stately Serif Title & Concierge Hub)
// ============================================================================
interface RHProductSummaryProps {
  product: ApiProduct;
}

function RHProductSummary({ product }: RHProductSummaryProps) {
  const { siteSettings } = usePage<SharedData>().props;
  const whatsappNumber = siteSettings?.contact_whatsapp || '6281234567890';
  const waText = `Hello Ronica / Hasibuan Design, I am inquiring about the piece *${product.name}* (Item #${product.sku || '-'}). Please share specification sheets, trade pricing, and production lead times.`;
  const waUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(waText)}`;

  const length = product.dimensions?.length ?? product.length;
  const width = product.dimensions?.width ?? product.width;
  const height = product.dimensions?.height ?? product.height;

  // Dynamic Swatch Texture based on color/material
  const getSwatchGradient = (
    color?: string | null,
    material?: string | null,
  ) => {
    const text = `${color || ''} ${material || ''}`.toLowerCase();
    if (
      text.includes('black') ||
      text.includes('hitam') ||
      text.includes('charcoal')
    ) {
      return 'radial-gradient(circle, #333333 20%, #111111 80%)';
    }
    if (text.includes('white') || text.includes('putih')) {
      return 'radial-gradient(circle, #ffffff 20%, #e0e0e0 80%)';
    }
    if (text.includes('rattan') || text.includes('rotan')) {
      return 'radial-gradient(circle, #ebd6be 20%, #cca984 80%)';
    }
    if (
      text.includes('walnut') ||
      text.includes('dark brown') ||
      text.includes('coklat')
    ) {
      return 'radial-gradient(circle, #6a4b35 20%, #3a2517 80%)';
    }
    return 'radial-gradient(circle, #e3ba8f 20%, #c49666 80%)';
  };

  return (
    <div className="flex flex-col space-y-5 border border-neutral-200/90 bg-white p-4 shadow-xs sm:space-y-6 sm:p-7 lg:p-9">
      {/* 1. Collection Header & Model Identity */}
      <div className="space-y-2 border-b border-neutral-200/70 pb-4 sm:pb-5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] font-light tracking-[0.18em] text-neutral-400 uppercase sm:tracking-[0.3em]">
          <span>{product.category?.name || 'Exclusive Living Collection'}</span>
          {product.sku && <span>ITEM # {product.sku}</span>}
        </div>

        {/* Stately Serif Title */}
        <h1 className="font-serif text-2xl leading-[1.18] font-light tracking-[0.04em] break-words text-neutral-900 uppercase sm:text-3xl lg:text-[38px] lg:leading-[1.14]">
          {product.name}
        </h1>

        <p className="text-[10px] font-light tracking-[0.14em] text-neutral-500 uppercase sm:text-[11px] sm:tracking-[0.2em]">
          {product.material
            ? `Handcrafted • ${product.material}`
            : product.category?.name
              ? `Handcrafted • ${product.category.name}`
              : 'Handcrafted Quality & Provenance'}
        </p>

        {/* In Stock & Ready to Ship Banner */}
        <div className="mt-3 flex items-center gap-2 pt-1">
          <span className="relative flex h-2 w-2 shrink-0">
            <span
              className={cn(
                'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
                product.is_in_stock === false
                  ? 'bg-amber-400'
                  : 'bg-emerald-400',
              )}
            />
            <span
              className={cn(
                'relative inline-flex h-2 w-2 rounded-full',
                product.is_in_stock === false
                  ? 'bg-amber-600'
                  : 'bg-emerald-600',
              )}
            />
          </span>
          <span className="text-[10px] leading-snug font-medium tracking-[0.12em] text-neutral-800 uppercase sm:text-[11px] sm:tracking-[0.18em]">
            {product.is_in_stock === false
              ? 'Out of Stock • Made to Order Inquiries Welcome'
              : 'In Stock & Ready for Immediate Delivery'}
          </span>
        </div>
      </div>

      {/* 2. Short Narrative Description */}
      {product.short_description && (
        <p className="text-xs leading-relaxed font-light text-neutral-600 sm:text-sm">
          {product.short_description}
        </p>
      )}

      {/* 3. Finish / Material Selector Card */}
      <div className="space-y-2 border-t border-neutral-200/60 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] tracking-[0.12em] uppercase sm:text-[11px] sm:tracking-[0.15em]">
          <span className="font-light text-neutral-500">Finish / Texture:</span>
          <span className="font-medium text-neutral-900">
            {product.color || 'Natural Finish'}
          </span>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <div className="group relative flex w-full items-center gap-3 border border-neutral-950 bg-neutral-50/70 p-2.5 transition-all sm:p-3">
            {/* Dynamic Swatch Preview */}
            <div
              className="h-8 w-8 shrink-0 border border-neutral-300 bg-cover bg-center shadow-2xs"
              style={{
                backgroundImage: getSwatchGradient(
                  product.color,
                  product.material,
                ),
              }}
            />
            <div className="min-w-0 flex-1 text-left">
              <span className="block truncate text-[11px] font-medium tracking-wider text-neutral-900 uppercase">
                {product.color || 'Natural Finish'}
              </span>
              <span className="block truncate text-[10px] font-light text-neutral-500">
                {product.material || 'Solid Architectural Timber'}
              </span>
            </div>
            <Check size={14} className="shrink-0 text-neutral-950" />
          </div>
        </div>
      </div>

      {/* 4. Dimensions Selector Card */}
      <div className="space-y-2 border-t border-neutral-200/60 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] tracking-[0.12em] uppercase sm:text-[11px] sm:tracking-[0.15em]">
          <span className="font-light text-neutral-500">
            Scale &amp; Proportions:
          </span>
          <span className="font-mono text-[10px] font-medium text-neutral-900 sm:text-[11px]">
            {length && width && height
              ? `${length}L × ${width}W × ${height}H cm`
              : 'Standard Scale'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono text-[11px]">
          <div className="border border-neutral-200 bg-neutral-50/50 p-2 sm:p-2.5">
            <span className="block text-[8px] tracking-wider text-neutral-400 uppercase sm:text-[9px]">
              Length (P)
            </span>
            <span className="font-semibold text-neutral-900">
              {length ? `${length} cm` : '-'}
            </span>
          </div>
          <div className="border border-neutral-200 bg-neutral-50/50 p-2 sm:p-2.5">
            <span className="block text-[8px] tracking-wider text-neutral-400 uppercase sm:text-[9px]">
              Width (L)
            </span>
            <span className="font-semibold text-neutral-900">
              {width ? `${width} cm` : '-'}
            </span>
          </div>
          <div className="border border-neutral-200 bg-neutral-50/50 p-2 sm:p-2.5">
            <span className="block text-[8px] tracking-wider text-neutral-400 uppercase sm:text-[9px]">
              Height (T)
            </span>
            <span className="font-semibold text-neutral-900">
              {height ? `${height} cm` : '-'}
            </span>
          </div>
        </div>
      </div>

      {/* 5. Signature Action Button & Concierge */}
      <div className="space-y-3 border-t border-neutral-200/60 pt-5">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex w-full items-center justify-center gap-2.5 border border-neutral-950 bg-neutral-950 px-4 py-3.5 text-center text-[11px] font-light tracking-[0.16em] text-white uppercase transition-all duration-300 hover:bg-neutral-800 active:scale-[0.99] sm:gap-3 sm:px-6 sm:py-4 sm:text-xs sm:tracking-[0.25em]"
        >
          <MessageCircle size={15} className="shrink-0" />
          <span>Inquire with Design Concierge</span>
        </a>

        <p className="text-center text-[10px] leading-relaxed text-neutral-400">
          Our interior consultants are available for custom dimensions,
          commercial hospitality quotes, and worldwide freight schedules.
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// 4. RH EDITORIAL ACCORDIONS (Details, Dimensions, Care, Delivery)
// ============================================================================
function RHEditorialAccordions({ product }: { product: ApiProduct }) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    details: true,
    dimensions: true,
    care: false,
    delivery: false,
  });

  const toggle = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const length = product.dimensions?.length ?? product.length;
  const width = product.dimensions?.width ?? product.width;
  const height = product.dimensions?.height ?? product.height;

  const specList: { label: string; value: string }[] = [];
  if (product.sku) {
    specList.push({ label: 'Item Number (SKU)', value: product.sku });
  }

  // Additional Specifications from Form
  if (product.specifications) {
    if (Array.isArray(product.specifications)) {
      product.specifications.forEach((item: unknown) => {
        if (
          item &&
          typeof item === 'object' &&
          'key' in item &&
          'value' in item &&
          (item as Record<string, unknown>).key &&
          (item as Record<string, unknown>).value
        ) {
          specList.push({
            label: String((item as Record<string, unknown>).key),
            value: String((item as Record<string, unknown>).value),
          });
        }
      });
    } else if (typeof product.specifications === 'object') {
      Object.entries(product.specifications).forEach(([k, v]) => {
        if (v) {
          specList.push({
            label: k,
            value:
              typeof v === 'object' && v !== null && 'value' in v
                ? String((v as Record<string, unknown>).value || '')
                : String(v),
          });
        }
      });
    }
  }

  // Fallbacks if not already covered in specifications
  const hasMaterial = specList.some((s) =>
    /material|kayu|bahan/i.test(s.label),
  );
  if (!hasMaterial && product.material) {
    specList.push({ label: 'Primary Material', value: product.material });
  }

  const hasColor = specList.some((s) => /color|warna|finish/i.test(s.label));
  if (!hasColor && product.color) {
    specList.push({ label: 'Finish / Color', value: product.color });
  }

  return (
    <div className="space-y-0 divide-y divide-neutral-200/80 border-b border-neutral-200/80">
      {/* 01. DETAILS & CRAFTSMANSHIP */}
      <div className="py-5 sm:py-8">
        <button
          type="button"
          onClick={() => toggle('details')}
          className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
            <span className="shrink-0 font-mono text-xs tracking-widest text-neutral-400">
              01
            </span>
            <h3 className="font-serif text-lg font-light tracking-[0.04em] text-neutral-900 uppercase sm:text-2xl sm:tracking-[0.06em]">
              Details &amp; Craftsmanship
            </h3>
          </div>
          <span className="shrink-0 border border-neutral-200 p-1 text-neutral-600 transition-colors hover:border-neutral-900 hover:text-neutral-900">
            {openSections.details ? <Minus size={14} /> : <Plus size={14} />}
          </span>
        </button>

        <AnimatePresence>
          {openSections.details && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="pt-5 sm:pt-8">
                <div className="max-w-4xl space-y-4 overflow-x-hidden text-xs leading-relaxed font-light break-words text-neutral-700 sm:text-sm">
                  {product.description ? (
                    <div
                      className="prose prose-neutral max-w-none overflow-x-auto whitespace-pre-line text-neutral-700 [&_img]:h-auto [&_img]:max-w-full [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto"
                      dangerouslySetInnerHTML={{
                        __html: product.description,
                      }}
                    />
                  ) : (
                    <p>
                      {product.short_description ||
                        `Meticulously handcrafted from premium ${product.material || 'timber'}. Designed with an enduring architectural presence, every contour is finished by master artisans using time-honored techniques.`}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 02. DIMENSIONS & SPECIFICATIONS */}
      <div className="py-5 sm:py-8">
        <button
          type="button"
          onClick={() => toggle('dimensions')}
          className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
            <span className="shrink-0 font-mono text-xs tracking-widest text-neutral-400">
              02
            </span>
            <h3 className="font-serif text-lg font-light tracking-[0.04em] text-neutral-900 uppercase sm:text-2xl sm:tracking-[0.06em]">
              Dimensions &amp; Specifications
            </h3>
          </div>
          <span className="shrink-0 border border-neutral-200 p-1 text-neutral-600 transition-colors hover:border-neutral-900 hover:text-neutral-900">
            {openSections.dimensions ? <Minus size={14} /> : <Plus size={14} />}
          </span>
        </button>

        <AnimatePresence>
          {openSections.dimensions && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="space-y-5 pt-5 sm:space-y-6 sm:pt-8">
                {/* 4-Item Dimension Header Grid */}
                <div className="grid grid-cols-2 gap-2.5 font-mono text-xs sm:grid-cols-4 sm:gap-3">
                  <div className="border border-neutral-200 bg-white p-3 text-center sm:p-4">
                    <span className="block text-[9px] tracking-wider text-neutral-400 uppercase sm:text-[10px] sm:tracking-widest">
                      Length (Panjang)
                    </span>
                    <span className="mt-1 block font-serif text-lg font-normal text-neutral-900 sm:text-xl">
                      {length ? `${length} cm` : '-'}
                    </span>
                  </div>
                  <div className="border border-neutral-200 bg-white p-3 text-center sm:p-4">
                    <span className="block text-[9px] tracking-wider text-neutral-400 uppercase sm:text-[10px] sm:tracking-widest">
                      Width (Lebar)
                    </span>
                    <span className="mt-1 block font-serif text-lg font-normal text-neutral-900 sm:text-xl">
                      {width ? `${width} cm` : '-'}
                    </span>
                  </div>
                  <div className="border border-neutral-200 bg-white p-3 text-center sm:p-4">
                    <span className="block text-[9px] tracking-wider text-neutral-400 uppercase sm:text-[10px] sm:tracking-widest">
                      Height (Tinggi)
                    </span>
                    <span className="mt-1 block font-serif text-lg font-normal text-neutral-900 sm:text-xl">
                      {height ? `${height} cm` : '-'}
                    </span>
                  </div>
                  <div className="border border-neutral-200 bg-white p-3 text-center sm:p-4">
                    <span className="block text-[9px] tracking-wider text-neutral-400 uppercase sm:text-[10px] sm:tracking-widest">
                      Net Weight (Berat)
                    </span>
                    <span className="mt-1 block font-serif text-lg font-normal text-neutral-900 sm:text-xl">
                      {product.weight ? `${product.weight} kg` : '-'}
                    </span>
                  </div>
                </div>

                {/* Complete Specifications Table */}
                {specList.length > 0 && (
                  <div className="overflow-x-auto border border-neutral-200/80 bg-white">
                    <table className="w-full text-left text-xs">
                      <tbody className="divide-y divide-neutral-200/70">
                        {specList.map((spec, idx) => (
                          <tr
                            key={idx}
                            className={
                              idx % 2 === 0 ? 'bg-white' : 'bg-neutral-50/40'
                            }
                          >
                            <td className="w-2/5 border-r border-neutral-200/70 px-3 py-2.5 font-light tracking-wide break-words text-neutral-500 uppercase sm:w-1/3 sm:px-5 sm:py-3">
                              {spec.label}
                            </td>
                            <td className="px-3 py-2.5 font-medium break-words text-neutral-900 sm:px-5 sm:py-3">
                              {spec.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 03. CARE & ENDURING BEAUTY */}
      <div className="py-5 sm:py-8">
        <button
          type="button"
          onClick={() => toggle('care')}
          className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
            <span className="shrink-0 font-mono text-xs tracking-widest text-neutral-400">
              03
            </span>
            <h3 className="font-serif text-lg font-light tracking-[0.04em] text-neutral-900 uppercase sm:text-2xl sm:tracking-[0.06em]">
              Care &amp; Enduring Maintenance
            </h3>
          </div>
          <span className="shrink-0 border border-neutral-200 p-1 text-neutral-600 transition-colors hover:border-neutral-900 hover:text-neutral-900">
            {openSections.care ? <Minus size={14} /> : <Plus size={14} />}
          </span>
        </button>

        <AnimatePresence>
          {openSections.care && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 gap-4 pt-5 text-xs leading-relaxed font-light text-neutral-600 sm:gap-6 sm:pt-8 md:grid-cols-3">
                <div className="border border-neutral-200/80 bg-white p-4 sm:p-5">
                  <h4 className="font-semibold tracking-wider text-neutral-900 uppercase">
                    Daily Dusting &amp; Wipe
                  </h4>
                  <p className="mt-2 text-neutral-500">
                    Gently wipe along the grain with a clean, lint-free
                    microfiber cloth. Avoid harsh abrasive cleaners or petroleum
                    solvents.
                  </p>
                </div>
                <div className="border border-neutral-200/80 bg-white p-4 sm:p-5">
                  <h4 className="font-semibold tracking-wider text-neutral-900 uppercase">
                    Material Preservation
                  </h4>
                  <p className="mt-2 text-neutral-500">
                    Crafted with {product.material || 'premium materials'}. Over
                    time, natural materials gracefully deepen in character,
                    embodying authentic organic warmth.
                  </p>
                </div>
                <div className="border border-neutral-200/80 bg-white p-4 sm:p-5">
                  <h4 className="font-semibold tracking-wider text-neutral-900 uppercase">
                    Climate Conditioning
                  </h4>
                  <p className="mt-2 text-neutral-500">
                    Position away from direct continuous heating radiators to
                    maintain optimal equilibrium moisture content throughout the
                    year.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 04. WHITE GLOVE DELIVERY & PACKAGING */}
      <div className="py-5 sm:py-8">
        <button
          type="button"
          onClick={() => toggle('delivery')}
          className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
            <span className="shrink-0 font-mono text-xs tracking-widest text-neutral-400">
              04
            </span>
            <h3 className="font-serif text-lg font-light tracking-[0.04em] text-neutral-900 uppercase sm:text-2xl sm:tracking-[0.06em]">
              Delivery &amp; Crated Packaging
            </h3>
          </div>
          <span className="shrink-0 border border-neutral-200 p-1 text-neutral-600 transition-colors hover:border-neutral-900 hover:text-neutral-900">
            {openSections.delivery ? <Minus size={14} /> : <Plus size={14} />}
          </span>
        </button>

        <AnimatePresence>
          {openSections.delivery && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="space-y-4 pt-5 text-xs leading-relaxed font-light text-neutral-600 sm:pt-8">
                <div className="flex items-start gap-3">
                  <Truck
                    size={18}
                    className="mt-0.5 shrink-0 text-neutral-900"
                  />
                  <div>
                    <h4 className="font-semibold tracking-wider text-neutral-900 uppercase">
                      Fully Assembled Crated Freight Delivery
                    </h4>
                    <p className="mt-1 text-neutral-500">
                      Shipped in custom shock-absorbing export wooden crates to
                      safeguard corners and surfaces during transit. Arrives
                      fully assembled and ready for placement.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ============================================================================
// 5. RH INTEGRATED COLLECTION BUNDLE
// ============================================================================
function RHCollectionBundleSection({
  linkedProducts,
  collectionName,
}: {
  linkedProducts: ApiProduct[];
  collectionName: string;
}) {
  if (!linkedProducts || linkedProducts.length === 0) return null;

  return (
    <section
      id="collection-items"
      className="mb-14 border-t border-neutral-200/80 pt-10 sm:mb-20 sm:pt-16"
    >
      <div className="mx-auto mb-7 max-w-2xl space-y-2 text-center sm:mb-10">
        <span className="text-[10px] font-light tracking-[0.28em] text-neutral-400 uppercase sm:tracking-[0.35em]">
          The Curated Suite
        </span>
        <h2 className="font-serif text-xl font-light tracking-[0.06em] text-neutral-900 uppercase sm:text-3xl">
          Pieces in the {collectionName}
        </h2>
        <p className="text-xs font-light text-neutral-500">
          Each piece shares harmonious architectural profiles, proportioned to
          create a cohesive interior dialogue.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
        {linkedProducts.map((item, idx) => {
          const imgUrl =
            item.primary_image?.image_url || item.images?.[0]?.image_url;

          return (
            <div
              key={item.id || idx}
              className="group flex flex-col border border-neutral-200/90 bg-white transition-all duration-300 hover:border-neutral-950"
            >
              <Link
                href={`/shop/products/${item.slug}`}
                className="relative aspect-4/3 w-full overflow-hidden bg-neutral-50 p-2.5 sm:p-4"
              >
                {imgUrl ? (
                  <img
                    src={imgUrl}
                    alt={item.name}
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <ProductImagePlaceholder
                    name={item.name}
                    sku={item.sku}
                    category={item.category?.name}
                    size="sm"
                  />
                )}
              </Link>

              <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
                <div>
                  <span className="font-mono text-[9px] tracking-wider text-neutral-400 uppercase">
                    ITEM #{item.sku || '-'}
                  </span>
                  <Link
                    href={`/shop/products/${item.slug}`}
                    className="mt-1 line-clamp-2 block font-serif text-xs font-normal tracking-wide text-neutral-900 uppercase transition-colors hover:text-neutral-600 sm:text-base"
                  >
                    {item.name}
                  </Link>
                  {item.material && (
                    <p className="mt-1 truncate text-[10px] font-light text-neutral-500 sm:text-[11px]">
                      {item.material}
                    </p>
                  )}
                </div>

                <div className="mt-3 border-t border-neutral-100 pt-2.5 sm:mt-4 sm:pt-3">
                  <Link
                    href={`/shop/products/${item.slug}`}
                    className="inline-flex items-center gap-1 text-[9px] font-light tracking-[0.16em] text-neutral-900 uppercase hover:underline sm:text-[10px] sm:tracking-[0.2em]"
                  >
                    <span>View Specs</span>
                    <ArrowRight size={11} />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ============================================================================
// 6. RH RELATED PRODUCTS (Companion Furniture)
// ============================================================================
function RHRelatedProducts({ products }: { products: ApiProduct[] }) {
  return (
    <section className="mb-10 border-t border-neutral-200/80 pt-10 sm:mb-16 sm:pt-16">
      <div className="mx-auto mb-6 max-w-2xl space-y-2 text-center sm:mb-10">
        <span className="text-[10px] font-light tracking-[0.28em] text-neutral-400 uppercase sm:tracking-[0.35em]">
          Curated Harmonies
        </span>
        <h2 className="font-serif text-xl font-light tracking-[0.06em] text-neutral-900 uppercase sm:text-3xl">
          Complementary Pieces
        </h2>
        <p className="text-xs font-light text-neutral-500">
          Discover architectural pairings designed to enrich your space with
          enduring teak craftsmanship.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

// ============================================================================
// 7. RH CUSTOMER REVIEWS (Editorial Testimonials)
// ============================================================================
function RHCustomerReviews({
  reviews,
  averageRating,
  reviewCount,
  ratingCountData,
  productId,
  userReview,
}: {
  reviews: ProductReview[];
  averageRating: number;
  reviewCount: number;
  ratingCountData?: { star: number; count: number }[];
  productId: number;
  userReview?: ProductReview;
}) {
  const totalReviews = reviewCount || reviews.length || 1;

  const ratingMap = useMemo(() => {
    if (!ratingCountData || !Array.isArray(ratingCountData)) return {};
    return ratingCountData.reduce(
      (acc, item) => {
        acc[item.star] = item.count;
        return acc;
      },
      {} as Record<number, number>,
    );
  }, [ratingCountData]);

  const ratingCounts = [5, 4, 3, 2, 1].map((rating) => {
    const count = ratingMap[rating] || 0;
    return {
      rating,
      count,
      percentage: (count / totalReviews) * 100,
    };
  });

  return (
    <section className="mb-14 border-t border-neutral-200/80 pt-10 sm:mb-20 sm:pt-16">
      <div className="mx-auto mb-7 max-w-2xl space-y-2 text-center sm:mb-10">
        <span className="text-[10px] font-light tracking-[0.28em] text-neutral-400 uppercase sm:tracking-[0.35em]">
          Patron Experiences
        </span>
        <h2 className="font-serif text-xl font-light tracking-[0.06em] text-neutral-900 uppercase sm:text-3xl">
          Client Reflections
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-3 md:gap-10">
        {/* Rating Summary Column */}
        <div className="space-y-4 border border-neutral-200/90 bg-white p-5 text-center sm:p-8">
          <span className="font-serif text-4xl font-light text-neutral-900 sm:text-5xl">
            {averageRating ? averageRating.toFixed(1) : '5.0'}
          </span>
          <div className="flex justify-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                size={16}
                className={
                  s <= Math.round(averageRating || 5)
                    ? 'fill-neutral-950 text-neutral-950'
                    : 'text-neutral-200'
                }
              />
            ))}
          </div>
          <p className="text-[11px] font-light tracking-widest text-neutral-400 uppercase">
            Based on {reviewCount} reflections
          </p>

          <div className="mt-6 space-y-2 text-xs">
            {ratingCounts.map(({ rating, percentage, count }) => (
              <div key={rating} className="flex items-center gap-2">
                <span className="w-4 font-mono text-[10px] text-neutral-400">
                  {rating}
                </span>
                <div className="h-1 flex-1 overflow-hidden bg-neutral-100">
                  <div
                    className="h-full bg-neutral-950"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="w-5 text-right font-mono text-[10px] text-neutral-400">
                  {count}
                </span>
              </div>
            ))}
          </div>

          <RHReviewForm productId={productId} existingReview={userReview} />
        </div>

        {/* Reviews List */}
        <div className="space-y-3 sm:space-y-4 md:col-span-2">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="space-y-2.5 border border-neutral-200/80 bg-white p-4 sm:space-y-3 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-serif text-sm font-normal text-neutral-900 uppercase sm:text-base">
                  {rev.user?.name || 'Verified Patron'}
                </span>
                <div className="flex shrink-0 gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={13}
                      className={
                        s <= rev.rating
                          ? 'fill-neutral-950 text-neutral-950'
                          : 'text-neutral-200'
                      }
                    />
                  ))}
                </div>
              </div>
              <p className="text-xs leading-relaxed font-light break-words text-neutral-700 sm:text-sm">
                &ldquo;{rev.comment}&rdquo;
              </p>
              <span className="block font-mono text-[10px] text-neutral-400">
                {new Date(rev.created_at).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 8. REVIEW FORM (Subtle Architectural)
// ============================================================================
function RHReviewForm({
  productId,
  existingReview,
}: {
  productId: number;
  existingReview?: ProductReview;
}) {
  const { auth } = usePage<SharedData>().props;
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(existingReview?.comment || '');
  const [prevReview, setPrevReview] = useState(existingReview);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  if (existingReview !== prevReview) {
    setPrevReview(existingReview);
    if (existingReview) {
      setRating(existingReview.rating);
      setComment(existingReview.comment || '');
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setMessage({ type: 'error', text: 'Please select a star rating.' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    const endpoint = `/shop/products/${productId}/reviews`;
    const method = existingReview ? 'put' : 'post';

    router[method](
      endpoint,
      { product_id: productId, rating, comment },
      {
        preserveScroll: true,
        onSuccess: () => {
          setMessage({
            type: 'success',
            text: 'Your reflection has been submitted with gratitude.',
          });
          if (!existingReview) {
            setRating(0);
            setComment('');
          }
        },
        onError: (errs) => {
          setMessage({
            type: 'error',
            text: Object.values(errs)[0] || 'Unable to record review.',
          });
        },
        onFinish: () => setIsSubmitting(false),
      },
    );
  };

  if (!auth.user) {
    return (
      <div className="mt-6 border-t border-neutral-200/60 pt-4 text-center text-xs font-light text-neutral-500">
        <p className="mb-2">
          Sign in to share your experience with this design.
        </p>
        <Link
          href="/login"
          className="inline-block border border-neutral-950 px-4 py-2 text-[10px] font-medium tracking-[0.2em] text-neutral-950 uppercase transition-colors hover:bg-neutral-950 hover:text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-3 border-t border-neutral-200/60 pt-4 text-left">
      <h4 className="text-[10px] font-semibold tracking-widest text-neutral-900 uppercase">
        {existingReview ? 'Update Reflection' : 'Write a Reflection'}
      </h4>
      {message && (
        <div
          className={`p-2.5 text-[11px] ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-rose-50 text-rose-800'
          }`}
        >
          {message.text}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex justify-center gap-1">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setRating(s)}
              onMouseEnter={() => setHoverRating(s)}
              onMouseLeave={() => setHoverRating(0)}
              className="cursor-pointer transition-transform hover:scale-110"
            >
              <Star
                size={18}
                className={
                  s <= (hoverRating || rating)
                    ? 'fill-neutral-950 text-neutral-950'
                    : 'text-neutral-200'
                }
              />
            </button>
          ))}
        </div>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full border border-neutral-200 p-2.5 text-base text-neutral-900 focus:border-neutral-950 focus:outline-hidden sm:text-xs"
          placeholder="Reflect on the craftsmanship and utility..."
          required
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full border border-neutral-950 bg-neutral-950 py-2.5 text-[10px] font-medium tracking-[0.2em] text-white uppercase transition-colors hover:bg-neutral-800 disabled:opacity-50"
        >
          {isSubmitting ? 'Recording...' : 'Submit Reflection'}
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// 9. RH FULLSCREEN EDITORIAL LIGHTBOX
// ============================================================================
interface RHZoomModalProps {
  onClose: () => void;
  images: ProductImage[];
  currentIndex: number;
  setCurrentIndex: (i: number) => void;
  productTitle: string;
}

const MIN_LIGHTBOX_ZOOM = 1;
const MAX_LIGHTBOX_ZOOM = 3;
const LIGHTBOX_ZOOM_STEP = 0.5;

function RHZoomModal({
  onClose,
  images,
  currentIndex,
  setCurrentIndex,
  productTitle,
}: RHZoomModalProps) {
  const [zoom, setZoom] = useState(MIN_LIGHTBOX_ZOOM);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const frameRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    panX: number;
    panY: number;
  } | null>(null);
  const didDragRef = useRef(false);

  const clampPan = (nextX: number, nextY: number, scale: number) => {
    if (scale <= MIN_LIGHTBOX_ZOOM) {
      return { x: 0, y: 0 };
    }

    const frame = frameRef.current;
    const img = imageRef.current;
    if (!frame || !img) {
      return { x: nextX, y: nextY };
    }

    const maxX = Math.max(0, (img.offsetWidth * scale - frame.clientWidth) / 2);
    const maxY = Math.max(
      0,
      (img.offsetHeight * scale - frame.clientHeight) / 2,
    );

    return {
      x: Math.min(maxX, Math.max(-maxX, nextX)),
      y: Math.min(maxY, Math.max(-maxY, nextY)),
    };
  };

  const applyZoom = (nextZoom: number) => {
    const clampedZoom = Math.min(
      MAX_LIGHTBOX_ZOOM,
      Math.max(MIN_LIGHTBOX_ZOOM, Number(nextZoom.toFixed(2))),
    );
    setZoom(clampedZoom);
    setPan((prev) => clampPan(prev.x, prev.y, clampedZoom));
  };

  const resetZoom = () => {
    setZoom(MIN_LIGHTBOX_ZOOM);
    setPan({ x: 0, y: 0 });
  };

  const goToPrevious = () => {
    resetZoom();
    setCurrentIndex(currentIndex > 0 ? currentIndex - 1 : images.length - 1);
  };

  const goToNext = () => {
    resetZoom();
    setCurrentIndex(currentIndex < images.length - 1 ? currentIndex + 1 : 0);
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        setZoom(MIN_LIGHTBOX_ZOOM);
        setPan({ x: 0, y: 0 });
        setCurrentIndex(
          currentIndex > 0 ? currentIndex - 1 : images.length - 1,
        );
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        setZoom(MIN_LIGHTBOX_ZOOM);
        setPan({ x: 0, y: 0 });
        setCurrentIndex(
          currentIndex < images.length - 1 ? currentIndex + 1 : 0,
        );
      } else if (e.key === '+' || e.key === '=') {
        setZoom((prev) => {
          const next = Math.min(
            MAX_LIGHTBOX_ZOOM,
            Number((prev + LIGHTBOX_ZOOM_STEP).toFixed(2)),
          );
          setPan((currentPan) => clampPan(currentPan.x, currentPan.y, next));
          return next;
        });
      } else if (e.key === '-' || e.key === '_') {
        setZoom((prev) => {
          const next = Math.max(
            MIN_LIGHTBOX_ZOOM,
            Number((prev - LIGHTBOX_ZOOM_STEP).toFixed(2)),
          );
          setPan((currentPan) => clampPan(currentPan.x, currentPan.y, next));
          return next;
        });
      } else if (e.key === '0') {
        setZoom(MIN_LIGHTBOX_ZOOM);
        setPan({ x: 0, y: 0 });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentIndex, images.length, onClose, setCurrentIndex]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= MIN_LIGHTBOX_ZOOM || e.button !== 0) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    didDragRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;

    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;

    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      didDragRef.current = true;
    }

    setPan(
      clampPan(
        dragStartRef.current.panX + dx,
        dragStartRef.current.panY + dy,
        zoom,
      ),
    );
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStartRef.current = null;
    setIsDragging(false);
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (zoom === MIN_LIGHTBOX_ZOOM) {
      applyZoom(2);
    } else {
      resetZoom();
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    applyZoom(zoom + delta);
  };

  const zoomPercent = Math.round(zoom * 100);
  const formattedIndex = String(currentIndex + 1).padStart(2, '0');
  const formattedTotal = String(images.length).padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-md md:p-8"
      onClick={onClose}
    >
      {/* Top Header Bar */}
      <div className="absolute top-3 right-3 left-3 z-20 flex items-center justify-between gap-3 text-white/70 sm:top-6 sm:right-6 sm:left-6 sm:gap-4">
        <div className="min-w-0 truncate font-serif text-xs tracking-[0.14em] text-white uppercase sm:text-sm sm:tracking-[0.2em]">
          {productTitle} &bull;{' '}
          <span className="font-mono text-xs text-white/50">
            {formattedIndex} of {formattedTotal}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/20 text-white transition-colors hover:border-white hover:bg-white hover:text-black"
          aria-label="Close exhibition view"
        >
          <X size={18} />
        </button>
      </div>

      {/* Previous Image Chevron */}
      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goToPrevious();
          }}
          className="absolute left-3 z-20 flex h-10 w-10 cursor-pointer items-center justify-center border border-white/20 bg-black/60 text-white transition-colors hover:border-white hover:bg-white hover:text-black sm:left-6 sm:h-12 sm:w-12"
          aria-label="Previous image"
        >
          <ChevronLeft size={22} />
        </button>
      )}

      {/* High-Res Center Image */}
      <div
        ref={frameRef}
        className={cn(
          'relative flex max-h-[70vh] max-w-[90vw] items-center justify-center overflow-hidden bg-white p-3 select-none sm:max-h-[80vh] sm:max-w-[82vw] sm:p-8',
          zoom > MIN_LIGHTBOX_ZOOM
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-zoom-in',
        )}
        style={{ touchAction: zoom > MIN_LIGHTBOX_ZOOM ? 'none' : 'auto' }}
        onClick={handleImageClick}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <img
          ref={imageRef}
          src={images[currentIndex]?.image_url}
          alt={images[currentIndex]?.alt_text || productTitle}
          draggable={false}
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
          className={cn(
            'max-h-[62vh] max-w-[82vw] object-contain sm:max-h-[72vh] sm:max-w-[74vw]',
            isDragging
              ? 'transition-none'
              : 'transition-transform duration-200 ease-out',
          )}
        />
      </div>

      {/* Next Image Chevron */}
      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goToNext();
          }}
          className="absolute right-3 z-20 flex h-10 w-10 cursor-pointer items-center justify-center border border-white/20 bg-black/60 text-white transition-colors hover:border-white hover:bg-white hover:text-black sm:right-6 sm:h-12 sm:w-12"
          aria-label="Next image"
        >
          <ChevronRight size={22} />
        </button>
      )}

      {/* Bottom Zoom Controls Bar */}
      <div
        className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center border border-white/20 bg-black/80 backdrop-blur-md sm:bottom-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => applyZoom(zoom - LIGHTBOX_ZOOM_STEP)}
          disabled={zoom <= MIN_LIGHTBOX_ZOOM}
          className="flex h-10 w-10 cursor-pointer items-center justify-center text-white transition-colors hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-white"
          aria-label="Zoom out"
          title="Zoom out (-)"
        >
          <ZoomOut size={16} />
        </button>

        <button
          type="button"
          onClick={resetZoom}
          disabled={zoom === MIN_LIGHTBOX_ZOOM}
          className="min-w-[4.5rem] cursor-pointer border-x border-white/20 px-3 py-2 font-mono text-xs tracking-[0.15em] text-white transition-colors hover:bg-white/10 disabled:cursor-default disabled:hover:bg-transparent"
          aria-label="Reset zoom to 100%"
          title="Reset zoom (0)"
        >
          {zoomPercent}%
        </button>

        <button
          type="button"
          onClick={() => applyZoom(zoom + LIGHTBOX_ZOOM_STEP)}
          disabled={zoom >= MAX_LIGHTBOX_ZOOM}
          className="flex h-10 w-10 cursor-pointer items-center justify-center text-white transition-colors hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-white"
          aria-label="Zoom in"
          title="Zoom in (+)"
        >
          <ZoomIn size={16} />
        </button>

        {zoom > MIN_LIGHTBOX_ZOOM && (
          <button
            type="button"
            onClick={resetZoom}
            className="flex h-10 w-10 cursor-pointer items-center justify-center border-l border-white/20 text-white transition-colors hover:bg-white hover:text-black"
            aria-label="Reset zoom"
            title="Reset view"
          >
            <RotateCcw size={15} />
          </button>
        )}
      </div>
    </motion.div>
  );
}
