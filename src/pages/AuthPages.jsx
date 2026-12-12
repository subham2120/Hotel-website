import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../services/supabase';
import PageHero from '../components/common/PageHero';

function AuthShell({ title, children }) {
  return (
    <>
      <PageHero title={title} subtitle="Welcome to The Rajbari Kolkata." />
      <section className="section-wrap bg-cream">
        <div className="mx-auto max-w-lg rounded-xl border border-[#e5dccb] bg-white p-7 sm:p-8 md:p-10">
          {children}
        </div>
      </section>
    </>
  );
}

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  const isVerified = params.get('verified') === '1';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm();

  const submit = async (data) => {
    try {
      const result = await login(data.email, data.password);

      toast.success('Welcome back');

      if (result.role === 'admin') {
        nav('/admin', { replace: true });
        return;
      }

      const redirect = params.get('redirect');

      const safeRedirect =
        redirect?.startsWith('/booking')
          ? redirect
          : '/';

      nav(safeRedirect, { replace: true });
    } catch (error) {
      toast.error(error.message || 'Unable to sign in.');
    }
  };

  return (
    <AuthShell title="Welcome back">
      <p className="eyebrow text-gold">YOUR ACCOUNT</p>

      <h2 className="mt-3 font-display text-3xl">Sign in</h2>

      {isVerified && (
        <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
          <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
          <span>Email verified successfully! Please sign in to continue.</span>
        </div>
      )}

      <form onSubmit={handleSubmit(submit)} className="mt-7 space-y-5">
        <label className="field-label">
          Email
          <input
            type="email"
            autoComplete="email"
            className="field-input"
            {...register('email', {
              required: 'Email is required'
            })}
          />
          {errors.email && (
            <span className="error-text">{errors.email.message}</span>
          )}
        </label>

        <label className="field-label">
          Password
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className="field-input pr-11"
              {...register('password', {
                required: 'Password is required'
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex items-center px-3.5 text-stone-400 transition hover:text-[#292820]"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && (
            <span className="error-text">{errors.password.message}</span>
          )}
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="
            w-full rounded-[5px]
            bg-ink py-4
            text-xs font-bold uppercase
            tracking-widest text-white
            transition hover:bg-[#a17b4f]
            disabled:opacity-50
          "
        >
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      {isSupabaseConfigured && (
        <button
          type="button"
          onClick={async () => {
            const email = prompt('Enter your account email');

            if (!email) return;

            const { error } = await supabase.auth.resetPasswordForEmail(
              email.trim(),
              {
                redirectTo: `${window.location.origin}/login`
              }
            );

            if (error) {
              toast.error(error.message);
            } else {
              toast.success('Password reset email sent');
            }
          }}
          className="mt-5 text-xs text-gold hover:underline"
        >
          Forgot password?
        </button>
      )}

      <p className="mt-7 text-sm text-neutral-500">
        New here?{' '}
        <Link
          to={
            params.get('redirect')
              ? `/register?redirect=${encodeURIComponent(params.get('redirect'))}`
              : '/register'
          }
          className="text-gold"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export function Register() {
  const { register: signup } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  const redirect = params.get('redirect');

  const safeRedirect = redirect?.startsWith('/booking')
    ? redirect
    : '';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm();

  const submit = async (d) => {
    try {
      await signup(d.email, d.password, d.name);
      toast.success('Account created successfully.');
      nav(
        safeRedirect
          ? `/login?redirect=${encodeURIComponent(safeRedirect)}`
          : '/login',
        { replace: true }
      );
    } catch (e) {
      toast.error(e.message || 'Registration failed.');
    }
  };

  return (
    <AuthShell title="Create an Account">
      <p className="eyebrow text-gold">JOIN US</p>
      <h2 className="mt-3 font-display text-3xl">Register</h2>
      <form onSubmit={handleSubmit(submit)} className="mt-7 space-y-5">
        <label className="field-label">
          Full name
          <input
            autoComplete="name"
            className="field-input"
            {...register('name', { required: 'Name is required' })}
          />
          {errors.name && (
            <span className="error-text">{errors.name.message}</span>
          )}
        </label>

        <label className="field-label">
          Email
          <input
            type="email"
            autoComplete="email"
            className="field-input"
            {...register('email', { required: 'Email is required' })}
          />
          {errors.email && (
            <span className="error-text">{errors.email.message}</span>
          )}
        </label>

        <label className="field-label">
          Password
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className="field-input pr-11"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Use at least 8 characters' }
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex items-center px-3.5 text-stone-400 transition hover:text-[#292820]"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && (
            <span className="error-text">{errors.password.message}</span>
          )}
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-[5px] bg-ink py-4 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#a17b4f] disabled:opacity-50"
        >
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="mt-7 text-sm text-neutral-500">
        Already registered?{' '}
        <Link
          to={
            safeRedirect
              ? `/login?redirect=${encodeURIComponent(safeRedirect)}`
              : '/login'
          }
          className="text-gold"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}