import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import AuthLayout from '@/layouts/auth-layout';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import { Form, Head } from '@inertiajs/react';

interface LoginProps {
  status?: string;
  canResetPassword: boolean;
  canRegister?: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
  const { t } = useTranslation();

  return (
    <AuthLayout
      title={t('auth.login.title')}
      description={t('auth.login.description')}
    >
      <Head title={t('auth.login.page_title')} />

      {status && (
        <div className="mb-6 border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-center text-xs font-light tracking-wide text-emerald-800">
          {status}
        </div>
      )}

      <Form
        {...store.form()}
        resetOnSuccess={['password']}
        className="flex flex-col gap-5"
      >
        {({ processing, errors }) => (
          <>
            <div className="grid gap-4 sm:gap-5">
              {/* Email Address */}
              <div className="grid gap-1.5">
                <Label
                  htmlFor="email"
                  className="text-[10px] font-medium tracking-[0.2em] text-neutral-700 uppercase sm:tracking-[0.22em]"
                >
                  {t('auth.login.email_label')}
                </Label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  required
                  autoFocus
                  tabIndex={1}
                  autoComplete="email"
                  placeholder={t('auth.login.email_placeholder')}
                  className="w-full border border-neutral-300/80 bg-neutral-50/40 px-3.5 py-2.5 text-base text-neutral-900 transition-all placeholder:text-sm placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900 focus:outline-none sm:px-4 sm:py-3 sm:text-sm"
                />
                <InputError message={errors.email} />
              </div>

              {/* Password */}
              <div className="grid gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label
                    htmlFor="password"
                    className="text-[10px] font-medium tracking-[0.2em] text-neutral-700 uppercase sm:tracking-[0.22em]"
                  >
                    {t('auth.login.password_label')}
                  </Label>
                  {canResetPassword && (
                    <TextLink
                      href={request()}
                      className="text-[10px] font-light tracking-wider text-neutral-500 uppercase transition-colors hover:text-black sm:text-[11px]"
                      tabIndex={5}
                    >
                      {t('auth.login.forgot_password')}
                    </TextLink>
                  )}
                </div>
                <input
                  id="password"
                  type="password"
                  name="password"
                  required
                  tabIndex={2}
                  autoComplete="current-password"
                  placeholder={t('auth.login.password_placeholder')}
                  className="w-full border border-neutral-300/80 bg-neutral-50/40 px-3.5 py-2.5 text-base text-neutral-900 transition-all placeholder:text-sm placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:ring-1 focus:ring-neutral-900 focus:outline-none sm:px-4 sm:py-3 sm:text-sm"
                />
                <InputError message={errors.password} />
              </div>

              {/* Remember Me */}
              <div className="flex items-center gap-2.5 py-0.5">
                <Checkbox
                  id="remember"
                  name="remember"
                  tabIndex={3}
                  className="rounded-[2px] border-neutral-300 data-[state=checked]:border-neutral-900 data-[state=checked]:bg-neutral-900"
                />
                <Label
                  htmlFor="remember"
                  className="cursor-pointer text-xs leading-snug font-light text-neutral-600 select-none"
                >
                  {t('auth.login.remember_me')}
                </Label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                tabIndex={4}
                disabled={processing}
                data-test="login-button"
                className="mt-1 flex w-full cursor-pointer items-center justify-center gap-2 bg-[#111111] px-6 py-3.5 text-[11px] font-medium tracking-[0.2em] text-white uppercase shadow-sm transition-all duration-300 hover:bg-black hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 sm:mt-2 sm:tracking-[0.28em]"
              >
                {processing && <Spinner className="text-white" />}
                {t('auth.login.submit')}
              </button>
            </div>
          </>
        )}
      </Form>
    </AuthLayout>
  );
}
