import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../services/supabase';
import PageHero from '../components/common/PageHero';

function AuthShell({ title, children }) {
  return (
    <>
      <PageHero title={title} subtitle="Welcome to The Rajbari Kolkata." />
      <section className="section-wrap bg-cream">
        <div className="mx-auto max-w-lg bg-white p-8 md:p-10">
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

    const { register, handleSubmit, formState: { errors } } = useForm();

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
                redirect?.startsWith('/') && !redirect.startsWith('//')
                    ? redirect
                    : '/dashboard';

            nav(safeRedirect, { replace: true });

        } catch (error) {
            toast.error(error.message || 'Unable to sign in.');
        }
    };

    return (
        <AuthShell title="Welcome back">
            <p className="eyebrow text-gold">YOUR ACCOUNT</p>

            <h2 className="mt-3 font-display text-3xl">
                Sign in
            </h2>

            <form
                onSubmit={handleSubmit(submit)}
                className="mt-7 space-y-5"
            >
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
                        <span className="error-text">
                            {errors.email.message}
                        </span>
                    )}
                </label>

                <label className="field-label">
                    Password

                    <input
                        type="password"
                        autoComplete="current-password"
                        className="field-input"
                        {...register('password', {
                            required: 'Password is required'
                        })}
                    />

                    {errors.password && (
                        <span className="error-text">
                            {errors.password.message}
                        </span>
                    )}
                </label>

                <button
                    type="submit"
                    className="
                        w-full rounded-[5px]
                        bg-ink py-4
                        text-xs font-bold uppercase
                        tracking-widest text-white
                        transition hover:bg-[#a17b4f]
                    "
                >
                    Sign in
                </button>
            </form>

            {isSupabaseConfigured && (
                <button
                    type="button"
                    onClick={async () => {
                        const email = prompt('Enter your account email');

                        if (!email) return;

                        const { error } =
                            await supabase.auth.resetPasswordForEmail(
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
                    className="mt-5 text-xs text-gold"
                >
                    Forgot password?
                </button>
            )}

            <p className="mt-7 text-sm text-neutral-500">
                New here?{' '}
                <Link to="/register" className="text-gold">
                    Create an account
                </Link>
            </p>
        </AuthShell>
    );
}


export function Register() {
  const { register: signup } = useAuth();
  const nav = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const submit = async (d) => {
    try {
      await signup(d.email, d.password, d.name);
      toast.success('Account request submitted. Check your email to verify.');
      nav('/login');
    } catch (e) {
      toast.error(e.message);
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
            className="field-input"
            {...register('email', { required: 'Email is required' })}
          />
          {errors.email && (
            <span className="error-text">{errors.email.message}</span>
          )}
        </label>
        <label className="field-label">
          Password
          <input
            type="password"
            className="field-input"
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Use at least 8 characters' },
            })}
          />
          {errors.password && (
            <span className="error-text">{errors.password.message}</span>
          )}
        </label>
        <button className="w-full bg-ink py-4 text-xs font-bold uppercase tracking-widest text-white">
          Create account
        </button>
      </form>
      <p className="mt-7 text-sm text-neutral-500">
        Already registered?{' '}
        <Link to="/login" className="text-gold">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}