import LanguageSwitcher from '@/components/LanguageSwitcher';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { useInitials } from '@/hooks/use-initials';
import { useTranslation } from '@/hooks/use-translation';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { ChevronRight, LogOut, Menu, Settings, User } from 'lucide-react';
import { useState } from 'react';

interface AdminHeaderProps {
  breadcrumbs?: BreadcrumbItem[];
  onMobileMenuClick?: () => void;
}

export default function AdminHeader({
  breadcrumbs = [],
  onMobileMenuClick,
}: AdminHeaderProps) {
  const { auth } = usePage<SharedData>().props;
  const { t } = useTranslation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const getInitials = useInitials();

  const handleLogout = () => {
    setShowUserMenu(false);
    setShowLogoutDialog(true);
  };

  const confirmLogout = () => {
    router.post('/logout');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        {/* Left side - Mobile menu + Breadcrumbs */}
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={onMobileMenuClick}
            aria-label="Toggle navigation menu"
            className="shrink-0 cursor-pointer rounded-lg p-2 text-neutral-600 transition-colors hover:bg-neutral-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Compact mobile title */}
          <span className="truncate text-xs font-medium tracking-[0.16em] text-neutral-900 uppercase sm:hidden">
            {breadcrumbs.length > 0
              ? breadcrumbs[breadcrumbs.length - 1].title
              : 'Dashboard'}
          </span>

          {/* Breadcrumbs */}
          <nav className="hidden min-w-0 items-center gap-2 text-xs sm:flex">
            <Link
              href="/admin"
              className="text-[11px] font-light tracking-[0.2em] text-neutral-500 uppercase transition-colors hover:text-neutral-950"
            >
              Dashboard
            </Link>
            {breadcrumbs.map((crumb, index) => (
              <div key={crumb.href} className="flex items-center gap-2">
                <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
                {index === breadcrumbs.length - 1 ? (
                  <span className="text-[11px] font-medium tracking-[0.2em] text-neutral-950 uppercase">
                    {crumb.title}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="text-[11px] font-light tracking-[0.2em] text-neutral-500 uppercase transition-colors hover:text-neutral-950"
                  >
                    {crumb.title}
                  </Link>
                )}
              </div>
            ))}
          </nav>
        </div>

        {/* Right side - Language Switcher + Log Out + User Profile */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3 md:gap-4">
          {/* Language Switcher */}
          <LanguageSwitcher variant="toggle" />

          {/* Log Out Button */}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex cursor-pointer items-center gap-2 border border-neutral-200 bg-white px-2.5 py-2 text-[10px] font-light tracking-[0.2em] text-neutral-700 uppercase transition-all duration-200 hover:border-neutral-900 hover:bg-neutral-950 hover:text-white sm:px-3.5 sm:py-1.5"
            title={t('admin.header.logout')}
            aria-label={t('admin.header.logout')}
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t('admin.header.logout')}</span>
          </button>

          {/* User Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex cursor-pointer items-center gap-2 p-1 transition-colors hover:bg-neutral-50 sm:gap-3 sm:p-1.5 sm:pr-2.5"
              aria-label="User menu"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-neutral-100 text-neutral-800">
                {auth.user.avatar ? (
                  <img
                    src={auth.user.avatar}
                    alt={auth.user.name}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <span className="font-serif text-xs font-medium text-neutral-800">
                    {getInitials(auth.user.name)}
                  </span>
                )}
              </div>
              <div className="hidden text-left md:block">
                <p className="font-serif text-sm tracking-wide text-neutral-900">
                  {auth.user.name}
                </p>
                <p className="text-[9px] font-light tracking-[0.22em] text-neutral-400 uppercase">
                  {t('admin.header.administrator')}
                </p>
              </div>
            </button>

            {/* Dropdown */}
            {showUserMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowUserMenu(false)}
                />
                <div className="absolute top-full right-0 z-50 mt-2 w-56 max-w-[calc(100vw-1.5rem)] rounded-xl border border-neutral-100 bg-white py-2 shadow-lg">
                  <div className="border-b border-neutral-100 px-4 py-2">
                    <p className="truncate text-sm font-medium text-neutral-900">
                      {auth.user.name}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {auth.user.email}
                    </p>
                  </div>
                  <Link
                    href="/admin/profile"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-50"
                  >
                    <User className="h-4 w-4" />
                    {t('admin.header.my_profile')}
                  </Link>
                  <Link
                    href="/admin/settings"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-50"
                  >
                    <Settings className="h-4 w-4" />
                    {t('admin.sidebar.settings')}
                  </Link>
                  <div className="mt-2 border-t border-neutral-100 pt-2">
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      {t('admin.header.logout')}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Logout Confirmation Alert */}
      <ConfirmDialog
        open={showLogoutDialog}
        onOpenChange={setShowLogoutDialog}
        title={t('common.logout_confirm_title')}
        description={t('common.logout_confirm_desc')}
        confirmText={t('common.logout_confirm_button')}
        cancelText={t('common.cancel')}
        variant="danger"
        onConfirm={confirmLogout}
      />
    </header>
  );
}
