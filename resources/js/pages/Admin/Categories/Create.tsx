import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { useTranslation } from '@/hooks/use-translation';
import AdminLayout from '@/layouts/admin/admin-layout';
import { compressImage } from '@/utils/image-compress';
import { Head, Link, router, useForm } from '@inertiajs/react';
import MDEditor from '@uiw/react-md-editor';
import { ArrowLeft, Image as ImageIcon, Loader2, Save, X } from 'lucide-react';
import { useState } from 'react';

export default function CreateCategory() {
  const { data, setData, processing, errors } = useForm<{
    name: string;
    description: string;
    parent_id: number | null;
    is_active: boolean;
    is_featured: boolean;
    sort_order: number | '';
    image: File | null;
  }>({
    name: '',
    description: '',
    parent_id: null,
    is_active: true,
    is_featured: false,
    sort_order: 0,
    image: null,
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useTranslation();

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsCompressing(true);
      try {
        const compressedFile = await compressImage(file, {
          maxSizeMB: 2,
        });
        setData('image', compressedFile);
        setImagePreview(URL.createObjectURL(compressedFile));
      } catch (error) {
        console.error('Error compressing image:', error);
      } finally {
        setIsCompressing(false);
      }
    }
  };

  const removeImage = () => {
    setData('image', null);
    setImagePreview(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowConfirmDialog(true);
  };

  const confirmSave = () => {
    setIsSubmitting(true);
    router.post(
      '/admin/categories',
      {
        ...data,
        image: data.image,
      },
      {
        forceFormData: true,
        onError: (errors) => {
          setIsSubmitting(false);
          setShowConfirmDialog(false);
          console.error('Form errors:', errors);
        },
        onFinish: () => {
          setIsSubmitting(false);
        },
      },
    );
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { title: 'Categories', href: '/admin/categories' },
        { title: 'Add Category', href: '/admin/categories/create' },
      ]}
    >
      <Head title="Add Category" />

      <div className="w-full space-y-5 sm:space-y-6">
        {/* Header */}
        <div className="flex items-start gap-3 sm:items-center sm:gap-4">
          <Link
            href="/admin/categories"
            aria-label="Back to categories"
            className="shrink-0 rounded-lg p-2 text-terra-600 transition-colors hover:bg-terra-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-terra-900 sm:text-2xl">
              Add New Category
            </h1>
            <p className="mt-0.5 text-xs text-terra-500 sm:mt-1 sm:text-sm">
              Create a new category for products
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
          <div className="rounded-2xl border border-terra-100 bg-white p-4 shadow-sm sm:p-6">
            <div className="space-y-4 sm:space-y-6">
              {/* Category Name */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-terra-700 sm:mb-2 sm:text-sm">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={data.name}
                  onChange={(e) => setData('name', e.target.value)}
                  className="w-full rounded-xl border border-terra-200 bg-sand-50 px-3.5 py-2.5 text-base text-terra-900 transition-all placeholder:text-sm placeholder:text-terra-400 focus:border-wood focus:ring-2 focus:ring-wood/50 focus:outline-none sm:px-4 sm:py-3 sm:text-sm"
                  placeholder="Enter category name"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-500">{errors.name}</p>
                )}
              </div>

              {/* Sort Order */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-terra-700 sm:mb-2 sm:text-sm">
                  Sort Order
                </label>
                <input
                  type="number"
                  min="0"
                  value={data.sort_order}
                  onChange={(e) =>
                    setData(
                      'sort_order',
                      e.target.value === '' ? '' : parseInt(e.target.value, 10),
                    )
                  }
                  className="w-full rounded-xl border border-terra-200 bg-sand-50 px-3.5 py-2.5 text-base text-terra-900 transition-all placeholder:text-sm placeholder:text-terra-400 focus:border-wood focus:ring-2 focus:ring-wood/50 focus:outline-none sm:px-4 sm:py-3 sm:text-sm"
                  placeholder="0"
                />
                <p className="mt-1 text-xs text-terra-500">
                  Lower values (e.g., 1, 2, 3) appear first in the Products
                  navbar dropdown and catalog list.
                </p>
                {errors.sort_order && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.sort_order}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="min-w-0">
                <label className="mb-1.5 block text-xs font-medium text-terra-700 sm:mb-2 sm:text-sm">
                  Description
                </label>
                <div
                  className="max-w-full overflow-x-auto"
                  data-color-mode="light"
                >
                  <MDEditor
                    value={data.description}
                    onChange={(val) => setData('description', val || '')}
                    height={200}
                    preview="edit"
                  />
                </div>
                {errors.description && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Image Upload */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-terra-700 sm:mb-2 sm:text-sm">
                  Category Image
                </label>
                <p className="mb-3 text-xs text-terra-500 sm:text-sm">
                  This image will be displayed in the &quot;Featured Rooms&quot;
                  section on the homepage.
                </p>

                {imagePreview ? (
                  <div className="relative h-48 w-full overflow-hidden rounded-xl border border-terra-200 sm:h-56">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      aria-label="Remove category image"
                      className="absolute top-2 right-2 cursor-pointer rounded-full bg-red-500 p-1.5 text-white transition-colors hover:bg-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : isCompressing ? (
                  <div className="flex min-h-44 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-terra-300 bg-terra-50/50 px-4 py-6 text-center sm:min-h-48">
                    <Loader2 className="mb-3 h-9 w-9 animate-spin text-terra-400 sm:h-10 sm:w-10" />
                    <p className="text-sm font-semibold text-terra-500">
                      Compressing image...
                    </p>
                    <p className="text-xs text-terra-400">
                      Please wait a moment
                    </p>
                  </div>
                ) : (
                  <label className="flex min-h-44 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-terra-300 px-4 py-5 text-center transition-all hover:border-terra-400 hover:bg-terra-50/50 sm:min-h-48 sm:py-6">
                    <div className="flex flex-col items-center justify-center">
                      <ImageIcon className="mb-3 h-9 w-9 text-terra-400 sm:h-10 sm:w-10" />
                      <p className="mb-1.5 text-xs text-terra-500 sm:mb-2 sm:text-sm">
                        <span className="font-semibold">Click to upload</span>{' '}
                        or drag and drop
                      </p>
                      <p className="text-[11px] text-terra-400 sm:text-xs">
                        PNG, JPG, or WEBP (auto-compressed to 2MB)
                      </p>
                      <div className="mt-2.5 inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl border border-wood/20 bg-wood/5 px-3 py-1 text-[11px] text-wood sm:rounded-full sm:py-0.5 sm:text-xs">
                        <span className="font-semibold">Recommended size:</span>
                        <span>800 × 600 px (4:3) or 800 × 800 px (1:1)</span>
                      </div>
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageChange}
                      disabled={isCompressing}
                    />
                  </label>
                )}
                {errors.image && (
                  <p className="mt-1 text-sm text-red-500">{errors.image}</p>
                )}
              </div>
            </div>
          </div>

          {/* Sticky Submit Bar */}
          <div className="sticky bottom-3 z-30 flex flex-col gap-3 rounded-2xl border border-neutral-200/80 bg-white/95 p-3.5 shadow-xl backdrop-blur-md sm:bottom-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
            <span className="hidden text-xs font-medium text-neutral-500 md:inline">
              Please ensure category details are accurate before saving
            </span>
            <div className="flex w-full items-center gap-2.5 sm:ml-auto sm:w-auto sm:gap-3">
              <Link
                href="/admin/categories"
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
                <span>{processing ? 'Saving...' : 'Save Category'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Confirm Save Category Dialog */}
      <ConfirmDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        title={t('admin.categories.confirm_save_title')}
        description={t('admin.categories.confirm_save_desc')}
        confirmText={t('admin.categories.confirm_save_button')}
        cancelText={t('common.cancel')}
        variant="default"
        isLoading={isSubmitting}
        onConfirm={confirmSave}
      />
    </AdminLayout>
  );
}
