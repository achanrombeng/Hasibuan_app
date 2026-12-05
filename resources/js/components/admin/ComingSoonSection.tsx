import { Link } from '@inertiajs/react';
import { type PropsWithChildren } from 'react';

interface ComingSoonSectionProps {
  backHref?: string;
  backLabel?: string;
  title?: string;
}

/**
 * Renders a blurred UI preview behind a responsive centered Coming Soon card.
 */
export default function ComingSoonSection({
  children,
  backHref = '/admin',
  backLabel = 'Back to Dashboard',
  title = 'Coming Soon',
}: PropsWithChildren<ComingSoonSectionProps>) {
  return (
    <div className="relative flex min-h-[calc(100dvh-8.5rem)] w-full items-center justify-center overflow-hidden sm:block sm:min-h-[600px]">
      {/* Blurred preview clipped within fold on mobile to avoid unnecessary vertical scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-60 blur-md filter select-none sm:static"
      >
        {children}
      </div>

      {/* Centered Glassmorphism Overlay */}
      <div className="relative z-30 flex w-full flex-col items-center justify-center p-4 text-center sm:absolute sm:inset-0 sm:p-6">
        <div className="w-full max-w-xs rounded-2xl border border-white/80 bg-white/90 p-6 shadow-2xl backdrop-blur-xl transition-all sm:max-w-md sm:rounded-3xl sm:p-8 md:p-10">
          <h2 className="mb-5 font-serif text-3xl font-extrabold text-terra-900 sm:mb-6 sm:text-4xl md:text-5xl">
            {title}
          </h2>

          <div className="flex justify-center">
            <Link
              href={backHref}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-terra-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-wood hover:shadow-md sm:w-auto sm:px-6 sm:py-3"
            >
              {backLabel}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
