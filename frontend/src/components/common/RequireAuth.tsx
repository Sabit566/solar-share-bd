import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/user';
import { Sun } from 'lucide-react';

const ROLE_HOME: Record<UserRole, string> = {
  CUSTOMER: '/customer/dashboard',
  PROVIDER: '/provider/dashboard',
  ADMIN: '/admin/dashboard',
};

interface RequireAuthProps {
  roles?: UserRole[];
  children: React.ReactNode;
}

export const RequireAuth: React.FC<RequireAuthProps> = ({ roles, children }) => {
  const { user, role, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-stone-500">
        <Sun className="w-8 h-8 text-amber-600 animate-pulse" />
        <p className="text-sm font-semibold">Loading your account…</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  if (roles && !roles.includes(role)) {
    return <Navigate to={ROLE_HOME[role]} replace />;
  }

  return <>{children}</>;
};
