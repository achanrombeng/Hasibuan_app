import {
  LinkedProductsSelector,
  ProductOption,
} from '@/components/admin/LinkedProductsSelector';
import ImageCropDialog from '@/components/ImageCropDialog';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { Combobox } from '@/components/ui/combobox';
import { useTranslation } from '@/hooks/use-translation';
import AdminLayout from '@/layouts/admin/admin-layout';
import { compressImage } from '@/utils/image-compress';
import { Head, Link, router, useForm } from '@inertiajs/react';
import MDEditor from '@uiw/react-md-editor';
import {
  ArrowLeft,
  Crop,
  Globe,
  Info,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';

interface Category {
  id: number;
  name: string;
}

interface StatusOption {
  value: string;
  name: string;
}

interface CreateProductProps {
  categories: Category[];
  statuses: StatusOption[];
  allProducts?: ProductOption[];
}

export default function CreateProduct({
  categories,
  statuses,
  allProducts = [],
}: CreateProductProps) {
  const [previewImages, setPreviewImages] = useState<
    { file: File; preview: string }[]
  >([]);
  const [primaryIndex, setPrimaryIndex] = useState(0);
  const [isCompressing, setIsCompressing] = useState(false);
  const [cropTargetIndex, setCropTargetIndex] = useState<number | null>(null);
  const [specifications, setSpecifications] = useState<
    { key: string; value: string }[]
  >([]);
  const [selectedLinkedProductIds, setSelectedLinkedProductIds] = useState<
    number[]
  >([]);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const returnUrl =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('return_to') ||
        (sessionStorage.getItem('admin_products_last_query')
          ? `/admin/products${sessionStorage.getItem('admin_products_last_query')}`
          : '/admin/products')
      : '/admin/products';

  const { data, setData, processing, errors } = useForm({
    name: '',
    sku: '',
    category_id: '',
    short_description: '',
    description: '',
    low_stock_threshold: '5',
    track_stock: true,
    allow_backorder: false,
    is_pre_order: false,
    weight: '',
    length: '',
    width: '',
    height: '',
    shipping_class: '',
    material: '',
    color: '',
    status: 'active',
    is_featured: false,
    is_new_arrival: false,
    meta_title: '',
    meta_description: '',
    meta_keywords: '',
  });

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsCompressing(true);
    try {
      const fileArray = Array.from(files);
      const compressedImages = await Promise.all(
        fileArray.map(async (file) => {
          const compressedFile = await compressImage(file, {
            maxSizeMB: 2,
          });
          return {
            file: compressedFile,
            preview: URL.createObjectURL(compressedFile),
          };
        }),
      );

      setPreviewImages((prev) => [...prev, ...compressedImages]);
    } catch (error) {
      console.error('Error compressing images:', error);
    } finally {
      setIsCompressing(false);
    }
  };

  const removeImage = (index: number) => {
    setPreviewImages((prev) => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].preview);
      newImages.splice(index, 1);
      return newImages;
    });
    if (primaryIndex === index) {
      setPrimaryIndex(0);
    } else if (primaryIndex > index) {
      setPrimaryIndex(primaryIndex - 1);
    }
  };

  const handleCropped = async (croppedFile: File) => {
    if (cropTargetIndex === null) return;
    const compressed = await compressImage(croppedFile, { maxSizeMB: 2 });
    setPreviewImages((prev) => {
      const next = [...prev];
      const current = next[cropTargetIndex];
      if (!current) return prev;
      URL.revokeObjectURL(current.preview);
      next[cropTargetIndex] = {
        file: compressed,
        preview: URL.createObjectURL(compressed),
      };
      return next;
    });
  };

  const addSpecification = () => {
    setSpecifications((prev) => [...prev, { key: '', value: '' }]);
  };

  const removeSpecification = (index: number) => {
    setSpecifications((prev) => prev.filter((_, i) => i !== index));
  };

  const updateSpecification = (
    index: number,
    field: 'key' | 'value',
    value: string,
  ) => {
    setSpecifications((prev) =>
      prev.map((spec, i) => (i === index ? { ...spec, [field]: value } : spec)),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowConfirmDialog(true);
  };

  const confirmSave = () => {
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('sku', data.sku);
    formData.append('category_id', data.category_id);
    formData.append('short_description', data.short_description);
    formData.append('description', data.description);
    formData.append('low_stock_threshold', data.low_stock_threshold);
    formData.append('track_stock', data.track_stock ? '1' : '0');
    formData.append('allow_backorder', data.allow_backorder ? '1' : '0');
    formData.append('is_pre_order', data.is_pre_order ? '1' : '0');
    if (data.weight) formData.append('weight', data.weight);
    if (data.length) formData.append('length', data.length);
    if (data.width) formData.append('width', data.width);
    if (data.height) formData.append('height', data.height);
    if (data.shipping_class)
      formData.append('shipping_class', data.shipping_class);
    if (data.material) formData.append('material', data.material);
    if (data.color) formData.append('color', data.color);

    // Build specifications object
    const specsObj: Record<string, string> = {};
    specifications.forEach((spec) => {
      if (spec.key.trim() && spec.value.trim()) {
        specsObj[spec.key.trim()] = spec.value.trim();
      }
    });
    if (Object.keys(specsObj).length > 0) {
      formData.append('specifications', JSON.stringify(specsObj));
    }

    if (selectedLinkedProductIds.length > 0) {
      formData.append(
        'linked_product_ids',
        JSON.stringify(selectedLinkedProductIds),
      );
    }

    formData.append('status', data.status);
    formData.append('is_featured', data.is_featured ? '1' : '0');
    formData.append('is_new_arrival', data.is_new_arrival ? '1' : '0');
    if (data.meta_title) formData.append('meta_title', data.meta_title);
    if (data.meta_description)
      formData.append('meta_description', data.meta_description);
    if (data.meta_keywords)
      formData.append('meta_keywords', data.meta_keywords);

    previewImages.forEach((img) => {
      formData.append('images[]', img.file);
    });

    if (returnUrl) {
      formData.append('return_url', returnUrl);
    }

    router.post('/admin/products', formData, {
      forceFormData: true,
      onError: (errors) => {
        setIsSubmitting(false);
        setShowConfirmDialog(false);
        console.error('Form errors:', errors);
      },
      onFinish: () => {
        setIsSubmitting(false);
      },
    });
  };

  const inputClass =
    'w-full rounded-xl border border-terra-200 bg-sand-50 px-3.5 py-2.5 text-base text-terra-900 transition-all placeholder:text-sm placeholder:text-terra-400 focus:border-wood focus:ring-2 focus:ring-wood/50 focus:outline-none sm:px-4 sm:py-3 sm:text-sm';
  const labelClass =
    'mb-1.5 block text-xs font-medium text-terra-700 sm:mb-2 sm:text-sm';

  return (
    <AdminLayout
      breadcrumbs={[
        { title: 'Products', href: returnUrl },
        { title: 'Add Product', href: '/admin/products/create' },
      ]}
    >
      <Head title="Add Product" />

      <div className="mx-auto space-y-5 sm:space-y-6">
        {/* Header */}
        <div className="flex items-start gap-3 sm:items-center sm:gap-4">
          <Link
            href={returnUrl}
            aria-label="Back to products"
            className="shrink-0 rounded-lg p-2 text-terra-600 transition-colors hover:bg-terra-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-terra-900 sm:text-2xl">
              Add New Product
            </h1>
            <p className="mt-0.5 text-xs text-terra-500 sm:mt-1 sm:text-sm">
              Fill in the product details below
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
          {/* 1. Media */}
          <div className="rounded-2xl border border-terra-100 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-terra-900 sm:text-lg">
                Media
              </h2>
              <span className="text-[11px] text-terra-500 sm:text-xs">
                PNG, JPG, WEBP (auto-compressed to 2MB)
              </span>
            </div>

            <div className="space-y-4">
              <div
                className={`cursor-pointer rounded-xl border-2 border-dashed border-terra-200 p-5 text-center transition-colors hover:border-wood sm:p-8 ${isCompressing ? 'pointer-events-none opacity-50' : ''}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={isCompressing}
                />
                {isCompressing ? (
                  <>
                    <Loader2 className="mx-auto mb-3 h-9 w-9 animate-spin text-terra-400 sm:mb-4 sm:h-12 sm:w-12" />
                    <p className="text-sm font-medium text-terra-700 sm:text-base">
                      Compressing image...
                    </p>
                    <p className="mt-1 text-xs text-terra-400 sm:text-sm">
                      Please wait a moment
                    </p>
                  </>
                ) : (
                  <>
                    <Upload className="mx-auto mb-3 h-9 w-9 text-terra-400 sm:mb-4 sm:h-12 sm:w-12" />
                    <p className="text-sm font-medium text-terra-700 sm:text-base">
                      Click to upload image
                    </p>
                    <p className="mt-1 text-xs text-terra-400 sm:text-sm">
                      PNG, JPG, WEBP (auto-compressed to 2MB). Tap image to set
                      as primary, or crop / delete.
                    </p>
                    <div className="mt-2.5 inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl border border-wood/20 bg-wood/5 px-3 py-1.5 text-[11px] text-wood sm:rounded-full sm:py-1 sm:text-xs">
                      <span className="font-semibold">Recommended size:</span>
                      <span>1000 × 1000 px (1:1) or 1000 × 1250 px (4:5)</span>
                    </div>
                  </>
                )}
              </div>

              {previewImages.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                  {previewImages.map((img, index) => (
                    <div
                      key={index}
                      className={`group relative cursor-pointer rounded-xl border-2 transition-colors ${
                        index === primaryIndex
                          ? 'border-wood'
                          : 'border-terra-100 hover:border-terra-300'
                      }`}
                      onClick={() => setPrimaryIndex(index)}
                    >
                      <img
                        src={img.preview}
                        alt={`Preview ${index + 1}`}
                        className="aspect-square w-full rounded-xl object-cover"
                      />
                      {index === primaryIndex && (
                        <span className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded-lg bg-wood px-1.5 py-0.5 text-[10px] text-white sm:top-2 sm:left-2 sm:px-2 sm:py-1 sm:text-xs">
                          <Star className="h-3 w-3" /> Primary
                        </span>
                      )}
                      <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-100 transition-opacity sm:top-2 sm:right-2 sm:gap-1.5 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
                        <button
                          type="button"
                          title="Edit / Crop"
                          aria-label={`Crop preview ${index + 1}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setCropTargetIndex(index);
                          }}
                          className="cursor-pointer rounded-lg bg-white/95 p-1.5 text-terra-700 shadow-sm transition-colors hover:bg-white"
                        >
                          <Crop className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          aria-label={`Delete preview ${index + 1}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            removeImage(index);
                          }}
                          className="cursor-pointer rounded-lg bg-red-500 p-1.5 text-white shadow-sm transition-colors hover:bg-red-600"
                        >
                          <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 2. General Information */}
          <div className="rounded-2xl border border-terra-100 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="mb-4 text-base font-semibold text-terra-900 sm:text-lg">
              General Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className={labelClass}>Product Name *</label>
                <input
                  type="text"
                  value={data.name}
                  onChange={(e) => setData('name', e.target.value)}
                  className={inputClass}
                  placeholder="Enter product name"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-500">{errors.name}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>SKU *</label>
                <input
                  type="text"
                  value={data.sku}
                  onChange={(e) => setData('sku', e.target.value)}
                  className={inputClass}
                  placeholder="KRS-001"
                />
                {errors.sku && (
                  <p className="mt-1 text-sm text-red-500">{errors.sku}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Category *</label>
                <Combobox
                  options={categories.map((cat) => ({
                    value: String(cat.id),
                    label: cat.name,
                  }))}
                  value={data.category_id}
                  onChange={(val) => setData('category_id', val)}
                  placeholder="Select category"
                  searchPlaceholder="Search category..."
                  emptyText="No category found."
                />
                {errors.category_id && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.category_id}
                  </p>
                )}
              </div>
              <div className="min-w-0 md:col-span-2">
                <label className={labelClass}>Short Description</label>
                <div
                  className="max-w-full overflow-x-auto"
                  data-color-mode="light"
                >
                  <MDEditor
                    value={data.short_description}
                    onChange={(val) =>
                      setData('short_description', (val || '').slice(0, 500))
                    }
                    height={180}
                    preview="edit"
                  />
                </div>
                <p className="mt-1 text-right text-xs text-terra-400">
                  {data.short_description.length}/500
                </p>
                {errors.short_description && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.short_description}
                  </p>
                )}
              </div>
              <div className="min-w-0 md:col-span-2">
                <label className={labelClass}>Full Description</label>
                <div
                  className="max-w-full overflow-x-auto"
                  data-color-mode="light"
                >
                  <MDEditor
                    value={data.description}
                    onChange={(val) => setData('description', val || '')}
                    height={320}
                    preview="edit"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4. Product Specifications */}
          <div className="rounded-2xl border border-terra-100 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="mb-4 text-base font-semibold text-terra-900 sm:text-lg">
              Product Specifications
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
              <div>
                <label className={labelClass}>Material</label>
                <input
                  type="text"
                  value={data.material}
                  onChange={(e) => setData('material', e.target.value)}
                  className={inputClass}
                  placeholder="Teak Wood, Natural Rattan, etc."
                />
              </div>
              <div>
                <label className={labelClass}>Color</label>
                <input
                  type="text"
                  value={data.color}
                  onChange={(e) => setData('color', e.target.value)}
                  className={inputClass}
                  placeholder="Dark Brown, Natural, Gold, etc."
                />
              </div>
              <div>
                <label className={labelClass}>Weight (kg)</label>
                <input
                  type="number"
                  step="0.01"
                  value={data.weight}
                  onChange={(e) => setData('weight', e.target.value)}
                  className={inputClass}
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className={labelClass}>Dimensions (cm)</label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    step="0.01"
                    value={data.length}
                    onChange={(e) => setData('length', e.target.value)}
                    className={`${inputClass} px-2.5 sm:px-4`}
                    placeholder="Length"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={data.width}
                    onChange={(e) => setData('width', e.target.value)}
                    className={`${inputClass} px-2.5 sm:px-4`}
                    placeholder="Width"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={data.height}
                    onChange={(e) => setData('height', e.target.value)}
                    className={`${inputClass} px-2.5 sm:px-4`}
                    placeholder="Height"
                  />
                </div>
              </div>
            </div>

            {/* Additional Specification Details */}
            <div className="mt-5 border-t border-terra-100 pt-5 sm:mt-6 sm:pt-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-medium text-terra-700 sm:text-sm">
                  Additional Specifications
                </label>
                <button
                  type="button"
                  onClick={addSpecification}
                  className="flex cursor-pointer items-center gap-1 rounded-lg bg-terra-100 px-3 py-1.5 text-xs font-medium text-terra-700 transition-colors hover:bg-terra-200 sm:text-sm"
                >
                  <Plus className="h-4 w-4" /> Add Spec
                </button>
              </div>
              {specifications.length > 0 && (
                <div className="space-y-3">
                  {specifications.map((spec, index) => (
                    <div
                      key={index}
                      className="flex flex-col gap-2 rounded-xl border border-terra-100 bg-terra-50/30 p-2.5 sm:flex-row sm:items-center sm:gap-3 sm:border-0 sm:bg-transparent sm:p-0"
                    >
                      <input
                        type="text"
                        value={spec.key}
                        onChange={(e) =>
                          updateSpecification(index, 'key', e.target.value)
                        }
                        className={inputClass}
                        placeholder="Key (e.g. Finishing)"
                      />
                      <div className="flex flex-1 items-center gap-2">
                        <input
                          type="text"
                          value={spec.value}
                          onChange={(e) =>
                            updateSpecification(index, 'value', e.target.value)
                          }
                          className={inputClass}
                          placeholder="Value (e.g. Melamine Coated)"
                        />
                        <button
                          type="button"
                          onClick={() => removeSpecification(index)}
                          aria-label="Remove specification"
                          className="shrink-0 cursor-pointer rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {specifications.length === 0 && (
                <p className="text-xs text-terra-400 sm:text-sm">
                  No additional specifications yet. Click &quot;Add Spec&quot;
                  to add one.
                </p>
              )}
            </div>
          </div>

          {/* 5. Linked / Collection Products */}
          <LinkedProductsSelector
            allProducts={allProducts}
            selectedIds={selectedLinkedProductIds}
            onChange={setSelectedLinkedProductIds}
          />

          {/* 6. Product Status */}
          <div className="rounded-2xl border border-terra-100 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="mb-4 text-base font-semibold text-terra-900 sm:text-lg">
              Publishing Status
            </h2>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Product Publication Status</label>
                <Combobox
                  options={statuses
                    .filter((s) => ['active', 'draft'].includes(s.value))
                    .map((s) => ({
                      value: s.value,
                      label: s.name,
                    }))}
                  value={data.status}
                  onChange={(val) => setData('status', val)}
                  placeholder="Select status"
                  searchPlaceholder="Search status..."
                  emptyText="No status found."
                />
                {previewImages.length === 0 && (
                  <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700 sm:items-center">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-500 sm:mt-0" />
                    <span>
                      Products without photos will automatically be saved as{' '}
                      <strong>Draft</strong>.
                    </span>
                  </p>
                )}
              </div>

              <div className="space-y-3 border-t border-terra-100 pt-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={data.is_featured}
                    onChange={(e) => setData('is_featured', e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-terra-300 text-wood focus:ring-wood"
                  />
                  <div>
                    <span className="text-sm font-medium text-terra-900">
                      Featured Product
                    </span>
                    <p className="text-xs text-terra-500">
                      Display prominent FEATURED badge and priority placement in
                      catalogs.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* 8. SEO */}
          <div className="rounded-2xl border border-terra-100 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <Globe className="h-5 w-5 text-terra-500" />
              <h2 className="text-base font-semibold text-terra-900 sm:text-lg">
                SEO
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:gap-6">
              <div>
                <label className={labelClass}>Meta Title</label>
                <input
                  type="text"
                  value={data.meta_title}
                  onChange={(e) => setData('meta_title', e.target.value)}
                  className={inputClass}
                  placeholder="Page title for search engines"
                  maxLength={60}
                />
                <p className="mt-1 text-right text-xs text-terra-400">
                  {data.meta_title.length}/60
                </p>
              </div>
              <div>
                <label className={labelClass}>Meta Description</label>
                <textarea
                  value={data.meta_description}
                  onChange={(e) => setData('meta_description', e.target.value)}
                  rows={2}
                  className={inputClass + ' resize-none'}
                  placeholder="Short description for search engines"
                  maxLength={160}
                />
                <p className="mt-1 text-right text-xs text-terra-400">
                  {data.meta_description.length}/160
                </p>
              </div>
              <div>
                <label className={labelClass}>Meta Keywords</label>
                <input
                  type="text"
                  value={data.meta_keywords}
                  onChange={(e) => setData('meta_keywords', e.target.value)}
                  className={inputClass}
                  placeholder="keyword 1, keyword 2, keyword 3"
                />
                <p className="mt-1 text-xs text-terra-400">
                  Separate with commas
                </p>
              </div>

              {/* SERP Preview */}
              {(data.meta_title || data.name) && (
                <div className="overflow-hidden rounded-xl bg-sand-50 p-3.5 sm:p-4">
                  <p className="mb-2 text-xs font-medium text-terra-500">
                    Google Search Preview
                  </p>
                  <div className="space-y-1">
                    <p className="truncate text-base text-blue-700 sm:text-lg">
                      {data.meta_title || data.name}
                    </p>
                    <p className="truncate text-xs text-green-700 sm:text-sm">
                      ronica.com/shop/products/
                      {data.name.toLowerCase().replace(/\s+/g, '-') ||
                        'new-product'}
                    </p>
                    <p className="line-clamp-2 text-xs text-terra-600 sm:text-sm">
                      {data.meta_description ||
                        data.short_description ||
                        'Product description will appear here...'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Submit Bar */}
          <div className="sticky bottom-3 z-30 flex flex-col gap-3 rounded-2xl border border-neutral-200/80 bg-white/95 p-3.5 shadow-xl backdrop-blur-md sm:bottom-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
            <span className="hidden text-xs font-medium text-neutral-500 md:inline">
              Please ensure product details and specifications are accurate
              before saving
            </span>
            <div className="flex w-full items-center gap-2.5 sm:ml-auto sm:w-auto sm:gap-3">
              <Link
                href={returnUrl}
                className="flex-1 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-center text-sm font-medium text-neutral-700 transition-all hover:bg-neutral-50 active:scale-[0.98] sm:flex-none sm:px-6 sm:py-3"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={processing}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-md transition-all hover:bg-black active:scale-[0.98] disabled:opacity-50 sm:flex-none sm:px-6 sm:py-3"
              >
                <Save className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                <span>{processing ? 'Saving...' : 'Save Product'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      <ImageCropDialog
        open={cropTargetIndex !== null}
        file={
          cropTargetIndex !== null
            ? (previewImages[cropTargetIndex]?.file ?? null)
            : null
        }
        onClose={() => setCropTargetIndex(null)}
        onCropped={handleCropped}
      />

      {/* Confirm Save Product Dialog */}
      <ConfirmDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        title={t('admin.products.confirm_save_title')}
        description={t('admin.products.confirm_save_desc')}
        confirmText={t('admin.products.confirm_save_button')}
        cancelText={t('common.cancel')}
        variant="default"
        isLoading={isSubmitting}
        onConfirm={confirmSave}
      />
    </AdminLayout>
  );
}
