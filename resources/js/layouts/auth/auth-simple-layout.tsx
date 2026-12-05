import { SiteSettings } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { type PropsWithChildren } from 'react';

interface AuthLayoutProps {
  name?: string;
  title?: string;
  description?: string;
}

export default function AuthSimpleLayout({
  children,
  title,
  description,
}: PropsWithChildren<AuthLayoutProps>) {
  const { siteSettings } = usePage<{ siteSettings?: SiteSettings }>().props;
  const siteName = siteSettings?.site_name || 'Hasibuan Design';
  const siteLogo = siteSettings?.site_logo || '/images/hasibuan-logo.png';
  const currentYear = new Date().getFullYear();

  return (
    <div className="flex min-h-svh bg-[#fafaf9] selection:bg-neutral-900 selection:text-white">
      {/* Left Side - Architectural Editorial Branding Panel */}
      <div className="relative hidden overflow-hidden bg-[#121212] lg:flex lg:w-1/2 xl:w-7/12">
        {/* Background Atmosphere Image */}
        <div
          className="absolute inset-0 scale-105 bg-cover bg-center transition-transform duration-1000"
          style={{
            backgroundImage:
              'url("https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2000&auto=format&fit=crop")',
          }}
        />

        {/* Deep luxury gradient scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#111111]/85 to-[#161616]/75 backdrop-blur-[1.5px]" />

        {/* Ambient warm radial accent */}
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-96 w-96 rounded-full bg-amber-900/15 blur-3xl" />

        {/* Content Container */}
        <div className="relative z-10 flex w-full flex-col justify-between p-12 text-white xl:p-16">
          {/* Top Header Bar */}
          <div className="flex items-center justify-between">
            <Link href="/" className="group inline-block">
              <img
                src="/images/hasibuan-footer-logo.png"
                alt={siteName}
                className="h-9 w-auto opacity-95 brightness-0 invert transition-opacity group-hover:opacity-100"
              />
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-2 border border-white/20 bg-white/5 px-4 py-2 text-[10px] font-light tracking-[0.25em] text-neutral-200 uppercase backdrop-blur-md transition-all hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Storefront</span>
            </Link>
          </div>

          {/* Hero Editorial Copy */}
          <div className="my-auto max-w-xl space-y-6 py-12">
            <div className="space-y-3">
              <span className="block text-[10px] font-light tracking-[0.4em] text-neutral-400 uppercase">
                SOLID TEAK & BESPOKE INTERIOR ATELIER
              </span>
              <h2 className="font-serif text-3xl leading-[1.18] font-light tracking-[0.03em] text-white sm:text-4xl xl:text-5xl">
                Vitruvian Proportion & Master Craftsmanship
              </h2>
            </div>

            <div className="h-[1px] w-12 bg-neutral-600" />

            <p className="text-sm leading-relaxed font-light text-neutral-300 xl:text-base">
              Handcrafted solid Indonesian teak collections and architectural
              appointments from Jepara, engineered for generational longevity
              and timeless living.
            </p>

            {/* Editorial Feature Credential Box */}
            <div className="grid grid-cols-2 gap-4 border-t border-neutral-800/80 pt-4">
              <div className="space-y-1">
                <span className="block text-[10px] font-light tracking-[0.25em] text-neutral-400 uppercase">
                  PROVENANCE
                </span>
                <p className="text-xs font-light text-neutral-200">
                  Generational Jepara Artisans
                </p>
              </div>
              <div className="space-y-1">
                <span className="block text-[10px] font-light tracking-[0.25em] text-neutral-400 uppercase">
                  ESTABLISHED
                </span>
                <p className="text-xs font-light text-neutral-200">
                  Since 2000 · Global Export
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="text-[10px] font-light tracking-[0.25em] text-neutral-500 uppercase">
            &copy; {currentYear} {siteName}. All rights reserved.
          </div>
        </div>
      </div>

      {/* Right Side - Form Container */}
      <div className="relative flex min-h-svh w-full flex-col justify-between bg-[#fafaf9] px-4 py-5 sm:px-8 sm:py-8 lg:w-1/2 lg:justify-center lg:p-10 xl:w-5/12">
        {/* Mobile / Tablet Top Header Bar (in-flow to prevent overlap on short viewports) */}
        <div className="mx-auto flex w-full max-w-[440px] items-center justify-between gap-3 pb-5 lg:hidden">
          <Link href="/" className="shrink-0">
            <img
              src={siteLogo}
              alt={siteName}
              className="h-8 w-auto object-contain sm:h-9"
            />
          </Link>

          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 border border-neutral-300/80 bg-white px-3 py-2 text-[10px] font-light tracking-[0.16em] text-neutral-700 uppercase shadow-xs transition-colors hover:border-black hover:text-black"
          >
            <ArrowLeft className="h-3 w-3 text-neutral-500" />
            <span>Storefront</span>
          </Link>
        </div>

        {/* Desktop Top Right Navigation */}
        <div className="hidden lg:absolute lg:top-6 lg:right-6 lg:z-20 lg:block">
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-neutral-300/80 bg-white px-4 py-2 text-[10px] font-light tracking-[0.2em] text-neutral-700 uppercase shadow-xs transition-colors hover:border-black hover:text-black"
          >
            <ArrowLeft className="h-3 w-3 text-neutral-500" />
            <span>Storefront</span>
          </Link>
        </div>

        {/* Form Card Container */}
        <div className="mx-auto my-auto w-full max-w-[440px]">
          <div className="border border-neutral-200/90 bg-white p-5 shadow-xl shadow-neutral-900/[0.03] sm:p-8 md:p-10">
            <div className="mb-6 space-y-2 text-center sm:mb-8">
              <span className="block text-[10px] font-light tracking-[0.22em] text-neutral-400 uppercase sm:tracking-[0.35em]">
                CLIENT &amp; ATELIER PORTAL
              </span>
              <h1 className="font-serif text-2xl font-light tracking-[0.05em] break-words text-neutral-900 uppercase sm:text-3xl">
                {title}
              </h1>
              {description && (
                <p className="mx-auto max-w-sm text-xs leading-relaxed font-light text-neutral-500 sm:text-sm">
                  {description}
                </p>
              )}
            </div>

            {children}
          </div>
        </div>

        {/* Mobile / Tablet Footer Copyright */}
        <p className="mx-auto w-full max-w-[440px] pt-6 text-center text-[10px] leading-relaxed font-light tracking-[0.18em] text-neutral-400 uppercase sm:pt-8 sm:tracking-[0.25em] lg:hidden">
          &copy; {currentYear} {siteName}. All rights reserved.
        </p>
      </div>
    </div>
  );
}
