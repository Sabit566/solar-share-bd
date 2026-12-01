import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Sun,
  CalendarCheck,
  Heart,
  MessageSquare,
  Bell,
  Layers,
  PlusCircle,
  Shield,
  Users,
  Settings,
  Zap,
  Compass
} from 'lucide-react';

interface DashboardSidebarProps {
  type: 'customer' | 'provider' | 'admin';
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({ type }) => {
  const location = useLocation();
  const { user } = useAuth();

  const customerLinks = [
    { to: '/customer/dashboard', label: 'Energy Overview', icon: Zap },
    { to: '/customer/subscriptions', label: 'Subscriptions', icon: CalendarCheck },
    { to: '/customer/favorites', label: 'Saved Arrays', icon: Heart },
    { to: '/search', label: 'Browse Providers', icon: Compass },
    { to: '/customer/messages', label: 'Messages', icon: MessageSquare },
    { to: '/customer/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Account Settings', icon: Settings }
  ];

  const providerLinks = [
    { to: '/provider/dashboard', label: 'Grid Overview', icon: Sun },
    { to: '/provider/listings', label: 'Solar Arrays', icon: Layers },
    { to: '/provider/create', label: 'Add Solar Array', icon: PlusCircle },
    { to: '/customer/messages', label: 'Subscriber Chat', icon: MessageSquare },
    { to: '/customer/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Account Settings', icon: Settings }
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Operations Center', icon: Shield },
    { to: '/admin/users', label: 'Users & Roles', icon: Users },
    { to: '/admin/listings', label: 'Solar Listings', icon: Layers },
    { to: '/customer/notifications', label: 'System Alerts', icon: Bell },
    { to: '/profile', label: 'Admin Settings', icon: Settings }
  ];

  const links = type === 'provider' ? providerLinks : type === 'admin' ? adminLinks : customerLinks;

  const roleLabel =
    type === 'provider' ? 'Solar Provider' : type === 'admin' ? 'Platform Admin' : 'Subscriber';

  return (
    <aside className="bg-white border border-[#E2E7DF] rounded-xl p-3">
      {/* Mini Profile Header */}
      <div className="flex items-center gap-3 px-2.5 py-2.5 mb-2 border-b border-[#E2E7DF]">
        {user?.profileImage ? (
          <img
            src={user.profileImage}
            alt={user?.name}
            className="w-9 h-9 rounded-lg object-cover border border-[#E2E7DF] shrink-0"
          />
        ) : (
          <div className="w-9 h-9 rounded-lg bg-[#0B2B22] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#0F1F1A] truncate">{user?.name || 'User'}</p>
          <p className="text-[11px] font-medium text-[#134E3A]">{roleLabel}</p>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-1 md:pb-0">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive =
            location.pathname === link.to ||
            (link.to === '/customer/messages' && location.pathname.startsWith('/messages'));

          return (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#0B2B22] text-white font-semibold'
                  : 'text-[#4A5D55] font-medium hover:text-[#0F1F1A] hover:bg-[#EFF2EC]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-[#72857D]'}`}
              />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};
