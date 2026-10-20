import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { useTranslation } from '@/hooks/use-translation';
import AdminLayout from '@/layouts/admin/admin-layout';
import { compressImage } from '@/utils/image-compress';
import { Head, router, useForm } from '@inertiajs/react';
import { toast } from 'sonner';
import MDEditor from '@uiw/react-md-editor';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Home,
  Image,
  LayoutGrid,
  Loader2,
  Mail,
  MessageSquare,
  Plus,
  Quote,
  Save,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { SingleSectionBackgroundControl } from './SectionBackgroundsManager';
import { SectionBgConfig } from '@/types/shop';

interface CarouselBanner {
  id: string;
  image_url: string;
  media_type?: 'image' | 'video';
  link?: string;
  sort_order: number;
}

export interface AdminCategoryOption {
  id: number;
  name: string;
  slug: string;
  image_url?: string | null;
  is_active: boolean;
  is_featured: boolean;
}

interface HomepageSettingsProps {
  locale: string;
  availableCategories?: AdminCategoryOption[];
  settings: {
    site_logo?: string;
    hero_badge: string;
    hero_title: string;
    hero_title_highlight: string;
    hero_description: string;
    hero_image_main: string;
    hero_media_type: 'image' | 'video';
    hero_product_name: string;
    trust_logos: string;
    values_badge?: string;
    values_title?: string;
    home_values: string;
    carousel_banners: string;
    // Craftsmanship Section
    craftsmanship_title_1?: string;
    craftsmanship_desc_1?: string;
    craftsmanship_images_1?: string;
    craftsmanship_title_2?: string;
    craftsmanship_desc_2?: string;
    craftsmanship_images_2?: string;
    craftsmanship_row_1_visible?: boolean;
    craftsmanship_row_2_visible?: boolean;
    // Section visibility
    section_carousel_banners_visible: boolean;
    section_hero_visible: boolean;
    section_trust_visible: boolean;
    section_categories_visible: boolean;
    section_craftsmanship_visible?: boolean;
    section_catalog_visible: boolean;
    section_values_visible: boolean;
    section_products_visible: boolean;
    section_testimonials_visible: boolean;
    section_articles_visible?: boolean;
    section_manifesto_visible?: boolean;
    section_interior_design_visible?: boolean;
    section_newsletter_visible: boolean;
    section_backgrounds?: string;
    // Architectural Manifesto
    manifesto_badge?: string;
    manifesto_title?: string;
    manifesto_description?: string;
    // Categories Gallery (Architectural Proportion & Living)
    categories_badge?: string;
    categories_title?: string;
    gallery_featured_badge?: string;
    gallery_featured_title?: string;
    gallery_featured_desc?: string;
    gallery_featured_cta_text?: string;
    gallery_featured_cta_link?: string;
    gallery_featured_image?: string;
    home_gallery_category_ids?: string;
  };
}

interface ValueItem {
  icon: string;
  title: string;
  desc: string;
}

interface TrustLogo {
  name: string;
  logo_url?: string;
}

export type HomepageVisibilityField =
  | 'section_hero_visible'
  | 'section_carousel_banners_visible'
  | 'section_trust_visible'
  | 'section_categories_visible'
  | 'section_products_visible'
  | 'section_manifesto_visible'
  | 'section_values_visible'
  | 'section_interior_design_visible'
  | 'section_craftsmanship_visible'
  | 'section_testimonials_visible'
  | 'section_articles_visible'
  | 'section_newsletter_visible'
  | 'section_catalog_visible';

export default function HomepageSettings({
  settings,
  locale,
  availableCategories = [],
}: HomepageSettingsProps) {
  // Parse JSON strings
  const initialTrustLogos: TrustLogo[] = (() => {
    try {
      const parsed = JSON.parse(settings.trust_logos || '[]');
      // Handle old format (array of strings)
      if (Array.isArray(parsed) && typeof parsed[0] === 'string') {
        return parsed.map((name: string) => ({ name, logo_url: '' }));
      }
      return parsed;
    } catch {
      return [];
    }
  })();
  const initialValues = JSON.parse(settings.home_values || '[]');

  // Selected Homepage Gallery Categories state
  const initialCategoryIds: number[] = (() => {
    try {
      const parsed = JSON.parse(
        settings.home_gallery_category_ids || '[7,6,10,9,2]',
      );
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((id) => Number(id));
      }
      return [7, 6, 10, 9, 2];
    } catch {
      return [7, 6, 10, 9, 2];
    }
  })();
  const [selectedCategoryIds, setSelectedCategoryIds] =
    useState<number[]>(initialCategoryIds);

  const toggleCategory = (id: number) => {
    setSelectedCategoryIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((catId) => catId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const moveCategoryOrder = (index: number, direction: 'up' | 'down') => {
    setSelectedCategoryIds((prev) => {
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  const selectAllCategories = () => {
    setSelectedCategoryIds(availableCategories.map((c) => c.id));
  };

  const resetToDefaultCategories = () => {
    const defaultIds = [7, 6, 10, 9, 2];
    setSelectedCategoryIds(
      defaultIds.filter((id) => availableCategories.some((c) => c.id === id)),
    );
  };

  const clearAllCategories = () => {
    setSelectedCategoryIds([]);
  };

  const initialCarouselBanners: CarouselBanner[] = (() => {
    try {
      return JSON.parse(settings.carousel_banners || '[]');
    } catch {
      return [];
    }
  })();

  const initialCraftsmanshipImages1: string[] = (() => {
    try {
      return JSON.parse(settings.craftsmanship_images_1 || '[]');
    } catch {
      return [];
    }
  })();

  const initialCraftsmanshipImages2: string[] = (() => {
    try {
      return JSON.parse(settings.craftsmanship_images_2 || '[]');
    } catch {
      return [];
    }
  })();

  const [trustLogos, setTrustLogos] = useState<TrustLogo[]>(initialTrustLogos);
  const [values, setValues] = useState<ValueItem[]>(initialValues);
  const [carouselBanners, setCarouselBanners] = useState<CarouselBanner[]>(
    initialCarouselBanners,
  );
  const [bannerFiles, setBannerFiles] = useState<Map<number, File>>(new Map());
  const [bannerPreviews, setBannerPreviews] = useState<Map<number, string>>(
    new Map(),
  );
  const [craftsmanshipImages1, setCraftsmanshipImages1] = useState<string[]>(
    initialCraftsmanshipImages1,
  );
  const [craftsmanshipImages2, setCraftsmanshipImages2] = useState<string[]>(
    initialCraftsmanshipImages2,
  );
  const [craftsmanshipFiles1, setCraftsmanshipFiles1] = useState<
    Map<number, File>
  >(new Map());
  const [craftsmanshipFiles2, setCraftsmanshipFiles2] = useState<
    Map<number, File>
  >(new Map());
  const [craftsmanshipPreviews1, setCraftsmanshipPreviews1] = useState<
    Map<number, string>
  >(new Map());
  const [craftsmanshipPreviews2, setCraftsmanshipPreviews2] = useState<
    Map<number, string>
  >(new Map());
  const [newCraft1Url, setNewCraft1Url] = useState('');
  const [newCraft2Url, setNewCraft2Url] = useState('');
  const [newLogoName, setNewLogoName] = useState('');
  const [newLogoUrl, setNewLogoUrl] = useState('');

  // Site logo state
  const initialSiteLogo = settings.site_logo || '/images/hasibuan-logo.png';
  const [siteLogoPreview, setSiteLogoPreview] =
    useState<string>(initialSiteLogo);
  const [siteLogoFile, setSiteLogoFile] = useState<File | null>(null);
  const [logoCompressing, setLogoCompressing] = useState(false);
  const [logoDragging, setLogoDragging] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const { t } = useTranslation();
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleLogoFileSelect = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, WEBP, SVG)');
      return;
    }
    setLogoCompressing(true);
    try {
      const compressed = await compressImage(file, {
        maxSizeMB: 1.5,
        maxWidthOrHeight: 1024,
      });
      setSiteLogoFile(compressed);
      setSiteLogoPreview(URL.createObjectURL(compressed));
    } catch {
      setSiteLogoFile(file);
      setSiteLogoPreview(URL.createObjectURL(file));
    } finally {
      setLogoCompressing(false);
    }
  }, []);

  const resetLogoToDefault = () => {
    setSiteLogoFile(null);
    setSiteLogoPreview('/images/hasibuan-logo.png');
    if (logoInputRef.current) logoInputRef.current.value = '';
  };

  // Section Backgrounds state
  const initialSectionBackgrounds: Record<string, SectionBgConfig> = (() => {
    try {
      return JSON.parse(settings.section_backgrounds || '{}');
    } catch {
      return {};
    }
  })();
  const [sectionBackgrounds, setSectionBackgrounds] = useState<
    Record<string, SectionBgConfig>
  >(initialSectionBackgrounds);
  const [sectionBgFiles, setSectionBgFiles] = useState<Map<string, File>>(
    new Map(),
  );
  const [sectionBgPreviews, setSectionBgPreviews] = useState<
    Map<string, string>
  >(new Map());

  const handleSectionBgFileSelect = useCallback(
    async (sectionKey: string, file: File) => {
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file (PNG, JPG, WEBP, SVG)');
        return;
      }
      let processedFile = file;
      try {
        processedFile = await compressImage(file, {
          maxSizeMB: 2,
          maxWidthOrHeight: 1920,
        });
      } catch {
        // use original
      }
      const preview = URL.createObjectURL(processedFile);
      setSectionBgFiles((prev) => new Map(prev).set(sectionKey, processedFile));
      setSectionBgPreviews((prev) => new Map(prev).set(sectionKey, preview));
      setSectionBackgrounds((prev) => ({
        ...prev,
        [sectionKey]: {
          ...(prev[sectionKey] || {
            type: 'image',
            color: '#ffffff',
            overlay: 40,
            text_theme: 'light',
          }),
          type: 'image',
          image: preview,
        },
      }));
    },
    [],
  );

  const handleSectionBgFileRemove = useCallback((sectionKey: string) => {
    setSectionBgFiles((prev) => {
      const next = new Map(prev);
      next.delete(sectionKey);
      return next;
    });
    setSectionBgPreviews((prev) => {
      const next = new Map(prev);
      next.delete(sectionKey);
      return next;
    });
  }, []);

  // Hero media state
  const isUploadedFile = settings.hero_image_main.startsWith(
    '/storage/settings/hero/',
  );
  const [heroMediaMode, setHeroMediaMode] = useState<'upload' | 'url'>(
    isUploadedFile ? 'upload' : 'url',
  );
  const [heroMediaFile, setHeroMediaFile] = useState<File | null>(null);
  const [heroMediaPreview, setHeroMediaPreview] = useState<string>(
    isUploadedFile ? settings.hero_image_main : '',
  );
  const [heroMediaType, setHeroMediaType] = useState<'image' | 'video'>(
    settings.hero_media_type ?? 'image',
  );
  const [compressing, setCompressing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Gallery Featured Image state
  const isGalleryUploaded = (settings.gallery_featured_image || '').startsWith(
    '/storage/settings/gallery/',
  );
  const [galleryImageMode, setGalleryImageMode] = useState<'upload' | 'url'>(
    isGalleryUploaded ? 'upload' : 'url',
  );
  const [galleryFeaturedImageFile, setGalleryFeaturedImageFile] =
    useState<File | null>(null);
  const [galleryFeaturedPreview, setGalleryFeaturedPreview] = useState<string>(
    settings.gallery_featured_image ||
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=2400&auto=format&fit=crop',
  );
  const [galleryCompressing, setGalleryCompressing] = useState(false);
  const [galleryDragging, setGalleryDragging] = useState(false);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);

  const handleGalleryImageSelect = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Pilih file gambar yang valid (JPG, PNG, WEBP, GIF)');
      return;
    }
    setGalleryCompressing(true);
    try {
      const compressed = await compressImage(file, {
        maxSizeMB: 2,
        maxWidthOrHeight: 2400,
      });
      setGalleryFeaturedImageFile(compressed);
      setGalleryFeaturedPreview(URL.createObjectURL(compressed));
    } catch {
      setGalleryFeaturedImageFile(file);
      setGalleryFeaturedPreview(URL.createObjectURL(file));
    } finally {
      setGalleryCompressing(false);
    }
  }, []);

  const {
    data,
    setData,
    processing: _formProcessing,
  } = useForm({
    hero_badge: settings.hero_badge,
    hero_title: settings.hero_title,
    hero_title_highlight: settings.hero_title_highlight,
    hero_description: settings.hero_description,
    hero_image_main: settings.hero_image_main,
    hero_product_name: settings.hero_product_name,
    trust_logos: settings.trust_logos,
    values_badge: settings.values_badge || 'OUR PHILOSOPHY',
    values_title: settings.values_title || 'VITRUVIAN VALUES & COMMITMENTS',
    home_values: settings.home_values,
    carousel_banners: settings.carousel_banners,
    // Craftsmanship Section
    craftsmanship_title_1:
      settings.craftsmanship_title_1 || 'HANDCRAFTED ALL-WEATHER WEAVING',
    craftsmanship_desc_1:
      settings.craftsmanship_desc_1 ||
      'Traditional hand-weaving techniques passed through generations of master artisans form the soul of our furniture. Woven over rust-proof aluminum frameworks, each strand is engineered to withstand tropical rain, UV exposure, and coastal breezes while offering enduring tactile warmth.',
    craftsmanship_title_2:
      settings.craftsmanship_title_2 || 'GRADE-A CERTIFIED SUSTAINABLE TEAK',
    craftsmanship_desc_2:
      settings.craftsmanship_desc_2 ||
      'Sourced exclusively from responsibly managed Indonesian plantations, our premium teak wood is rich in natural protective oils. It offers supreme structural density and resilience against weather elements, gracefully aging into an iconic silvery-grey patina over decades.',
    craftsmanship_row_1_visible:
      settings.craftsmanship_row_1_visible ?? true,
    craftsmanship_row_2_visible:
      settings.craftsmanship_row_2_visible ?? true,
    // Section visibility
    section_carousel_banners_visible:
      settings.section_carousel_banners_visible ?? true,
    section_hero_visible: settings.section_hero_visible ?? true,
    section_trust_visible: settings.section_trust_visible ?? true,
    section_categories_visible: settings.section_categories_visible ?? true,
    section_craftsmanship_visible:
      settings.section_craftsmanship_visible ?? true,
    section_catalog_visible: settings.section_catalog_visible ?? true,
    section_values_visible: settings.section_values_visible ?? true,
    section_products_visible: settings.section_products_visible ?? true,
    section_testimonials_visible: settings.section_testimonials_visible ?? true,
    section_articles_visible: settings.section_articles_visible ?? true,
    section_manifesto_visible: settings.section_manifesto_visible ?? true,
    section_interior_design_visible:
      settings.section_interior_design_visible ?? true,
    section_newsletter_visible: settings.section_newsletter_visible ?? true,
    // Architectural Manifesto
    manifesto_badge: settings.manifesto_badge || 'THE VITRUVIAN PRINCIPLES',
    manifesto_title:
      settings.manifesto_title ||
      '“There are pieces that furnish a space, and pieces that define it.”',
    manifesto_description:
      settings.manifesto_description ||
      'Balance, Symmetry and Perfect Proportion. We curate collections conceived by master designers and brought to life by generational artisans in central Java.',
    // Categories Gallery (Architectural Proportion & Living)
    categories_badge: settings.categories_badge || 'HASIBUAN DESIGN',
    categories_title:
      settings.categories_title || 'ARCHITECTURAL PROPORTION & LIVING',
    gallery_featured_badge:
      settings.gallery_featured_badge || 'SIGNATURE COLLECTION',
    gallery_featured_title:
      settings.gallery_featured_title || 'THE MONACO OUTDOOR SUITE',
    gallery_featured_desc:
      settings.gallery_featured_desc ||
      'Sculptural teak framework paired with weather-resistant quick-dry foam and Italian all-weather textiles.',
    gallery_featured_cta_text:
      settings.gallery_featured_cta_text || 'EXPLORE COLLECTION',
    gallery_featured_cta_link:
      settings.gallery_featured_cta_link ||
      '/shop/products?filter[category]=collections',
    gallery_featured_image:
      settings.gallery_featured_image ||
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=2400&auto=format&fit=crop',
  });

  const [processing, setProcessing] = useState(false);

  const detectMediaType = (file: File): 'image' | 'video' => {
    return file.type.startsWith('video/') ? 'video' : 'image';
  };

  const detectMediaTypeFromUrl = (url: string): 'image' | 'video' => {
    const ext = url.split('?')[0].split('.').pop()?.toLowerCase() ?? '';
    return ['mp4', 'webm'].includes(ext) ? 'video' : 'image';
  };

  const handleFileSelect = useCallback(async (file: File) => {
    const type = detectMediaType(file);
    setHeroMediaType(type);

    if (type === 'image') {
      setCompressing(true);
      try {
        const compressed = await compressImage(file, {
          maxSizeMB: 2,
          maxWidthOrHeight: 1920,
        });
        setHeroMediaFile(compressed);
        setHeroMediaPreview(URL.createObjectURL(compressed));
      } finally {
        setCompressing(false);
      }
    } else {
      if (file.size > 50 * 1024 * 1024) {
        alert('Video file must be under 50MB');
        return;
      }
      setHeroMediaFile(file);
      setHeroMediaPreview(URL.createObjectURL(file));
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect],
  );

  const removeMedia = () => {
    setHeroMediaFile(null);
    setHeroMediaPreview('');
    setHeroMediaType('image');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowConfirmDialog(true);
  };

  const confirmSaveHomepage = () => {
    const formData = new FormData();
    formData.append('hero_badge', data.hero_badge || '');
    formData.append('hero_title', data.hero_title || '');
    formData.append('hero_title_highlight', data.hero_title_highlight || '');
    formData.append('hero_description', data.hero_description || '');
    formData.append('hero_product_name', data.hero_product_name || '');
    formData.append('values_badge', data.values_badge || '');
    formData.append('values_title', data.values_title || '');
    formData.append('trust_logos', JSON.stringify(trustLogos));
    formData.append('home_values', JSON.stringify(values));
    formData.append('carousel_banners', JSON.stringify(carouselBanners));

    // Carousel banner files
    bannerFiles.forEach((file, index) => {
      formData.append(`carousel_banner_files[${index}]`, file);
    });

    // Craftsmanship Section
    formData.append('craftsmanship_title_1', data.craftsmanship_title_1 || '');
    formData.append('craftsmanship_desc_1', data.craftsmanship_desc_1 || '');
    formData.append(
      'craftsmanship_images_1',
      JSON.stringify(craftsmanshipImages1),
    );
    formData.append('craftsmanship_title_2', data.craftsmanship_title_2 || '');
    formData.append('craftsmanship_desc_2', data.craftsmanship_desc_2 || '');
    formData.append(
      'craftsmanship_images_2',
      JSON.stringify(craftsmanshipImages2),
    );
    craftsmanshipFiles1.forEach((file, index) => {
      formData.append(`craftsmanship_images_1_files[${index}]`, file);
    });
    craftsmanshipFiles2.forEach((file, index) => {
      formData.append(`craftsmanship_images_2_files[${index}]`, file);
    });
    formData.append(
      'craftsmanship_row_1_visible',
      data.craftsmanship_row_1_visible ? '1' : '0',
    );
    formData.append(
      'craftsmanship_row_2_visible',
      data.craftsmanship_row_2_visible ? '1' : '0',
    );

    // Section visibility
    formData.append(
      'section_carousel_banners_visible',
      data.section_carousel_banners_visible ? '1' : '0',
    );
    formData.append(
      'section_hero_visible',
      data.section_hero_visible ? '1' : '0',
    );
    formData.append(
      'section_trust_visible',
      data.section_trust_visible ? '1' : '0',
    );
    formData.append(
      'section_categories_visible',
      data.section_categories_visible ? '1' : '0',
    );
    formData.append(
      'section_craftsmanship_visible',
      data.section_craftsmanship_visible ? '1' : '0',
    );
    formData.append(
      'section_catalog_visible',
      data.section_catalog_visible ? '1' : '0',
    );
    formData.append(
      'section_values_visible',
      data.section_values_visible ? '1' : '0',
    );
    formData.append(
      'section_products_visible',
      data.section_products_visible ? '1' : '0',
    );
    formData.append(
      'section_testimonials_visible',
      data.section_testimonials_visible ? '1' : '0',
    );
    formData.append(
      'section_articles_visible',
      data.section_articles_visible ? '1' : '0',
    );
    formData.append(
      'section_manifesto_visible',
      data.section_manifesto_visible ? '1' : '0',
    );
    formData.append(
      'section_interior_design_visible',
      data.section_interior_design_visible ? '1' : '0',
    );
    formData.append(
      'section_newsletter_visible',
      data.section_newsletter_visible ? '1' : '0',
    );

    // Site logo
    formData.append('site_logo', siteLogoPreview || '');
    if (siteLogoFile) {
      formData.append('site_logo_file', siteLogoFile);
    }

    // Hero media
    if (heroMediaMode === 'upload' && heroMediaFile) {
      formData.append('hero_media_file', heroMediaFile);
      formData.append('hero_media_type', heroMediaType);
    } else {
      formData.append('hero_image_main', data.hero_image_main || '');
      formData.append(
        'hero_media_type',
        detectMediaTypeFromUrl(data.hero_image_main || ''),
      );
    }

    // Architectural Manifesto
    formData.append('manifesto_badge', data.manifesto_badge || '');
    formData.append('manifesto_title', data.manifesto_title || '');
    formData.append('manifesto_description', data.manifesto_description || '');

    // Categories Gallery (Architectural Proportion & Living)
    formData.append('categories_badge', data.categories_badge || '');
    formData.append('categories_title', data.categories_title || '');
    formData.append('gallery_featured_badge', data.gallery_featured_badge || '');
    formData.append('gallery_featured_title', data.gallery_featured_title || '');
    formData.append('gallery_featured_desc', data.gallery_featured_desc || '');
    formData.append('gallery_featured_cta_text', data.gallery_featured_cta_text || '');
    formData.append('gallery_featured_cta_link', data.gallery_featured_cta_link || '');
    if (galleryImageMode === 'upload' && galleryFeaturedImageFile) {
      formData.append('gallery_featured_image_file', galleryFeaturedImageFile);
    } else {
      formData.append('gallery_featured_image', data.gallery_featured_image || '');
    }
    formData.append(
      'home_gallery_category_ids',
      JSON.stringify(selectedCategoryIds),
    );

    // Section Backgrounds
    formData.append('section_backgrounds', JSON.stringify(sectionBackgrounds));
    sectionBgFiles.forEach((file, key) => {
      formData.append(`section_bg_files[${key}]`, file);
    });

    router.post('/admin/settings/homepage', formData, {
      forceFormData: true,
      preserveScroll: true,
      onStart: () => setProcessing(true),
      onSuccess: () => {
        setProcessing(false);
        setShowConfirmDialog(false);
        toast.success(
          t('messages.homepage_settings_saved') ||
            'Homepage settings saved successfully',
        );
      },
      onError: (errors) => {
        setProcessing(false);
        setShowConfirmDialog(false);
        const firstErr = Object.values(errors)[0];
        toast.error(
          typeof firstErr === 'string'
            ? firstErr
            : 'Failed to save settings. Please review form fields.',
        );
        console.error('Validation errors:', errors);
      },
      onFinish: () => setProcessing(false),
    });
  };

  // Carousel banner handlers
  const addBanner = () => {
    if (carouselBanners.length >= 10) return;
    const newBanner: CarouselBanner = {
      id: Date.now().toString(),
      image_url: '',
      link: '',
      sort_order: carouselBanners.length,
    };
    setCarouselBanners([...carouselBanners, newBanner]);
  };

  const removeBanner = (index: number) => {
    const updated = carouselBanners.filter((_, i) => i !== index);
    updated.forEach((b, i) => (b.sort_order = i));
    setCarouselBanners(updated);
    const newFiles = new Map(bannerFiles);
    const newPreviews = new Map(bannerPreviews);
    newFiles.delete(index);
    newPreviews.delete(index);
    // Re-index files/previews after removal
    const reindexedFiles = new Map<number, File>();
    const reindexedPreviews = new Map<number, string>();
    let newIdx = 0;
    for (let i = 0; i < carouselBanners.length; i++) {
      if (i === index) continue;
      if (bannerFiles.has(i)) reindexedFiles.set(newIdx, bannerFiles.get(i)!);
      if (bannerPreviews.has(i))
        reindexedPreviews.set(newIdx, bannerPreviews.get(i)!);
      newIdx++;
    }
    setBannerFiles(reindexedFiles);
    setBannerPreviews(reindexedPreviews);
  };

  const updateBanner = (
    index: number,
    field: keyof CarouselBanner,
    value: string,
  ) => {
    const updated = [...carouselBanners];
    updated[index] = { ...updated[index], [field]: value };
    setCarouselBanners(updated);
  };

  const moveBanner = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= carouselBanners.length) return;
    const updated = [...carouselBanners];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    updated.forEach((b, i) => (b.sort_order = i));
    setCarouselBanners(updated);
    // Swap files/previews too
    const newFiles = new Map(bannerFiles);
    const newPreviews = new Map(bannerPreviews);
    const fileA = newFiles.get(index);
    const fileB = newFiles.get(newIndex);
    const previewA = newPreviews.get(index);
    const previewB = newPreviews.get(newIndex);
    if (fileA) newFiles.set(newIndex, fileA);
    else newFiles.delete(newIndex);
    if (fileB) newFiles.set(index, fileB);
    else newFiles.delete(index);
    if (previewA) newPreviews.set(newIndex, previewA);
    else newPreviews.delete(newIndex);
    if (previewB) newPreviews.set(index, previewB);
    else newPreviews.delete(index);
    setBannerFiles(newFiles);
    setBannerPreviews(newPreviews);
  };

  const handleBannerFileSelect = async (index: number, file: File) => {
    const isVideo = file.type.startsWith('video/');
    let processedFile = file;

    if (!isVideo) {
      processedFile = await compressImage(file, {
        maxSizeMB: 2,
        maxWidthOrHeight: 1920,
      });
    }

    const newFiles = new Map(bannerFiles);
    newFiles.set(index, processedFile);
    setBannerFiles(newFiles);

    const newPreviews = new Map(bannerPreviews);
    newPreviews.set(index, URL.createObjectURL(processedFile));
    setBannerPreviews(newPreviews);

    updateBanner(index, 'media_type', isVideo ? 'video' : 'image');
  };

  // Trust logos handlers
  const addTrustLogo = () => {
    if (newLogoName.trim()) {
      const updated = [
        ...trustLogos,
        { name: newLogoName.trim(), logo_url: newLogoUrl.trim() },
      ];
      setTrustLogos(updated);
      setData('trust_logos', JSON.stringify(updated));
      setNewLogoName('');
      setNewLogoUrl('');
    }
  };

  const removeTrustLogo = (index: number) => {
    const updated = trustLogos.filter((_, i) => i !== index);
    setTrustLogos(updated);
    setData('trust_logos', JSON.stringify(updated));
  };

  // Values handlers
  const updateValue = (
    index: number,
    field: keyof ValueItem,
    value: string,
  ) => {
    const updated = [...values];
    updated[index] = { ...updated[index], [field]: value };
    setValues(updated);
    setData('home_values', JSON.stringify(updated));
  };

  const addValue = () => {
    const updated = [...values, { icon: 'leaf', title: '', desc: '' }];
    setValues(updated);
    setData('home_values', JSON.stringify(updated));
  };

  const removeValue = (index: number) => {
    const updated = values.filter((_, i) => i !== index);
    setValues(updated);
    setData('home_values', JSON.stringify(updated));
  };

  // Craftsmanship image handlers
  const addCraftsmanshipImage1 = () => {
    if (newCraft1Url.trim()) {
      setCraftsmanshipImages1([...craftsmanshipImages1, newCraft1Url.trim()]);
      setNewCraft1Url('');
    }
  };
  const removeCraftsmanshipImage1 = (index: number) => {
    setCraftsmanshipImages1(craftsmanshipImages1.filter((_, i) => i !== index));
    const f = new Map(craftsmanshipFiles1);
    f.delete(index);
    setCraftsmanshipFiles1(f);
    const p = new Map(craftsmanshipPreviews1);
    p.delete(index);
    setCraftsmanshipPreviews1(p);
  };
  const handleCraftsmanshipFileSelect1 = async (index: number, file: File) => {
    const compressed = await compressImage(file, {
      maxSizeMB: 2,
      maxWidthOrHeight: 1920,
    });
    const f = new Map(craftsmanshipFiles1);
    f.set(index, compressed);
    setCraftsmanshipFiles1(f);
    const p = new Map(craftsmanshipPreviews1);
    p.set(index, URL.createObjectURL(compressed));
    setCraftsmanshipPreviews1(p);
    const updated = [...craftsmanshipImages1];
    updated[index] = URL.createObjectURL(compressed);
    setCraftsmanshipImages1(updated);
  };

  const addCraftsmanshipImage2 = () => {
    if (newCraft2Url.trim()) {
      setCraftsmanshipImages2([...craftsmanshipImages2, newCraft2Url.trim()]);
      setNewCraft2Url('');
    }
  };
  const removeCraftsmanshipImage2 = (index: number) => {
    setCraftsmanshipImages2(craftsmanshipImages2.filter((_, i) => i !== index));
    const f = new Map(craftsmanshipFiles2);
    f.delete(index);
    setCraftsmanshipFiles2(f);
    const p = new Map(craftsmanshipPreviews2);
    p.delete(index);
    setCraftsmanshipPreviews2(p);
  };
  const handleCraftsmanshipFileSelect2 = async (index: number, file: File) => {
    const compressed = await compressImage(file, {
      maxSizeMB: 2,
      maxWidthOrHeight: 1920,
    });
    const f = new Map(craftsmanshipFiles2);
    f.set(index, compressed);
    setCraftsmanshipFiles2(f);
    const p = new Map(craftsmanshipPreviews2);
    p.set(index, URL.createObjectURL(compressed));
    setCraftsmanshipPreviews2(p);
    const updated = [...craftsmanshipImages2];
    updated[index] = URL.createObjectURL(compressed);
    setCraftsmanshipImages2(updated);
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { title: 'Settings', href: '/admin/settings' },
        { title: 'Homepage', href: '/admin/settings/homepage' },
      ]}
    >
      <Head title="Homepage Settings" />

      <div className="w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">
              Homepage Settings
            </h1>
            <p className="mt-1 text-neutral-500">
              Manage the look and content of your storefront homepage
            </p>
          </div>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-6">
          {/* Site Logo Section Settings */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50">
                  <Image className="h-5 w-5 text-teal-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Website Logo
                  </h2>
                  <p className="text-sm text-neutral-500">
                    Manage primary logo displayed in Header, Mobile Menu, and
                    Footer
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Logo Preview Cards */}
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">
                  Logo Preview
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col items-center justify-center rounded-lg border border-neutral-200 bg-white p-4 text-center">
                    <span className="mb-2 text-xs font-medium text-neutral-400">
                      Light Background
                    </span>
                    <img
                      src={siteLogoPreview}
                      alt="Logo Preview Light"
                      className="h-10 w-auto max-w-[160px] object-contain"
                    />
                  </div>
                  <div className="flex flex-col items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 p-4 text-center">
                    <span className="mb-2 text-xs font-medium text-neutral-400">
                      Dark Background
                    </span>
                    <img
                      src={siteLogoPreview}
                      alt="Logo Preview Dark"
                      className="h-10 w-auto max-w-[160px] object-contain"
                    />
                  </div>
                </div>
              </div>

              {/* Upload Dropzone */}
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">
                  Upload New Logo
                </label>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleLogoFileSelect(file);
                  }}
                  className="hidden"
                />

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setLogoDragging(true);
                  }}
                  onDragLeave={() => setLogoDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setLogoDragging(false);
                    const file = e.dataTransfer.files[0];
                    if (file) handleLogoFileSelect(file);
                  }}
                  onClick={() => logoInputRef.current?.click()}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-all ${
                    logoDragging
                      ? 'border-teal-500 bg-teal-50/50'
                      : 'border-neutral-200 bg-neutral-50 hover:border-teal-400 hover:bg-neutral-100/50'
                  }`}
                >
                  {logoCompressing ? (
                    <div className="flex items-center gap-2 text-sm text-teal-600">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Processing image...</span>
                    </div>
                  ) : (
                    <>
                      <Upload className="mb-2 h-6 w-6 text-neutral-400" />
                      <p className="text-sm font-medium text-neutral-700">
                        Click or drag new logo here
                      </p>
                      <p className="mt-1 text-xs text-neutral-400">
                        Format: PNG, WEBP, SVG, JPG (Max 10MB)
                      </p>
                      <span className="mt-2 inline-flex items-center rounded-full border border-teal-100 bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-700">
                        Recommended size: 300 × 80 px (transparent background)
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="max-w-[200px] truncate text-xs text-neutral-500">
                    {siteLogoFile
                      ? `New file: ${siteLogoFile.name}`
                      : `Active logo: ${siteLogoPreview}`}
                  </span>
                  <button
                    type="button"
                    onClick={resetLogoToDefault}
                    className="text-xs font-medium text-neutral-500 underline hover:text-teal-600"
                  >
                    Reset to default
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Section Settings */}
          <div
            id="hero-section"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                  <Home className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Hero Section
                  </h2>
                  <p className="text-sm text-neutral-500">
                    Editing:{' '}
                    <span className="font-medium text-teal-600">
                      {locale === 'id' ? 'Indonesian' : 'English'}
                    </span>{' '}
                    — switch language to edit the other version
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                    data.section_hero_visible
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}
                >
                  {data.section_hero_visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Ditampilkan
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Disembunyikan
                    </>
                  )}
                </span>
                <Switch
                  checked={data.section_hero_visible}
                  onCheckedChange={(checked) =>
                    setData('section_hero_visible', checked)
                  }
                  aria-label="Toggle Hero Section visibility"
                />
              </div>
            </div>

            {!data.section_hero_visible && (
              <div className="mb-6 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-800">
                <EyeOff className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Sub-bagian <strong>Hero Section</strong> saat ini sedang disembunyikan dari halaman depan toko.
                </span>
              </div>
            )}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">
                  Badge Text
                </label>
                <input
                  type="text"
                  value={data.hero_badge}
                  onChange={(e) => setData('hero_badge', e.target.value)}
                  placeholder="HASIBUAN OUTDOOR 2026"
                  className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-neutral-900 transition-all focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">
                  Product Name (Hero)
                </label>
                <input
                  type="text"
                  value={data.hero_product_name}
                  onChange={(e) => setData('hero_product_name', e.target.value)}
                  placeholder="Architectural Teak Lounge"
                  className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-neutral-900 transition-all focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">
                  Main Title
                </label>
                <input
                  type="text"
                  value={data.hero_title}
                  onChange={(e) => setData('hero_title', e.target.value)}
                  placeholder="THE ARCHITECTURAL TEAK & ROPE"
                  className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-neutral-900 transition-all focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">
                  Title Highlight
                </label>
                <input
                  type="text"
                  value={data.hero_title_highlight}
                  onChange={(e) =>
                    setData('hero_title_highlight', e.target.value)
                  }
                  placeholder="COLLECTION"
                  className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-neutral-900 transition-all focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-neutral-700">
                  Hero Description
                </label>
                <textarea
                  value={data.hero_description}
                  onChange={(e) => setData('hero_description', e.target.value)}
                  rows={3}
                  placeholder="Vitruvian Balance, Enduring Proportion & Master Craftsmanship from Jepara"
                  className="w-full resize-none rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-neutral-900 transition-all focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                />
              </div>
            </div>

            {/* Background Setting for Hero Section */}
            <div className="mt-6 pt-6 border-t border-neutral-100">
              <SingleSectionBackgroundControl
                sectionKey="hero"
                backgrounds={sectionBackgrounds}
                onChange={setSectionBackgrounds}
                onFileSelect={handleSectionBgFileSelect}
                onFileRemove={handleSectionBgFileRemove}
                filePreviews={sectionBgPreviews}
              />
            </div>
          </div>

          {/* Carousel Banners */}
          <div
            id="carousel-banners"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
                  <SlidersHorizontal className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Carousel Banners
                  </h2>
                  <p className="text-sm text-neutral-500">
                    Carousel banners displayed below hero section (max 10)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                      data.section_carousel_banners_visible
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                    }`}
                  >
                    {data.section_carousel_banners_visible ? (
                      <>
                        <Eye className="h-3 w-3" /> Ditampilkan
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" /> Disembunyikan
                      </>
                    )}
                  </span>
                  <Switch
                    checked={data.section_carousel_banners_visible}
                    onCheckedChange={(checked) =>
                      setData('section_carousel_banners_visible', checked)
                    }
                    aria-label="Toggle Carousel Banners visibility"
                  />
                </div>
                <button
                  type="button"
                  onClick={addBanner}
                  disabled={carouselBanners.length >= 10}
                  className="inline-flex items-center gap-2 rounded-lg bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-200 disabled:opacity-50"
                >
                  <Plus size={16} />
                  Add Banner
                </button>
              </div>
            </div>

            {!data.section_carousel_banners_visible && (
              <div className="mb-6 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-800">
                <EyeOff className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Sub-bagian <strong>Carousel Banners</strong> saat ini sedang disembunyikan dari halaman depan toko.
                </span>
              </div>
            )}

            {carouselBanners.length === 0 ? (
              <div className="rounded-lg border-2 border-dashed border-neutral-200 py-12 text-center">
                <Image className="mx-auto mb-3 h-10 w-10 text-neutral-300" />
                <p className="text-sm text-neutral-400">
                  No banners yet. Click "Add Banner" to get started.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {carouselBanners.map((banner, index) => {
                  const preview = bannerPreviews.get(index);
                  const displayImage = preview || banner.image_url;
                  return (
                    <div
                      key={banner.id}
                      className="rounded-xl border border-neutral-100 bg-neutral-50 p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm font-medium text-neutral-500">
                          Banner {index + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveBanner(index, 'up')}
                            disabled={index === 0}
                            className="rounded p-1 text-neutral-400 transition-colors hover:bg-neutral-200 hover:text-neutral-600 disabled:opacity-30"
                            title="Move up"
                          >
                            <ArrowUp size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBanner(index, 'down')}
                            disabled={index === carouselBanners.length - 1}
                            className="rounded p-1 text-neutral-400 transition-colors hover:bg-neutral-200 hover:text-neutral-600 disabled:opacity-30"
                            title="Move down"
                          >
                            <ArrowDown size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBanner(index)}
                            className="rounded p-1 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-500"
                            title="Delete banner"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {/* Media upload / preview */}
                        <div>
                          <div className="mb-1 flex items-center justify-between">
                            <label className="block text-xs text-neutral-500">
                              Image / Video
                            </label>
                            <span className="rounded border border-amber-200/60 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                              Recommended size: 1920 × 600 px (16:5 ratio)
                            </span>
                          </div>
                          {displayImage ? (
                            <div className="relative">
                              {banner.media_type === 'video' ||
                              detectMediaTypeFromUrl(displayImage) ===
                                'video' ? (
                                <video
                                  src={displayImage}
                                  controls
                                  className="h-32 w-full rounded-lg bg-neutral-900 object-cover"
                                />
                              ) : (
                                <img
                                  src={displayImage}
                                  alt={`Banner ${index + 1}`}
                                  className="h-32 w-full rounded-lg object-cover"
                                />
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  updateBanner(index, 'image_url', '');
                                  updateBanner(index, 'media_type', 'image');
                                  const newFiles = new Map(bannerFiles);
                                  newFiles.delete(index);
                                  setBannerFiles(newFiles);
                                  const newPreviews = new Map(bannerPreviews);
                                  newPreviews.delete(index);
                                  setBannerPreviews(newPreviews);
                                }}
                                className="absolute top-1 right-1 rounded-full bg-red-500 p-1 text-white shadow-sm hover:bg-red-600"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ) : (
                            <label className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-neutral-300 bg-white transition-colors hover:border-neutral-400 hover:bg-neutral-100">
                              <Upload className="mb-1 h-6 w-6 text-neutral-400" />
                              <span className="text-xs font-medium text-neutral-600">
                                Upload image / video
                              </span>
                              <span className="mt-0.5 text-[10px] text-neutral-400">
                                JPG, PNG, WebP, MP4, WebM (max 50MB)
                              </span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/ogg"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleBannerFileSelect(index, file);
                                }}
                              />
                            </label>
                          )}
                          {/* URL fallback */}
                          {!displayImage && (
                            <input
                              type="text"
                              value={banner.image_url}
                              onChange={(e) => {
                                const url = e.target.value;
                                updateBanner(index, 'image_url', url);
                                updateBanner(
                                  index,
                                  'media_type',
                                  detectMediaTypeFromUrl(url),
                                );
                              }}
                              placeholder="Or enter image / video URL"
                              className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                            />
                          )}
                        </div>

                        {/* Link input */}
                        <div>
                          <label className="mb-1 block text-xs text-neutral-500">
                            Target URL (optional)
                          </label>
                          <input
                            type="text"
                            value={banner.link || ''}
                            onChange={(e) =>
                              updateBanner(index, 'link', e.target.value)
                            }
                            placeholder="https://example.com/promo or /shop/products"
                            className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                          />
                          <p className="mt-1 text-xs text-neutral-400">
                            Clicking banner will open this URL in a new tab
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Trust Logos / Media Coverage Settings */}
          <div
            id="trust-logos"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50">
                  <Users className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Trust Logos & Media Press
                  </h2>
                  <p className="text-sm text-neutral-500">
                    Liputan media pers arsitektural dan publikasi internasional (AD, Elle Decor, Wallpaper*, dll.)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                    data.section_trust_visible
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}
                >
                  {data.section_trust_visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Ditampilkan
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Disembunyikan
                    </>
                  )}
                </span>
                <Switch
                  checked={data.section_trust_visible}
                  onCheckedChange={(checked) =>
                    setData('section_trust_visible', checked)
                  }
                  aria-label="Toggle Trust Logos visibility"
                />
              </div>
            </div>

            {!data.section_trust_visible && (
              <div className="mb-6 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-800">
                <EyeOff className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Sub-bagian <strong>Trust Logos & Media Press</strong> saat ini sedang disembunyikan dari halaman depan toko.
                </span>
              </div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                {trustLogos.map((logo, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3"
                  >
                    <span className="font-mono text-xs font-medium text-neutral-800 truncate">
                      {logo.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeTrustLogo(index)}
                      className="text-neutral-400 hover:text-red-500 p-1 transition-colors"
                      title="Hapus logo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  value={newLogoName}
                  onChange={(e) => setNewLogoName(e.target.value)}
                  placeholder="Nama media baru (contoh: ARCHITECTURAL DIGEST)"
                  className="flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-teal-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addTrustLogo}
                  disabled={!newLogoName.trim()}
                  className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-700 disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" /> Tambah Logo
                </button>
              </div>
            </div>

            {/* Background Setting for Trust Logos Section */}
            <div className="mt-6 pt-6 border-t border-neutral-100">
              <SingleSectionBackgroundControl
                sectionKey="trust"
                backgrounds={sectionBackgrounds}
                onChange={setSectionBackgrounds}
                onFileSelect={handleSectionBgFileSelect}
                onFileRemove={handleSectionBgFileRemove}
                filePreviews={sectionBgPreviews}
              />
            </div>
          </div>

          {/* Categories Gallery Section */}
          <div
            id="categories"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50">
                  <LayoutGrid className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Categories Gallery (Vitruvian Gallery)
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Galeri kurasi kategori arsitektur (Monaco Suite, Dining, Living, Bar Sets, dll.)
                  </p>
                </div>
              </div>

              {/* Section Visibility Switch */}
              <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 shadow-2xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                    data.section_categories_visible
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}
                >
                  {data.section_categories_visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Ditampilkan
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Disembunyikan
                    </>
                  )}
                </span>
                <Switch
                  checked={data.section_categories_visible}
                  onCheckedChange={(checked) =>
                    setData('section_categories_visible', checked)
                  }
                  aria-label="Toggle Categories Gallery visibility"
                />
              </div>
            </div>

            {/* Section 1: Header / Vitruvian Section Title */}
            <div className="rounded-lg border border-neutral-200/90 bg-neutral-50/60 p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-200/80 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" /> Header Bagian Galeri Arsitektur
                </h3>
                <span className="text-[11px] text-neutral-400">
                  Bahasa: {locale === 'id' ? 'Indonesia' : 'English'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Badge / Tag Sub-Judul
                  </label>
                  <input
                    type="text"
                    value={data.categories_badge}
                    onChange={(e) => setData('categories_badge', e.target.value)}
                    placeholder="HASIBUAN DESIGN"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition-all focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-neutral-400">
                    Label kecil di atas judul (misal: HASIBUAN DESIGN).
                  </p>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Judul Utama Galeri
                  </label>
                  <input
                    type="text"
                    value={data.categories_title}
                    onChange={(e) => setData('categories_title', e.target.value)}
                    placeholder="ARCHITECTURAL PROPORTION & LIVING"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm font-serif text-neutral-900 transition-all focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-neutral-400">
                    Judul besar dengan tipografi serif arsitektural.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 2: Grand Featured Showcase Banner (The Monaco Suite Banner) */}
            <div className="rounded-lg border border-neutral-200/90 bg-neutral-50/60 p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-200/80 pb-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                    <Image className="h-3.5 w-3.5 text-amber-600" /> Featured Showcase Banner (Grand Banner)
                  </h3>
                  <p className="text-[11px] text-neutral-500">
                    Banner hero besar yang membentang penuh di atas galeri kategori arsitektur.
                  </p>
                </div>
                <span className="text-[11px] text-neutral-400 shrink-0">
                  Bahasa: {locale === 'id' ? 'Indonesia' : 'English'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Badge Koleksi
                  </label>
                  <input
                    type="text"
                    value={data.gallery_featured_badge}
                    onChange={(e) => setData('gallery_featured_badge', e.target.value)}
                    placeholder="SIGNATURE COLLECTION"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition-all focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Judul Koleksi Unggulan
                  </label>
                  <input
                    type="text"
                    value={data.gallery_featured_title}
                    onChange={(e) => setData('gallery_featured_title', e.target.value)}
                    placeholder="THE MONACO OUTDOOR SUITE"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm font-serif text-neutral-900 transition-all focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Deskripsi Koleksi
                </label>
                <textarea
                  value={data.gallery_featured_desc}
                  onChange={(e) => setData('gallery_featured_desc', e.target.value)}
                  rows={2}
                  placeholder="Sculptural teak framework paired with weather-resistant quick-dry foam and Italian all-weather textiles."
                  className="w-full resize-none rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition-all focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Teks Tombol Aksi (CTA)
                  </label>
                  <input
                    type="text"
                    value={data.gallery_featured_cta_text}
                    onChange={(e) => setData('gallery_featured_cta_text', e.target.value)}
                    placeholder="EXPLORE COLLECTION"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition-all focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Link Tombol Aksi (CTA)
                  </label>
                  <input
                    type="text"
                    value={data.gallery_featured_cta_link}
                    onChange={(e) => setData('gallery_featured_cta_link', e.target.value)}
                    placeholder="/shop/products?filter[category]=collections"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition-all focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                  />
                </div>
              </div>

              {/* Banner Image Upload & Mode */}
              <div className="space-y-3 pt-2 border-t border-neutral-200/80">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                    Foto Background Banner Unggulan
                  </label>
                  <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-0.5 shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setGalleryImageMode('upload')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                        galleryImageMode === 'upload'
                          ? 'bg-neutral-900 text-white shadow-2xs'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Unggah File
                    </button>
                    <button
                      type="button"
                      onClick={() => setGalleryImageMode('url')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                        galleryImageMode === 'url'
                          ? 'bg-neutral-900 text-white shadow-2xs'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Link URL
                    </button>
                  </div>
                </div>

                {galleryImageMode === 'upload' ? (
                  <div>
                    <input
                      ref={galleryFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleGalleryImageSelect(file);
                      }}
                      className="hidden"
                    />
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setGalleryDragging(true);
                      }}
                      onDragLeave={() => setGalleryDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setGalleryDragging(false);
                        const file = e.dataTransfer.files[0];
                        if (file) handleGalleryImageSelect(file);
                      }}
                      onClick={() => galleryFileInputRef.current?.click()}
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-all ${
                        galleryDragging
                          ? 'border-amber-500 bg-amber-50/50'
                          : 'border-neutral-200 bg-white hover:border-amber-400 hover:bg-neutral-50/50'
                      }`}
                    >
                      {galleryCompressing ? (
                        <div className="flex items-center gap-2 text-sm text-amber-600">
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>Mengompres & memproses gambar...</span>
                        </div>
                      ) : (
                        <>
                          <Upload className="mb-2 h-6 w-6 text-neutral-400" />
                          <p className="text-sm font-medium text-neutral-700">
                            Klik atau drag foto banner ke sini
                          </p>
                          <p className="mt-1 text-xs text-neutral-400">
                            Format: PNG, JPG, WEBP (Maksimal 15MB, resolusi lanskap disarankan min. 1920×1080)
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div>
                    <input
                      type="url"
                      value={data.gallery_featured_image}
                      onChange={(e) => {
                        setData('gallery_featured_image', e.target.value);
                        setGalleryFeaturedPreview(e.target.value);
                      }}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition-all focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none font-mono"
                    />
                    <p className="mt-1 text-[11px] text-neutral-400">
                      Masukkan URL langsung ke gambar beresolusi tinggi (Unsplash, CDN, atau cloud storage).
                    </p>
                  </div>
                )}

                {/* Live Card Preview */}
                <div className="space-y-1.5 pt-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    Live Preview Showcase Banner
                  </span>
                  <div className="relative aspect-[16/7] w-full overflow-hidden rounded-lg bg-neutral-950 shadow-md">
                    <img
                      src={galleryFeaturedPreview || data.gallery_featured_image}
                      alt="Banner Preview"
                      className="h-full w-full object-cover object-center filter brightness-[0.88]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 text-white flex items-end justify-between gap-4">
                      <div className="space-y-1 max-w-xl">
                        <span className="text-[10px] tracking-[0.25em] uppercase text-neutral-300 font-light block">
                          {data.gallery_featured_badge || 'SIGNATURE COLLECTION'}
                        </span>
                        <h4 className="font-serif text-lg sm:text-2xl font-light tracking-[0.06em] uppercase text-white leading-tight">
                          {data.gallery_featured_title || 'THE MONACO OUTDOOR SUITE'}
                        </h4>
                        <p className="text-[11px] text-neutral-200/90 font-light line-clamp-2 hidden sm:block">
                          {data.gallery_featured_desc}
                        </p>
                      </div>
                      <span className="shrink-0 px-4 py-1.5 border border-white text-white text-[10px] tracking-[0.2em] uppercase font-medium bg-white/10 backdrop-blur-xs">
                        {data.gallery_featured_cta_text || 'EXPLORE COLLECTION'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Homepage Gallery Category Selection */}
            <div className="rounded-lg border border-neutral-200/90 bg-neutral-50/60 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200/80 pb-3">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 flex items-center gap-1.5">
                    <LayoutGrid className="h-4 w-4 text-amber-600" />
                    Pilih Kategori Galeri yang Ditampilkan di Beranda
                  </h3>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Centang kategori produk yang ingin dimunculkan pada etalase galeri arsitektur beranda.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 mr-1">
                    {selectedCategoryIds.length} Dipilih
                  </span>
                  <button
                    type="button"
                    onClick={selectAllCategories}
                    className="cursor-pointer rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                  >
                    Pilih Semua
                  </button>
                  <button
                    type="button"
                    onClick={resetToDefaultCategories}
                    className="cursor-pointer rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                  >
                    Default (5 Unggulan)
                  </button>
                  <button
                    type="button"
                    onClick={clearAllCategories}
                    className="cursor-pointer rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-500 hover:text-red-600 hover:bg-neutral-100 transition-colors"
                  >
                    Hapus Semua
                  </button>
                </div>
              </div>

              {/* Informative layout guide */}
              <div className="rounded-md border border-amber-200/70 bg-amber-50/60 px-3.5 py-2.5 text-[11px] text-amber-900 flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  <b>Urutan Tampilan:</b> 2 kategori pertama pada daftar terpilih akan otomatis tampil sebagai <b>Dual Showcase</b> (kartu besar berdampingan), dan kategori berikutnya akan tampil dalam <b>Grid Triptych</b> (kolom 3). Anda dapat mengatur urutan menggunakan tombol panah atas/bawah.
                </p>
              </div>

              {/* Selected Categories Order Bar (Chips with reorder controls) */}
              {selectedCategoryIds.length > 0 && (
                <div className="space-y-2 pt-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                    Urutan Tampilan Saat Ini ({selectedCategoryIds.length} Kategori)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {selectedCategoryIds.map((id, index) => {
                      const cat = availableCategories.find((c) => c.id === id);
                      if (!cat) return null;
                      const isTopTwo = index < 2;
                      return (
                        <div
                          key={id}
                          className={cn(
                            'flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition-all shadow-2xs',
                            isTopTwo
                              ? 'border-amber-300 bg-amber-50 text-amber-950 font-medium'
                              : 'border-neutral-200 bg-white text-neutral-800',
                          )}
                        >
                          <span
                            className={cn(
                              'flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold',
                              isTopTwo
                                ? 'bg-amber-600 text-white'
                                : 'bg-neutral-200 text-neutral-700',
                            )}
                          >
                            {index + 1}
                          </span>
                          <span className="truncate max-w-[140px]">{cat.name}</span>
                          <span className="text-[10px] text-neutral-400">
                            {isTopTwo ? '(Dual)' : '(Grid)'}
                          </span>
                          <div className="flex items-center gap-0.5 ml-1 border-l border-neutral-200/70 pl-1.5">
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() => moveCategoryOrder(index, 'up')}
                              className="cursor-pointer p-0.5 text-neutral-400 hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed"
                              title="Pindah ke Atas"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={index === selectedCategoryIds.length - 1}
                              onClick={() => moveCategoryOrder(index, 'down')}
                              className="cursor-pointer p-0.5 text-neutral-400 hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed"
                              title="Pindah ke Bawah"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleCategory(id)}
                              className="cursor-pointer p-0.5 text-neutral-400 hover:text-red-600 ml-0.5"
                              title="Hapus dari Beranda"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* All Available Categories Grid */}
              <div className="space-y-2 pt-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                  Katalog Kategori Tersedia (Klik untuk Memilih / Mengabaikan)
                </label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {availableCategories.map((cat) => {
                    const isSelected = selectedCategoryIds.includes(cat.id);
                    const selectedIndex = selectedCategoryIds.indexOf(cat.id);
                    const fallbackImg =
                      cat.image_url ||
                      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=600&auto=format&fit=crop';

                    return (
                      <div
                        key={cat.id}
                        onClick={() => toggleCategory(cat.id)}
                        className={cn(
                          'group relative flex cursor-pointer flex-col overflow-hidden rounded-lg border p-2.5 transition-all select-none',
                          isSelected
                            ? 'border-amber-500 bg-amber-50/40 ring-2 ring-amber-500/20 shadow-sm'
                            : 'border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50/60',
                        )}
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-neutral-100 mb-2">
                          <img
                            src={fallbackImg}
                            alt={cat.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute top-1.5 right-1.5">
                            <span
                              className={cn(
                                'flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold transition-all shadow-xs',
                                isSelected
                                  ? 'bg-amber-600 text-white'
                                  : 'bg-white/90 text-neutral-400 border border-neutral-300',
                              )}
                            >
                              {isSelected ? <Check className="h-3 w-3 stroke-[3]" /> : ''}
                            </span>
                          </div>
                          {isSelected && (
                            <div className="absolute bottom-1.5 left-1.5">
                              <span className="rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-semibold text-white uppercase tracking-wider">
                                #{selectedIndex + 1} {selectedIndex < 2 ? 'Dual' : 'Grid'}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="truncate text-xs font-semibold text-neutral-900">
                            {cat.name}
                          </h4>
                          <p className="truncate text-[10px] text-neutral-400 font-mono">
                            /{cat.slug}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Direct Link to Category Management */}
              <div className="flex items-center justify-between border-t border-neutral-200/80 pt-3">
                <span className="text-[11px] text-neutral-500">
                  Ingin mengubah foto atau nama kategori?
                </span>
                <a
                  href="/admin/categories"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-900 transition-colors"
                >
                  Buka Manajemen Kategori <ArrowRight className="h-3 w-3" />
                </a>
              </div>
            </div>

            {/* Background Setting */}
            <SingleSectionBackgroundControl
              sectionKey="categories"
              backgrounds={sectionBackgrounds}
              onChange={setSectionBackgrounds}
              onFileSelect={handleSectionBgFileSelect}
              onFileRemove={handleSectionBgFileRemove}
              filePreviews={sectionBgPreviews}
            />
          </div>

          {/* Featured Products Showcase Section */}
          <div
            id="products"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50">
                  <ShoppingBag className="h-5 w-5 text-rose-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Featured Products Showcase
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Pameran produk museum & furnitur unggulan beresolusi tinggi di etalase beranda
                  </p>
                </div>
              </div>

              {/* Section Visibility Switch */}
              <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 shadow-2xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                    data.section_products_visible
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}
                >
                  {data.section_products_visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Ditampilkan
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Disembunyikan
                    </>
                  )}
                </span>
                <Switch
                  checked={data.section_products_visible}
                  onCheckedChange={(checked) =>
                    setData('section_products_visible', checked)
                  }
                  aria-label="Toggle Featured Products visibility"
                />
              </div>
            </div>

            {/* Quick link & info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-4">
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-neutral-800">
                  Manajemen Produk Unggulan
                </p>
                <p className="text-[11px] text-neutral-500">
                  Produk yang tampil di beranda dapat ditandai sebagai produk unggulan (Featured) pada Manajemen Produk.
                </p>
              </div>
              <a
                href="/admin/products"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors shrink-0"
              >
                Buka Manajemen Produk <ArrowRight className="h-3 w-3" />
              </a>
            </div>

            {/* Background Setting */}
            <SingleSectionBackgroundControl
              sectionKey="products"
              backgrounds={sectionBackgrounds}
              onChange={setSectionBackgrounds}
              onFileSelect={handleSectionBgFileSelect}
              onFileRemove={handleSectionBgFileRemove}
              filePreviews={sectionBgPreviews}
            />
          </div>

          {/* Architectural Manifesto Section */}
          <div
            id="manifesto"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50">
                  <BookOpen className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Architectural Manifesto
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Pernyataan filosofi rancang bangun Vitruvian: &ldquo;Pieces that define space, not just furnish&rdquo;
                  </p>
                </div>
              </div>

              {/* Section Visibility Switch */}
              <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 shadow-2xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                    data.section_manifesto_visible
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}
                >
                  {data.section_manifesto_visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Ditampilkan
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Disembunyikan
                    </>
                  )}
                </span>
                <Switch
                  checked={data.section_manifesto_visible}
                  onCheckedChange={(checked) =>
                    setData('section_manifesto_visible', checked)
                  }
                  aria-label="Toggle Manifesto visibility"
                />
              </div>
            </div>

            {/* Form Fields: Badge, Title/Quote, Description */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-purple-600" /> Konten Teks & Filosofi Manifesto
                </h3>
                <span className="text-[11px] text-neutral-400">
                  Bahasa: {locale === 'id' ? 'Indonesia' : 'English'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Sub-Badge / Kategori Tag
                  </label>
                  <input
                    type="text"
                    value={data.manifesto_badge}
                    onChange={(e) => setData('manifesto_badge', e.target.value)}
                    placeholder="THE VITRUVIAN PRINCIPLES"
                    className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm text-neutral-900 transition-all focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-500/20 focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-neutral-400">
                    Teks kecil di atas kutipan (huruf kapital / tracking lebar).
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Kutipan Utama / Judul Filosofi
                  </label>
                  <input
                    type="text"
                    value={data.manifesto_title}
                    onChange={(e) => setData('manifesto_title', e.target.value)}
                    placeholder="“There are pieces that furnish a space, and pieces that define it.”"
                    className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm font-serif text-neutral-900 transition-all focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-500/20 focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-neutral-400">
                    Pernyataan arsitektural utama yang ditampilkan dengan tipografi serif besar.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Paragraf Deskripsi Filosofi
                  </label>
                  <textarea
                    value={data.manifesto_description}
                    onChange={(e) => setData('manifesto_description', e.target.value)}
                    rows={3}
                    placeholder="Balance, Symmetry and Perfect Proportion. We curate collections conceived by master designers and brought to life by generational artisans in central Java."
                    className="w-full resize-none rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm text-neutral-900 transition-all focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-500/20 focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-neutral-400">
                    Penjelasan mendalam tentang dedikasi proporsi, material, dan pengerjaan tangan pengrajin.
                  </p>
                </div>
              </div>

              {/* Live Editorial Card Preview */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  Live Preview Konten Manifesto
                </span>
                <div className="rounded-xl border border-neutral-200/90 bg-[#f6f5f3] p-8 text-center space-y-4 shadow-inner">
                  <span className="text-[10px] tracking-[0.35em] uppercase text-neutral-500 font-light block">
                    {data.manifesto_badge || 'THE VITRUVIAN PRINCIPLES'}
                  </span>
                  <blockquote className="font-serif text-xl sm:text-2xl font-light tracking-[0.04em] text-neutral-900 leading-snug max-w-xl mx-auto">
                    {data.manifesto_title || '“There are pieces that furnish a space, and pieces that define it.”'}
                  </blockquote>
                  <div className="w-10 h-[1px] bg-neutral-400 mx-auto" />
                  <p className="text-xs tracking-[0.08em] font-light uppercase text-neutral-600 max-w-lg mx-auto leading-relaxed">
                    {data.manifesto_description || 'Balance, Symmetry and Perfect Proportion. We curate collections conceived by master designers and brought to life by generational artisans in central Java.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Background Setting */}
            <SingleSectionBackgroundControl
              sectionKey="manifesto"
              backgrounds={sectionBackgrounds}
              onChange={setSectionBackgrounds}
              onFileSelect={handleSectionBgFileSelect}
              onFileRemove={handleSectionBgFileRemove}
              filePreviews={sectionBgPreviews}
            />
          </div>

          {/* Values / Features (Our Philosophy) Settings */}
          <div
            id="values"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50">
                  <Quote className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Core Values & Philosophy
                  </h2>
                  <p className="text-sm text-neutral-500">
                    Manage sub-badge, title, and key philosophy points
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                      data.section_values_visible
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                    }`}
                  >
                    {data.section_values_visible ? (
                      <>
                        <Eye className="h-3 w-3" /> Ditampilkan
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" /> Disembunyikan
                      </>
                    )}
                  </span>
                  <Switch
                    checked={data.section_values_visible}
                    onCheckedChange={(checked) =>
                      setData('section_values_visible', checked)
                    }
                    aria-label="Toggle Values Section visibility"
                  />
                </div>
                <button
                  type="button"
                  onClick={addValue}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-700"
                >
                  <Plus size={16} />
                  Add Point
                </button>
              </div>
            </div>

            {!data.section_values_visible && (
              <div className="mb-6 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-800">
                <EyeOff className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Sub-bagian <strong>Core Values & Philosophy</strong> saat ini sedang disembunyikan dari halaman depan toko.
                </span>
              </div>
            )}

            {/* Header Inputs */}
            <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-neutral-100 bg-neutral-50 p-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-700">
                  Sub-Badge (optional)
                </label>
                <input
                  type="text"
                  value={data.values_badge || ''}
                  onChange={(e) => setData('values_badge', e.target.value)}
                  placeholder="OUR PHILOSOPHY"
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-700">
                  Main Title
                </label>
                <input
                  type="text"
                  value={data.values_title || ''}
                  onChange={(e) => setData('values_title', e.target.value)}
                  placeholder="VITRUVIAN VALUES & COMMITMENTS"
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                />
              </div>
            </div>

            {/* List of Value Items */}
            <div className="space-y-4">
              {values.map((value, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-neutral-100 bg-neutral-50 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-medium text-neutral-500">
                      Point {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeValue(index)}
                      className="text-neutral-400 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs text-neutral-500">
                        Icon
                      </label>
                      <select
                        value={value.icon}
                        onChange={(e) =>
                          updateValue(index, 'icon', e.target.value)
                        }
                        className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                      >
                        <option value="leaf">🌿 Leaf (Materials/Eco)</option>
                        <option value="truck">🚚 Truck (Shipping)</option>
                        <option value="shield-check">
                          🛡️ Shield Check (Warranty)
                        </option>
                        <option value="heart">❤️ Heart (Quality)</option>
                        <option value="star">⭐ Star (Rating)</option>
                        <option value="clock">⏰ Clock (Durability)</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-xs text-neutral-500">
                        Point Title
                      </label>
                      <input
                        type="text"
                        value={value.title}
                        onChange={(e) =>
                          updateValue(index, 'title', e.target.value)
                        }
                        placeholder="SOLID INDONESIAN TEAK"
                        className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="mb-1 block text-xs text-neutral-500">
                        Description
                      </label>
                      <textarea
                        value={value.desc}
                        onChange={(e) =>
                          updateValue(index, 'desc', e.target.value)
                        }
                        rows={2}
                        placeholder="Sustainably harvested Blora teak, aged and kiln-dried with exceptional natural oil content..."
                        className="w-full resize-none rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Background Setting for Core Values Section */}
            <div className="mt-6 pt-6 border-t border-neutral-100">
              <SingleSectionBackgroundControl
                sectionKey="values"
                backgrounds={sectionBackgrounds}
                onChange={setSectionBackgrounds}
                onFileSelect={handleSectionBgFileSelect}
                onFileRemove={handleSectionBgFileRemove}
                filePreviews={sectionBgPreviews}
              />
            </div>
          </div>

          {/* Interior Design Atelier Section */}
          <div
            id="interior-design"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-50">
                  <Building2 className="h-5 w-5 text-cyan-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Interior Design Studio (Atelier)
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Layanan konsultasi desain privat, trade arsitek, dan atelier pesanan khusus
                  </p>
                </div>
              </div>

              {/* Section Visibility Switch */}
              <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 shadow-2xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                    data.section_interior_design_visible
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}
                >
                  {data.section_interior_design_visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Ditampilkan
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Disembunyikan
                    </>
                  )}
                </span>
                <Switch
                  checked={data.section_interior_design_visible}
                  onCheckedChange={(checked) =>
                    setData('section_interior_design_visible', checked)
                  }
                  aria-label="Toggle Interior Design Studio visibility"
                />
              </div>
            </div>

            {/* Quick link & info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-4">
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-neutral-800">
                  Konsultasi & Pesanan Kustom
                </p>
                <p className="text-[11px] text-neutral-500">
                  Mengajak klien dan arsitek untuk membuat pesanan kustom furnitur atau konsultasi interior.
                </p>
              </div>
              <a
                href="/admin/custom-orders"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors shrink-0"
              >
                Lihat Pesanan Kustom <ArrowRight className="h-3 w-3" />
              </a>
            </div>

            {/* Background Setting */}
            <SingleSectionBackgroundControl
              sectionKey="interior_design"
              backgrounds={sectionBackgrounds}
              onChange={setSectionBackgrounds}
              onFileSelect={handleSectionBgFileSelect}
              onFileRemove={handleSectionBgFileRemove}
              filePreviews={sectionBgPreviews}
            />
          </div>

          {/* Craftsmanship Section Settings */}
          <div
            id="craftsmanship"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50">
                  <Sparkles className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Craftsmanship Section (Handcrafted & Materials)
                  </h2>
                  <p className="text-sm text-neutral-500">
                    Manage artisan craftsmanship content, material descriptions,
                    and photo sliders
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                    data.section_craftsmanship_visible
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}
                >
                  {data.section_craftsmanship_visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Ditampilkan
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Disembunyikan
                    </>
                  )}
                </span>
                <Switch
                  checked={data.section_craftsmanship_visible}
                  onCheckedChange={(checked) =>
                    setData('section_craftsmanship_visible', checked)
                  }
                  aria-label="Toggle Craftsmanship Section visibility"
                />
              </div>
            </div>

            {!data.section_craftsmanship_visible && (
              <div className="mb-6 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-800">
                <EyeOff className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Sub-bagian <strong>Craftsmanship Section</strong> saat ini sedang disembunyikan dari halaman depan toko.
                </span>
              </div>
            )}

            <div className="space-y-8">
              {/* Row 1: Handcrafted Touch */}
              <div className="space-y-4 rounded-xl border border-neutral-100 bg-neutral-50/50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200/60 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100 text-xs font-bold text-amber-800">
                      1
                    </span>
                    <h3 className="text-sm font-bold tracking-wider text-amber-900 uppercase">
                      Row 1: Craftsmanship / Rattan (Text Left, Slider Right)
                    </h3>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 shadow-xs">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                        data.craftsmanship_row_1_visible
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                      }`}
                    >
                      {data.craftsmanship_row_1_visible ? (
                        <>
                          <Eye className="h-3 w-3" /> Ditampilkan
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3 w-3" /> Disembunyikan
                        </>
                      )}
                    </span>
                    <Switch
                      checked={data.craftsmanship_row_1_visible}
                      onCheckedChange={(checked) =>
                        setData('craftsmanship_row_1_visible', checked)
                      }
                      aria-label="Toggle Row 1 visibility"
                    />
                  </div>
                </div>

                {!data.craftsmanship_row_1_visible && (
                  <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-2.5 text-xs text-amber-800">
                    <EyeOff className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>
                      <strong>Row 1 (Craftsmanship / Rattan)</strong> saat ini sedang disembunyikan dari halaman depan toko.
                    </span>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-neutral-700">
                      Row 1 Title
                    </label>
                    <input
                      type="text"
                      value={data.craftsmanship_title_1}
                      onChange={(e) =>
                        setData('craftsmanship_title_1', e.target.value)
                      }
                      placeholder="HANDCRAFTED ALL-WEATHER WEAVING"
                      className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-neutral-900 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-neutral-700">
                      Row 1 Description
                    </label>
                    <div data-color-mode="light">
                      <MDEditor
                        value={data.craftsmanship_desc_1}
                        onChange={(val) =>
                          setData('craftsmanship_desc_1', val || '')
                        }
                        height={180}
                        preview="edit"
                      />
                    </div>
                  </div>
                </div>

                {/* Images Manager Row 1 */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="block text-sm font-medium text-neutral-700">
                      Row 1 Slider Images
                    </label>
                    <span className="rounded border border-amber-200/60 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                      Recommended size: 800 × 600 px (4:3 ratio)
                    </span>
                  </div>
                  <div className="space-y-3">
                    {craftsmanshipImages1.map((url, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white p-3 shadow-sm"
                      >
                        <img
                          src={craftsmanshipPreviews1.get(idx) || url}
                          alt={`Craft 1 Preview ${idx}`}
                          className="h-14 w-20 rounded-md border bg-neutral-100 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <input
                            type="text"
                            value={url}
                            onChange={(e) => {
                              const updated = [...craftsmanshipImages1];
                              updated[idx] = e.target.value;
                              setCraftsmanshipImages1(updated);
                            }}
                            placeholder="Image URL (https://...)"
                            className="w-full rounded-md border border-neutral-200 px-3 py-1.5 text-xs text-neutral-800 focus:border-teal-500 focus:outline-none"
                          />
                        </div>
                        <label className="cursor-pointer rounded-md bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-200">
                          <Upload className="mr-1 inline-block h-3.5 w-3.5" />{' '}
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleCraftsmanshipFileSelect1(idx, f);
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => removeCraftsmanshipImage1(idx)}
                          className="rounded-md p-1.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newCraft1Url}
                        onChange={(e) => setNewCraft1Url(e.target.value)}
                        placeholder="Add new image URL..."
                        className="flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-teal-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={addCraftsmanshipImage1}
                        className="inline-flex items-center gap-1 rounded-lg bg-neutral-900 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Image
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: Strength of Nature */}
              <div className="space-y-4 rounded-xl border border-neutral-100 bg-neutral-50/50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200/60 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100 text-xs font-bold text-amber-800">
                      2
                    </span>
                    <h3 className="text-sm font-bold tracking-wider text-amber-900 uppercase">
                      Row 2: Strength of Nature / Teak Wood (Slider Left, Text Right)
                    </h3>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 shadow-xs">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                        data.craftsmanship_row_2_visible
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                      }`}
                    >
                      {data.craftsmanship_row_2_visible ? (
                        <>
                          <Eye className="h-3 w-3" /> Ditampilkan
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3 w-3" /> Disembunyikan
                        </>
                      )}
                    </span>
                    <Switch
                      checked={data.craftsmanship_row_2_visible}
                      onCheckedChange={(checked) =>
                        setData('craftsmanship_row_2_visible', checked)
                      }
                      aria-label="Toggle Row 2 visibility"
                    />
                  </div>
                </div>

                {!data.craftsmanship_row_2_visible && (
                  <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-2.5 text-xs text-amber-800">
                    <EyeOff className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>
                      <strong>Row 2 (Strength of Nature / Teak Wood)</strong> saat ini sedang disembunyikan dari halaman depan toko.
                    </span>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-neutral-700">
                      Row 2 Title
                    </label>
                    <input
                      type="text"
                      value={data.craftsmanship_title_2}
                      onChange={(e) =>
                        setData('craftsmanship_title_2', e.target.value)
                      }
                      placeholder="GRADE-A CERTIFIED SUSTAINABLE TEAK"
                      className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-neutral-900 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-neutral-700">
                      Row 2 Description
                    </label>
                    <div data-color-mode="light">
                      <MDEditor
                        value={data.craftsmanship_desc_2}
                        onChange={(val) =>
                          setData('craftsmanship_desc_2', val || '')
                        }
                        height={180}
                        preview="edit"
                      />
                    </div>
                  </div>
                </div>

                {/* Images Manager Row 2 */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="block text-sm font-medium text-neutral-700">
                      Row 2 Slider Images
                    </label>
                    <span className="rounded border border-amber-200/60 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                      Recommended size: 800 × 600 px (4:3 ratio)
                    </span>
                  </div>
                  <div className="space-y-3">
                    {craftsmanshipImages2.map((url, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white p-3 shadow-sm"
                      >
                        <img
                          src={craftsmanshipPreviews2.get(idx) || url}
                          alt={`Craft 2 Preview ${idx}`}
                          className="h-14 w-20 rounded-md border bg-neutral-100 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <input
                            type="text"
                            value={url}
                            onChange={(e) => {
                              const updated = [...craftsmanshipImages2];
                              updated[idx] = e.target.value;
                              setCraftsmanshipImages2(updated);
                            }}
                            placeholder="Image URL (https://...)"
                            className="w-full rounded-md border border-neutral-200 px-3 py-1.5 text-xs text-neutral-800 focus:border-teal-500 focus:outline-none"
                          />
                        </div>
                        <label className="cursor-pointer rounded-md bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-200">
                          <Upload className="mr-1 inline-block h-3.5 w-3.5" />{' '}
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleCraftsmanshipFileSelect2(idx, f);
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => removeCraftsmanshipImage2(idx)}
                          className="rounded-md p-1.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newCraft2Url}
                        onChange={(e) => setNewCraft2Url(e.target.value)}
                        placeholder="Add new image URL..."
                        className="flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-teal-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={addCraftsmanshipImage2}
                        className="inline-flex items-center gap-1 rounded-lg bg-neutral-900 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-neutral-800"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Image
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Background Setting for Craftsmanship Section */}
              <div className="mt-6 pt-6 border-t border-neutral-200">
                <SingleSectionBackgroundControl
                  sectionKey="craftsmanship"
                  backgrounds={sectionBackgrounds}
                  onChange={setSectionBackgrounds}
                  onFileSelect={handleSectionBgFileSelect}
                  onFileRemove={handleSectionBgFileRemove}
                  filePreviews={sectionBgPreviews}
                />
              </div>
            </div>
          </div>

          {/* Testimonials & Press Accolades Section */}
          <div
            id="testimonials"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50">
                  <MessageSquare className="h-5 w-5 text-violet-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Press Accolades & Testimonials
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Kutipan ulasan eksklusif dari klien arsitektur dan publikasi media terkemuka
                  </p>
                </div>
              </div>

              {/* Section Visibility Switch */}
              <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 shadow-2xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                    data.section_testimonials_visible
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}
                >
                  {data.section_testimonials_visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Ditampilkan
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Disembunyikan
                    </>
                  )}
                </span>
                <Switch
                  checked={data.section_testimonials_visible}
                  onCheckedChange={(checked) =>
                    setData('section_testimonials_visible', checked)
                  }
                  aria-label="Toggle Testimonials visibility"
                />
              </div>
            </div>

            {/* Quick link & info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-4">
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-neutral-800">
                  Manajemen Ulasan & Testimoni
                </p>
                <p className="text-[11px] text-neutral-500">
                  Ulasan pelanggan dan testimoni dikelola melalui menu Ulasan Produk.
                </p>
              </div>
              <a
                href="/admin/reviews"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors shrink-0"
              >
                Buka Manajemen Ulasan <ArrowRight className="h-3 w-3" />
              </a>
            </div>

            {/* Background Setting */}
            <SingleSectionBackgroundControl
              sectionKey="testimonials"
              backgrounds={sectionBackgrounds}
              onChange={setSectionBackgrounds}
              onFileSelect={handleSectionBgFileSelect}
              onFileRemove={handleSectionBgFileRemove}
              filePreviews={sectionBgPreviews}
            />
          </div>

          {/* Architectural Journal & Articles Section */}
          <div
            id="articles"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50">
                  <BookOpen className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    Architectural Journal (Articles)
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Koleksi esai arsitektur, kurasi material, dan jurnal berkala Hasibuan Design
                  </p>
                </div>
              </div>

              {/* Section Visibility Switch */}
              <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 shadow-2xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                    data.section_articles_visible
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}
                >
                  {data.section_articles_visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Ditampilkan
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Disembunyikan
                    </>
                  )}
                </span>
                <Switch
                  checked={data.section_articles_visible}
                  onCheckedChange={(checked) =>
                    setData('section_articles_visible', checked)
                  }
                  aria-label="Toggle Articles visibility"
                />
              </div>
            </div>

            {/* Quick link & info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-4">
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-neutral-800">
                  Manajemen Artikel & Jurnal
                </p>
                <p className="text-[11px] text-neutral-500">
                  Publikasikan esai baru, ubah sampul, atau kelola artikel pada Manajemen Artikel.
                </p>
              </div>
              <a
                href="/admin/articles"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors shrink-0"
              >
                Buka Manajemen Artikel <ArrowRight className="h-3 w-3" />
              </a>
            </div>

            {/* Background Setting */}
            <SingleSectionBackgroundControl
              sectionKey="articles"
              backgrounds={sectionBackgrounds}
              onChange={setSectionBackgrounds}
              onFileSelect={handleSectionBgFileSelect}
              onFileRemove={handleSectionBgFileRemove}
              filePreviews={sectionBgPreviews}
            />
          </div>

          {/* VIP Newsletter Section */}
          <div
            id="newsletter"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                  <Mail className="h-5 w-5 text-blue-700" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    VIP Newsletter
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Formulir berlangganan buletin privat dan katalog berkala di bagian bawah beranda
                  </p>
                </div>
              </div>

              {/* Section Visibility Switch */}
              <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 shadow-2xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                    data.section_newsletter_visible
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}
                >
                  {data.section_newsletter_visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Ditampilkan
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Disembunyikan
                    </>
                  )}
                </span>
                <Switch
                  checked={data.section_newsletter_visible}
                  onCheckedChange={(checked) =>
                    setData('section_newsletter_visible', checked)
                  }
                  aria-label="Toggle VIP Newsletter visibility"
                />
              </div>
            </div>

            <p className="text-xs text-neutral-500">
              Bagian ini memungkinkan pengunjung mendaftarkan alamat email mereka untuk menerima kabar rilis koleksi baru, jurnal eksklusif, dan undangan privat Hasibuan Design.
            </p>
          </div>

          {/* 3D Catalog Flipbook Modal Section */}
          <div
            id="catalog"
            className="scroll-mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50">
                  <BookOpen className="h-5 w-5 text-sky-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">
                    3D Catalog Flipbook Modal
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Modal interaktif flipbook 3D untuk membalik lembaran katalog digital
                  </p>
                </div>
              </div>

              {/* Section Visibility Switch */}
              <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 shadow-2xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold border ${
                    data.section_catalog_visible
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}
                >
                  {data.section_catalog_visible ? (
                    <>
                      <Eye className="h-3 w-3" /> Ditampilkan
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3" /> Disembunyikan
                    </>
                  )}
                </span>
                <Switch
                  checked={data.section_catalog_visible}
                  onCheckedChange={(checked) =>
                    setData('section_catalog_visible', checked)
                  }
                  aria-label="Toggle 3D Catalog Flipbook Modal visibility"
                />
              </div>
            </div>

            <p className="text-xs text-neutral-500">
              Menampilkan tombol &ldquo;View 3D Flipbook&rdquo; pada banner hero untuk membuka pengalaman membaca katalog digital interaktif tiga dimensi.
            </p>
          </div>

          {/* Sticky Submit Bar */}
          <div className="sticky bottom-6 z-30 flex items-center justify-between rounded-2xl border border-neutral-200/80 bg-white/90 px-6 py-4 shadow-xl backdrop-blur-md">
            <span className="hidden text-xs font-medium text-neutral-500 sm:inline">
              Please ensure changes are accurate before saving
            </span>
            <button
              type="submit"
              disabled={processing}
              className="ml-auto inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 font-medium text-white shadow-md transition-all hover:bg-teal-700 active:scale-[0.98] disabled:opacity-50"
            >
              <Save className="h-5 w-5" />
              {processing ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>

      {/* Confirm Save Settings Dialog */}
      <ConfirmDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        title={t('admin.settings.confirm_save_title')}
        description={t('admin.settings.confirm_save_desc')}
        confirmText={t('admin.settings.confirm_save_button')}
        cancelText={t('common.cancel')}
        variant="default"
        isLoading={processing}
        onConfirm={confirmSaveHomepage}
      />
    </AdminLayout>
  );
}
