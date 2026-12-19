import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { Logo } from '../components/ui/Logo';

export const AdminLoginPage: React.FC = () => {
  const { login, user, isAdmin } = useAuth();
  const { showToast } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [user, isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (!res.ok) return setError(res.error || 'Authentication failed.');
    if (res.user?.role !== 'admin') {
      return setError('Access denied: this account does not have store admin privileges.');
    }
    showToast('Welcome to Vaibhav Super Mart Admin');
    navigate('/admin');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-forest-950 px-4 py-12">
      <div className="w-full max-w-md rounded-[32px] border border-white/10 bg-white p-8 shadow-float">
        <div className="mb-6 flex items-center justify-between">
          <Logo />
          <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-3 py-1 text-[11px] font-bold text-forest-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Portal
          </span>
        </div>

        <h1 className="text-2xl font-extrabold text-forest-950">Store Owner Sign In</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Manage inventory, pricing, orders, offers & sales reports.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-ink">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@vaibhavmart.in"
              className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 text-sm outline-none focus:border-forest-600 focus:bg-white"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-forest-700 text-sm font-bold text-cream-50 transition hover:bg-forest-800 disabled:opacity-60"
          >
            <Lock className="h-4 w-4 text-limefresh-300" />
            {loading ? 'Verifying...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-5 rounded-2xl border border-dashed border-forest-300 bg-forest-50 p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-bold text-forest-900">Demo Store Owner Credentials</p>
              <p className="text-ink-muted">admin@vaibhavmart.in / Admin@123</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@vaibhavmart.in');
                setPassword('Admin@123');
              }}
              className="rounded-xl bg-forest-700 px-3 py-1.5 font-bold text-cream-50"
            >
              Fill
            </button>
          </div>
        </div>

        <Link
          to="/"
          className="mt-6 flex items-center justify-center gap-1.5 text-xs font-bold text-forest-700 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>
      </div>
    </div>
  );
};
