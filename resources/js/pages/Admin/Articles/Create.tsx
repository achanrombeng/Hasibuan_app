import { TagInput } from '@/components/TagInput';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import AdminLayout from '@/layouts/admin/admin-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MDEditor from '@uiw/react-md-editor';
import { ArrowLeft, Image as ImageIcon, Save, X } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface CreateArticleProps {
  statuses: Array<{ value: string; label: string }>;
}

export default function CreateArticle({ statuses }: CreateArticleProps) {
  const { auth } = usePage<{
    auth?: { user?: { name?: string; id?: number } };
  }>().props;
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    author: auth?.user?.name || '',
    author_id: auth?.user?.id || null,
    status: 'draft',
    tags: [] as string[],
    published_at: '',
    meta_title: '',
    meta_description: '',
    meta_keywords: '',
  });
  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSeo, setShowSeo] = useState(false);
  const { t } = useTranslation();

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    const autoSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    setFormData((prev) => ({
      ...prev,
      title,
      slug:
        prev.slug === '' ||
        prev.slug ===
          prev.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
          ? autoSlug
          : prev.slug,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFeaturedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setShowConfirmDialog(true);
  };

  const confirmSaveArticle = () => {
    setIsSubmitting(true);
    setErrors({});

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'tags') {
        if (Array.isArray(value)) {
          value.forEach((tag) => data.append('tags[]', tag));
        }
      } else if (value !== null && value !== '') {
        data.append(key, String(value));
      }
    });

    if (featuredImage) {
      data.append('featured_image', featuredImage);
    }

    router.post('/admin/articles', data, {
      forceFormData: true,
      onSuccess: () => {
        setIsSubmitting(false);
      },
      onError: (errors) => {
        setErrors(errors);
        setIsSubmitting(false);
        setShowConfirmDialog(false);
      },
    });
  };

  const labelClass = 'mb-1.5 block text-xs sm:text-sm';
  const cardClass = 'gap-4 py-4 sm:gap-6 sm:py-6';
  const cardSectionClass = 'px-4 sm:px-6';

  return (
    <AdminLayout
      breadcrumbs={[
        { title: 'Dashboard', href: '/admin' },
        { title: 'Articles', href: '/admin/articles' },
        { title: 'Add Article', href: '/admin/articles/create' },
      ]}
    >
      <Head title="Add Article" />

      <form onSubmit={handleSubmit} className="w-full space-y-5 sm:space-y-6">
        {/* Header */}
        <div className="flex items-start gap-3 sm:items-center sm:gap-4">
          <Link
            href="/admin/articles"
            aria-label="Back to articles"
            className="shrink-0 rounded-lg p-2 text-neutral-600 transition-colors hover:bg-neutral-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-neutral-900 sm:text-2xl">
              Add New Article
            </h1>
            <p className="mt-0.5 text-xs text-neutral-500 sm:mt-1 sm:text-sm">
              Write and publish a new article for your blog
            </p>
          </div>
        </div>

        {/* Basic Information */}
        <Card className={cardClass}>
          <CardHeader className={cardSectionClass}>
            <CardTitle className="text-base sm:text-lg">
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className={`${cardSectionClass} space-y-4`}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="title" className={labelClass}>
                  Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={handleTitleChange}
                  placeholder="Article title"
                  className="placeholder:text-sm"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                )}
              </div>

              <div>
                <Label htmlFor="slug" className={labelClass}>
                  Slug
                </Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      slug: e.target.value,
                    })
                  }
                  placeholder="article-slug"
                  className="placeholder:text-sm"
                />
                {errors.slug && (
                  <p className="mt-1 text-sm text-red-600">{errors.slug}</p>
                )}
              </div>

              <div>
                <Label htmlFor="author" className={labelClass}>
                  Author <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="author"
                  value={formData.author}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      author: e.target.value,
                    })
                  }
                  placeholder="Author name"
                  className="placeholder:text-sm"
                />
                {errors.author && (
                  <p className="mt-1 text-sm text-red-600">{errors.author}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="excerpt" className={labelClass}>
                Excerpt <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="excerpt"
                value={formData.excerpt}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    excerpt: e.target.value,
                  })
                }
                placeholder="Short article summary (max 500 characters)"
                rows={3}
                maxLength={500}
                className="text-base placeholder:text-sm sm:text-sm"
              />
              <p className="mt-1 text-xs text-gray-500">
                {formData.excerpt.length}/500 characters
              </p>
              {errors.excerpt && (
                <p className="mt-1 text-sm text-red-600">{errors.excerpt}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Content */}
        <Card className={cardClass}>
          <CardHeader className={cardSectionClass}>
            <CardTitle className="text-base sm:text-lg">Content</CardTitle>
          </CardHeader>
          <CardContent className={`${cardSectionClass} min-w-0`}>
            <div className="max-w-full overflow-x-auto" data-color-mode="light">
              <MDEditor
                value={formData.content}
                onChange={(val) =>
                  setFormData({
                    ...formData,
                    content: val || '',
                  })
                }
                height={360}
                preview="edit"
              />
            </div>
            {errors.content && (
              <p className="mt-1 text-sm text-red-600">{errors.content}</p>
            )}
          </CardContent>
        </Card>

        {/* Featured Image */}
        <Card className={cardClass}>
          <CardHeader className={cardSectionClass}>
            <CardTitle className="text-base sm:text-lg">
              Featured Image
            </CardTitle>
          </CardHeader>
          <CardContent className={`${cardSectionClass} space-y-4`}>
            {imagePreview ? (
              <div className="relative h-48 w-full overflow-hidden rounded-xl border border-neutral-200 sm:h-56">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setFeaturedImage(null);
                    setImagePreview(null);
                  }}
                  aria-label="Remove featured image"
                  className="absolute top-2 right-2 cursor-pointer rounded-full bg-red-500 p-1.5 text-white transition-colors hover:bg-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex min-h-44 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-300 px-4 py-5 text-center transition-all hover:border-wood hover:bg-wood/5 sm:min-h-48 sm:py-6">
                <div className="flex flex-col items-center justify-center">
                  <ImageIcon className="mb-2 h-8 w-8 text-neutral-400 sm:h-9 sm:w-9" />
                  <p className="mb-1 text-xs text-neutral-600 sm:text-sm">
                    <span className="font-semibold text-wood">
                      Click to upload
                    </span>{' '}
                    or drag and drop
                  </p>
                  <p className="text-[11px] text-neutral-400 sm:text-xs">
                    PNG, JPG, or WEBP
                  </p>
                  <div className="mt-2.5 inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl border border-wood/20 bg-wood/10 px-3 py-1 text-[11px] text-wood sm:rounded-full sm:text-xs">
                    <span className="font-semibold">Recommended size:</span>
                    <span>1200 × 675 px (16:9 ratio)</span>
                  </div>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </label>
            )}
            {errors.featured_image && (
              <p className="mt-1 text-sm text-red-600">
                {errors.featured_image}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Publication Settings */}
        <Card className={cardClass}>
          <CardHeader className={cardSectionClass}>
            <CardTitle className="text-base sm:text-lg">
              Publication Settings
            </CardTitle>
          </CardHeader>
          <CardContent className={`${cardSectionClass} space-y-4`}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="status" className={labelClass}>
                  Status <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status: value })
                  }
                >
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((status) => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="published_at" className={labelClass}>
                  Publish Date
                </Label>
                <Input
                  id="published_at"
                  type="datetime-local"
                  value={formData.published_at}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      published_at: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div>
              <Label htmlFor="tags" className={labelClass}>
                Tags
              </Label>
              <TagInput
                value={formData.tags}
                onChange={(tags) => setFormData({ ...formData, tags })}
                placeholder="Add tag (press Enter or comma)"
              />
            </div>
          </CardContent>
        </Card>

        {/* SEO */}
        <Card className={cardClass}>
          <CardHeader className={cardSectionClass}>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base sm:text-lg">
                SEO (Optional)
              </CardTitle>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowSeo(!showSeo)}
                className="shrink-0 cursor-pointer"
              >
                {showSeo ? 'Hide' : 'Show'}
              </Button>
            </div>
          </CardHeader>
          {showSeo && (
            <CardContent className={`${cardSectionClass} space-y-4`}>
              <div>
                <Label htmlFor="meta_title" className={labelClass}>
                  Meta Title
                </Label>
                <Input
                  id="meta_title"
                  value={formData.meta_title}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      meta_title: e.target.value,
                    })
                  }
                  placeholder="Title for SEO"
                  className="placeholder:text-sm"
                />
              </div>

              <div>
                <Label htmlFor="meta_description" className={labelClass}>
                  Meta Description
                </Label>
                <Textarea
                  id="meta_description"
                  value={formData.meta_description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      meta_description: e.target.value,
                    })
                  }
                  placeholder="Description for SEO (max 500 characters)"
                  rows={3}
                  maxLength={500}
                  className="text-base placeholder:text-sm sm:text-sm"
                />
              </div>

              <div>
                <Label htmlFor="meta_keywords" className={labelClass}>
                  Meta Keywords
                </Label>
                <Input
                  id="meta_keywords"
                  value={formData.meta_keywords}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      meta_keywords: e.target.value,
                    })
                  }
                  placeholder="keyword1, keyword2, keyword3"
                  className="placeholder:text-sm"
                />
              </div>
            </CardContent>
          )}
        </Card>

        {/* Sticky Submit Bar */}
        <div className="sticky bottom-3 z-30 flex flex-col gap-3 rounded-2xl border border-neutral-200/80 bg-white/95 p-3.5 shadow-xl backdrop-blur-md sm:bottom-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <span className="hidden text-xs font-medium text-neutral-500 md:inline">
            Please ensure article details are accurate before saving
          </span>
          <div className="flex w-full items-center gap-2.5 sm:ml-auto sm:w-auto sm:gap-3">
            <Link
              href="/admin/articles"
              className="flex-1 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-center text-sm font-medium text-neutral-700 transition-all hover:bg-neutral-50 active:scale-[0.98] sm:flex-none sm:px-6 sm:py-3"
            >
              Back
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-md transition-all hover:bg-black active:scale-[0.98] disabled:opacity-50 sm:flex-none sm:px-6 sm:py-3"
            >
              <Save className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
              <span>{isSubmitting ? 'Saving...' : 'Save Article'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Confirm Save Article Dialog */}
      <ConfirmDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        title={t('admin.articles.confirm_save_title')}
        description={t('admin.articles.confirm_save_desc')}
        confirmText={t('admin.articles.confirm_save_button')}
        cancelText={t('common.cancel')}
        variant="default"
        isLoading={isSubmitting}
        onConfirm={confirmSaveArticle}
      />
    </AdminLayout>
  );
}
