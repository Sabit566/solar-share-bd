import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sun, Mail, Lock, ArrowRight, AlertCircle, ShieldCheck, Zap } from 'lucide-react';
import { ApiError } from '../../api/client';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const next = searchParams.get('next') || null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      if (next && next.startsWith('/')) {
        navigate(next, { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12 bg-[#F7F8F5]">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#0B2B22] text-white p-12 flex-col justify-between ss-grid-bg-dark">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-[#0B2B22] flex items-center justify-center">
              <Sun className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <span className="text-xl font-bold tracking-tight">SolarShare BD</span>
          </Link>

          <h2 className="mt-12 text-3xl font-bold tracking-tight leading-tight">
            Access your clean energy hub.
          </h2>
          <p className="mt-4 text-sm text-[#B8C7BF] leading-relaxed max-w-sm">
            Manage monthly solar subscriptions, track array capacity, and verify energy passes
            across Bangladesh.
          </p>
        </div>

        <div className="space-y-4 border-t border-[#1E6B52] pt-6">
          <div className="flex items-center gap-3 text-xs text-emerald-100">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Verified rooftop, ground-mount &amp; community arrays</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-emerald-100">
            <Zap className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Transparent monthly BDT billing &amp; instant digital passes</span>
          </div>
        </div>
      </div>

      {/* Right Sign-in Form */}
      <div className="lg:col-span-7 flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-[#0F1F1A] tracking-tight">Sign in to SolarShare</h1>
            <p className="mt-1 text-sm text-[#4A5D55]">
              Enter your registered email and password to continue
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-[#E2E7DF] p-6 sm:p-8 space-y-5"
          >
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="ss-label" htmlFor="login-email">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72857D]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="ss-input !pl-10"
                />
              </div>
            </div>

            <div>
              <label className="ss-label" htmlFor="login-password">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72857D]" />
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="ss-input !pl-10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full !h-11"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#4A5D55]">
            New to SolarShare BD?{' '}
            <Link to="/signup" className="font-semibold text-[#134E3A] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
