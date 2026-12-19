import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, ShieldCheck, Leaf, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { Logo } from '../components/ui/Logo';

export const LoginPage: React.FC<{ initialMode?: 'login' | 'register' }> = ({
  initialMode = 'login',
}) => {
  const { login, register } = useAuth();
  const { showToast } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string })?.from || '/account';

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    if (mode === 'login') {
      const res = await login(email, password);
      setSubmitting(false);
      if (!res.ok) return setError(res.error || 'Sign in failed');
      showToast(`Welcome back, ${res.user?.fullName.split(' ')[0]}!`);
      navigate(res.user?.role === 'admin' ? '/admin' : redirectTo);
    } else {
      const res = await register({ fullName, email, phone, password });
      setSubmitting(false);
      if (!res.ok) return setError(res.error || 'Registration failed');
      showToast('Account created! Happy shopping.');
      navigate('/account');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="overflow-hidden rounded-[32px] border border-cream-300 bg-white shadow-card lg:grid lg:grid-cols-12">
        {/* Left brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-forest-900 p-10 text-cream-50 lg:col-span-5 lg:flex">
          <div>
            <Logo dark />
            <h2 className="mt-8 text-3xl font-extrabold leading-tight">
              Your weekly groceries, simpler & fresher.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cream-200/80">
              Save multiple delivery addresses, reorder monthly staples in one tap, and track every order live.
            </p>
          </div>
          <div className="space-y-2.5 text-xs font-medium text-cream-200">
            <div className="flex items-center gap-2">
              <Leaf className="h-4 w-4 text-limefresh-400" />
              <span>Exclusive neighbourhood offers & coupons</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-limefresh-400" />
              <span>Fast guest checkout also available anytime</span>
            </div>
          </div>
        </div>

        {/* Right form panel */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="mb-6 flex rounded-2xl bg-cream-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`h-10 flex-1 rounded-xl text-sm font-bold transition ${
                mode === 'login' ? 'bg-white text-forest-900 shadow-sm' : 'text-ink-muted'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`h-10 flex-1 rounded-xl text-sm font-bold transition ${
                mode === 'register' ? 'bg-white text-forest-900 shadow-sm' : 'text-ink-muted'
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="text-2xl font-extrabold text-forest-950">
            {mode === 'login' ? 'Welcome back!' : 'Join Vaibhav Super Mart'}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {mode === 'login'
              ? 'Sign in to access saved addresses, favourites & reorder history.'
              : 'Create your free account in 30 seconds.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Full Name</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Priya Deshmukh"
                    className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink">Mobile Number</label>
                  <input
                    required
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 pl-3.5 pr-11 text-sm outline-none focus:border-forest-600 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-forest-700 text-sm font-bold text-cream-50 shadow-sm transition hover:bg-forest-800 disabled:opacity-60"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {mode === 'login' && (
            <div className="mt-5 rounded-2xl border border-dashed border-forest-300 bg-forest-50/70 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-forest-900">Demo Customer Account</p>
                  <p className="text-ink-muted">priya@example.com / Customer@123</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('priya@example.com');
                    setPassword('Customer@123');
                  }}
                  className="rounded-xl bg-forest-700 px-3 py-1.5 font-bold text-cream-50"
                >
                  Fill
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-cream-200 pt-4 text-xs text-ink-muted">
            <Link to="/shop" className="font-semibold text-forest-700 hover:underline">
              Continue as Guest →
            </Link>
            <Link to="/admin/login" className="font-semibold text-ink-muted hover:text-forest-800">
              Store Owner Admin Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
