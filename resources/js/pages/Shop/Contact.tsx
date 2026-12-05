import { SEOHead } from '@/components/seo';
import { useTranslation } from '@/hooks/use-translation';
import { ShopLayout } from '@/layouts/ShopLayout';
import { SiteSettings } from '@/types';
import { usePage } from '@inertiajs/react';
import { Building2, Mail, Phone, Store, User, UserCheck } from 'lucide-react';

export default function Contact() {
  const { t } = useTranslation();
  const { siteSettings } = usePage<{ siteSettings: SiteSettings }>().props;
  const siteName = siteSettings?.site_name || 'hasibuan_app';

  const marketing1Name =
    siteSettings?.marketing_1_name || siteSettings?.admin_1_name;
  const marketing2Name =
    siteSettings?.marketing_2_name || siteSettings?.admin_2_name;
  const marketing1Email =
    siteSettings?.marketing_1_email ||
    siteSettings?.admin_1_email ||
    siteSettings?.contact_email;
  const marketing2Email =
    siteSettings?.marketing_2_email ||
    siteSettings?.admin_2_email ||
    siteSettings?.contact_email_2;
  const marketing1Phone =
    siteSettings?.marketing_1_phone ||
    siteSettings?.admin_1_phone ||
    siteSettings?.contact_phone ||
    siteSettings?.contact_whatsapp;
  const marketing2Phone =
    siteSettings?.marketing_2_phone || siteSettings?.admin_2_phone;

  const showAdmin2 = siteSettings?.show_admin_2 !== false;

  // Build Admin 1 & Admin 2 contact cards
  const adminCards = [
    {
      role: 'Client Concierge I',
      name: marketing1Name || 'Client Advisor',
      phone: marketing1Phone,
      email: marketing1Email,
      icon: User,
      badge: 'Primary Liaison',
    },
    ...(showAdmin2
      ? [
          {
            role: 'Client Concierge II',
            name: marketing2Name || 'Trade Specialist',
            phone: marketing2Phone,
            email: marketing2Email,
            icon: UserCheck,
            badge: 'Contract Advisor',
          },
        ]
      : []),
  ];

  const locationMode = siteSettings?.location_display_mode ?? 'both';
  const showShowroom =
    siteSettings?.show_showroom !== undefined
      ? Boolean(siteSettings.show_showroom)
      : locationMode !== 'factory';
  const showFactory =
    siteSettings?.show_factory !== undefined
      ? Boolean(siteSettings.show_factory)
      : locationMode !== 'showroom';
  const hasAnyLocation = showShowroom || showFactory;
  const isSingleLocation =
    (showShowroom && !showFactory) || (!showShowroom && showFactory);
  const sectionContainerWidthClass =
    hasAnyLocation && !isSingleLocation
      ? 'max-w-6xl xl:max-w-7xl'
      : 'max-w-5xl lg:max-w-6xl';

  const locationCards = [
    ...(showShowroom
      ? [
          {
            key: 'showroom',
            icon: Store,
            label: t('shop.contact.showroom_address'),
            name: siteSettings?.showroom_name || 'GALLERY SHOWROOM',
            address:
              siteSettings?.showroom_address ||
              'Jepara, Central Java, Indonesia',
            embedUrl: buildGoogleMapsEmbedUrl(
              siteSettings?.maps_showroom_url,
              siteSettings?.showroom_address || 'Jepara, Indonesia',
            ),
            iframeTitle: `${siteName} Showroom Location`,
          },
        ]
      : []),
    ...(showFactory
      ? [
          {
            key: 'factory',
            icon: Building2,
            label: t('shop.contact.factory_address'),
            name: siteSettings?.factory_name || 'MANUFACTURING ATELIER',
            address:
              siteSettings?.factory_address || 'Cirebon, West Java, Indonesia',
            embedUrl: buildGoogleMapsEmbedUrl(
              siteSettings?.maps_factory_url,
              siteSettings?.factory_address || 'Cirebon, Indonesia',
            ),
            iframeTitle: `${siteName} Factory Location`,
          },
        ]
      : []),
  ];

  return (
    <>
      <SEOHead
        title={t('shop.contact.title')}
        description={t('shop.contact.seo_description', { siteName })}
        keywords={[
          'contact',
          'furniture showroom',
          'phone',
          'email',
          'private consultation',
        ]}
      />
      <div className="bg-noise" />
      <ShopLayout>
        <main className="min-h-screen bg-white pb-12 sm:pb-16 lg:pb-24">
          {/* Monumental Editorial Header - Black Luxury Banner */}
          <div className="border-b border-neutral-900 bg-neutral-950 px-4 py-12 text-white sm:px-6 sm:py-16 md:py-24">
            <div className="mx-auto max-w-[1720px] space-y-2.5 text-center sm:space-y-3">
              <span className="block text-[10px] font-light tracking-[0.26em] text-neutral-400 uppercase sm:tracking-[0.35em] md:text-xs">
                CLIENT SERVICES &amp; GALLERIES
              </span>
              <h1 className="font-serif text-2xl font-light tracking-[0.06em] break-words text-white uppercase sm:text-4xl md:text-5xl">
                {t('shop.contact.hero_title') || 'CONNECT WITH OUR ATELIER'}
              </h1>
              <div className="mx-auto mt-3 h-[1px] w-12 bg-neutral-700 sm:mt-4" />
              <p className="mx-auto max-w-2xl pt-1.5 text-xs font-light tracking-wide text-neutral-300 sm:pt-2 md:text-sm">
                {t('shop.contact.hero_subtitle') ||
                  'Private gallery appointments, custom material advisory, and international freight coordination.'}
              </p>
            </div>
          </div>

          <div className="mx-auto max-w-[1720px] space-y-12 px-4 py-10 sm:space-y-16 sm:px-8 sm:py-16 md:space-y-20 md:py-24 lg:px-12">
            {/* Section 1: Executive Concierge Liaisons */}
            <div>
              <div className="mx-auto mb-6 max-w-xl space-y-1.5 text-center sm:mb-10 sm:space-y-2">
                <span className="block text-[10px] font-light tracking-[0.24em] text-neutral-400 uppercase sm:tracking-[0.3em]">
                  DIRECT CONTACT
                </span>
                <h2 className="font-serif text-xl font-light tracking-[0.05em] text-neutral-900 uppercase sm:text-2xl md:text-3xl">
                  {t('shop.contact.contact_info')}
                </h2>
              </div>

              <div
                className={`mx-auto grid gap-5 sm:gap-6 lg:gap-8 ${sectionContainerWidthClass} ${
                  adminCards.length > 1 ? 'md:grid-cols-2' : ''
                }`}
              >
                {adminCards.map((admin, i) => (
                  <div
                    key={i}
                    className="space-y-5 border border-neutral-200/80 bg-[#fafaf9] p-5 transition-all hover:border-neutral-400 sm:space-y-6 sm:p-8 md:p-10"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2.5 sm:gap-4">
                      <div className="min-w-0 flex-1 space-y-1">
                        <span className="block text-[10px] font-light tracking-[0.22em] text-neutral-400 uppercase sm:tracking-[0.25em]">
                          {admin.role}
                        </span>
                        <h3 className="font-serif text-xl font-light tracking-[0.04em] break-words text-neutral-900 uppercase sm:text-2xl">
                          {admin.name}
                        </h3>
                      </div>
                      <span className="shrink-0 border border-neutral-200 bg-white px-2.5 py-1 text-[9px] font-medium tracking-[0.14em] text-neutral-600 uppercase">
                        {admin.badge}
                      </span>
                    </div>

                    <div
                      className={`border-t border-neutral-200/80 pt-5 sm:pt-6 ${
                        adminCards.length === 1
                          ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6'
                          : 'space-y-4'
                      }`}
                    >
                      {/* Phone */}
                      <div className="flex items-start gap-3 text-xs">
                        <Phone
                          size={14}
                          className="mt-0.5 shrink-0 text-neutral-400"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="block text-[9px] font-medium tracking-[0.2em] text-neutral-400 uppercase">
                            {t('shop.contact.info_phone')}
                          </span>
                          {admin.phone ? (
                            <a
                              href={`tel:${admin.phone}`}
                              className="block font-light tracking-wider break-words text-neutral-900 underline-offset-4 hover:underline"
                            >
                              {admin.phone}
                            </a>
                          ) : (
                            <span className="font-light text-neutral-400 italic">
                              {t('shop.contact.phone_not_set')}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Email */}
                      <div className="flex items-start gap-3 text-xs">
                        <Mail
                          size={14}
                          className="mt-0.5 shrink-0 text-neutral-400"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="block text-[9px] font-medium tracking-[0.2em] text-neutral-400 uppercase">
                            {t('shop.contact.info_email')}
                          </span>
                          {admin.email ? (
                            <a
                              href={`mailto:${admin.email}`}
                              className="block font-light tracking-wider break-all text-neutral-900 underline-offset-4 hover:underline"
                            >
                              {admin.email}
                            </a>
                          ) : (
                            <span className="font-light text-neutral-400 italic">
                              {t('shop.contact.email_not_set')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Showroom & Factory Gallery Locations */}
            {hasAnyLocation && (
              <div>
                <div className="mx-auto mb-6 max-w-xl space-y-1.5 text-center sm:mb-10 sm:space-y-2">
                  <span className="block text-[10px] font-light tracking-[0.24em] text-neutral-400 uppercase sm:tracking-[0.3em]">
                    GEOGRAPHIC PRESENCE
                  </span>
                  <h2 className="font-serif text-xl font-light tracking-[0.05em] text-neutral-900 uppercase sm:text-2xl md:text-3xl">
                    {t('shop.contact.our_location')}
                  </h2>
                </div>

                <div
                  className={
                    isSingleLocation
                      ? `mx-auto ${sectionContainerWidthClass}`
                      : `mx-auto grid ${sectionContainerWidthClass} grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-10`
                  }
                >
                  {locationCards.map((location) => {
                    const LocationIcon = location.icon;
                    return (
                      <div
                        key={location.key}
                        className="flex flex-col space-y-4 border border-neutral-200/80 bg-white p-5 sm:space-y-6 sm:p-8 md:p-10"
                      >
                        <div className="flex items-start justify-between">
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2">
                              <LocationIcon
                                size={18}
                                className="shrink-0 text-neutral-700"
                              />
                              <span className="text-[10px] font-light tracking-[0.22em] text-neutral-500 uppercase sm:tracking-[0.25em]">
                                {location.label}
                              </span>
                            </div>
                            <h3 className="font-serif text-xl font-light tracking-[0.04em] break-words text-neutral-900 uppercase sm:text-2xl">
                              {location.name}
                            </h3>
                            <p className="pt-1 text-xs leading-relaxed font-light break-words text-neutral-500">
                              {location.address}
                            </p>
                          </div>
                        </div>

                        <div
                          className={`relative w-full overflow-hidden border border-neutral-200/80 bg-neutral-100 ${
                            isSingleLocation
                              ? 'h-[280px] sm:h-[420px] md:h-[520px]'
                              : 'h-[260px] sm:aspect-[16/10] sm:h-auto sm:min-h-[300px]'
                          }`}
                        >
                          <iframe
                            src={location.embedUrl}
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title={location.iframeTitle}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </main>
      </ShopLayout>
    </>
  );
}

function buildGoogleMapsEmbedUrl(
  rawUrl: string | null | undefined,
  fallbackAddress: string,
): string {
  if (rawUrl && (rawUrl.includes('embed') || rawUrl.includes('output=embed'))) {
    return rawUrl;
  }
  return `https://maps.google.com/maps?q=${encodeURIComponent(fallbackAddress)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
}
