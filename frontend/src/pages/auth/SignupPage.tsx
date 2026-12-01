import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/user';
import {
  Sun,
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Layers,
  Shield
} from 'lucide-react';
import { ApiError } from '../../api/client';

const ROLE_OPTIONS: {
  role: UserRole;
  label: string;
  description: string;
  icon: React.ElementType;
}[] = [
  {
    role: 'CUSTOMER',
    label: 'Subscriber',
    description: 'Subscribe to clean solar kWh monthly',
    icon: Sun
  },
  {
    role: 'PROVIDER',
    label: 'Solar Provider',
    description: 'Share surplus solar & earn 90%',
    icon: Layers
  },
  {
    role: 'ADMIN',
    label: 'Admin',
    description: 'Platform operations & oversight',
    icon: Shield
  }
];

const ROLE_HOME: Record<UserRole, string> = {
  CUSTOMER: '/customer/dashboard',
  PROVIDER: '/provider/dashboard',
  ADMIN: '/admin/dashboard'
};

export const SignupPage: React.FC = () => {
  const { signup, role: sessionRole } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        role
      });
      navigate(ROLE_HOME[role] || ROLE_HOME[sessionRole], { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Signup failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F7F8F5] px-4 py-10 sm:py-14">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#0B2B22] text-amber-400 flex items-center justify-center">
              <Sun className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <span className="text-2xl font-bold tracking-tight text-[#0F1F1A]">
              SolarShare <span className="text-[#134E3A]">BD</span>
            </span>
          </Link>
          <h1 className="mt-5 text-2xl font-bold text-[#0F1F1A] tracking-tight">
            Create your SolarShare account
          </h1>
          <p className="mt-1 text-sm text-[#4A5D55]">
            Select your role to get started with community solar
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

          {/* Role selection */}
          <div>
            <label className="ss-label">I am joining as</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {ROLE_OPTIONS.map(({ role: r, label, description, icon: Icon }) => {
                const selected = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`relative p-4 rounded-xl border-2 text-left transition ${
                      selected
                        ? 'border-[#0B2B22] bg-[#EFF2EC]'
                        : 'border-[#E2E7DF] bg-[#F7F8F5] hover:border-[#CBD4C7]'
                    }`}
                  >
                    {selected && (
                      <CheckCircle2 className="absolute top-3 right-3 w-4 h-4 text-[#134E3A]" />
                    )}
                    <Icon
                      className={`w-5 h-5 mb-2 ${
                        selected ? 'text-[#134E3A]' : 'text-[#72857D]'
                      }`}
                    />
                    <p className="text-sm font-bold text-[#0F1F1A]">{label}</p>
                    <p className="text-[11px] text-[#4A5D55] mt-0.5 leading-snug">{description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="ss-label">Full name</label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72857D]" />
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="ss-input !pl-10"
                />
              </div>
            </div>
            <div>
              <label className="ss-label">Phone (optional)</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72857D]" />
                <input
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1XXX-XXXXXX"
                  className="ss-input !pl-10"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="ss-label">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72857D]" />
              <input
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="ss-label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72857D]" />
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="ss-input !pl-10"
                />
              </div>
            </div>
            <div>
              <label className="ss-label">Confirm password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72857D]" />
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="ss-input !pl-10"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-full !h-11"
          >
            {submitting
              ? 'Creating account...'
              : `Create ${
                  role === 'ADMIN' ? 'Admin' : role === 'PROVIDER' ? 'Provider' : 'Subscriber'
                } account`}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#4A5D55]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#134E3A] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
