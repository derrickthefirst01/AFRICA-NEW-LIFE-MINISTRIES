import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react';
import Logo from '../../components/Logo';
import Loading from '../../components/Loading';
import { useAuth } from '../../context/AuthContext';
import { apiError } from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';

export default function AdminLogin() {
  usePageMeta('Staff Login', 'Sign in to the Africa New Life Ministries — Bugesera Branch staff dashboard.');

  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { identifier: '', password: '' } });

  const from = location.state?.from || '/admin';

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-cream">
        <Loading full label="Checking your session…" />
      </div>
    );
  }

  if (user) {
    return <Navigate to={from} replace />;
  }

  async function onSubmit(values) {
    setFormError('');
    try {
      await login(values.identifier.trim(), values.password);
      navigate(from, { replace: true });
    } catch (error) {
      setFormError(apiError(error, 'Sign in failed. Please check your details and try again.'));
    }
  }

  return (
    <div className="grid min-h-screen bg-brand-cream lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative isolate hidden overflow-hidden bg-brand-navy lg:block">
        <img
          src="/images/hero-students.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-navy via-brand-navy/90 to-brand-greenDark/70" />
        <div className="surface-pattern absolute inset-0 opacity-30" aria-hidden="true" />

        <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
          <Logo light onDark />

          <div>
            <span className="eyebrow eyebrow-light">Staff dashboard</span>
            <h1 className="mt-5 max-w-xl text-balance font-display text-4xl font-semibold leading-tight text-white xl:text-5xl">
              Serving the branch, behind the scenes.
            </h1>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/65">
              Manage programs, photos, news, events, and messages for the Bugesera Branch website.
              Access is limited to authorised staff accounts.
            </p>

            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <ShieldCheck size={20} className="mt-0.5 shrink-0 text-brand-gold" aria-hidden="true" />
              <p className="text-xs leading-6 text-white/60">
                Sessions are protected with secure, HTTP-only cookies. There is no public
                registration — accounts are created by a super admin.
              </p>
            </div>
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">
            Africa New Life Ministries · Bugesera Branch
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo />
          </div>

          <div className="mt-8 rounded-3xl bg-white p-7 shadow-card sm:p-9 lg:mt-0">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-greenLight text-brand-green">
              <LockKeyhole size={23} aria-hidden="true" />
            </span>
            <h1 className="mt-5 font-display text-2xl font-semibold text-brand-navy sm:text-3xl">
              Staff sign in
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Use the email or username provided by your administrator.
            </p>

            {formError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-brand-red/20 bg-brand-red/[0.05] px-4 py-3 text-sm font-semibold text-brand-red"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6" noValidate>
              <div>
                <label className="admin-label" htmlFor="login-identifier">
                  Email or username
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  className="admin-input"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.identifier)}
                  {...register('identifier', { required: 'Please enter your email or username.' })}
                />
                {errors.identifier && <p className="field-error">{errors.identifier.message}</p>}
              </div>

              <div className="mt-5">
                <label className="admin-label" htmlFor="login-password">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="admin-input pr-12"
                    placeholder="Your password"
                    aria-invalid={Boolean(errors.password)}
                    {...register('password', { required: 'Please enter your password.' })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-brand-navy"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && <p className="field-error">{errors.password.message}</p>}
              </div>

              <button type="submit" disabled={isSubmitting} className="admin-btn-primary mt-6 w-full !py-3">
                {isSubmitting ? (
                  <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                ) : (
                  <LockKeyhole size={16} aria-hidden="true" />
                )}
                {isSubmitting ? 'Signing in…' : 'Sign in'}
                {!isSubmitting && <ArrowRight size={16} aria-hidden="true" />}
              </button>
            </form>

            <p className="mt-5 text-center text-xs leading-5 text-slate-400">
              Accounts are created and managed by a super admin. If you need access, contact the
              branch office.
            </p>
          </div>

          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-brand-green"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Back to the website
          </Link>
        </div>
      </div>
    </div>
  );
}
