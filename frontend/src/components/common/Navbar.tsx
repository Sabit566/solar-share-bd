import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationsApi } from '../../api/notifications';
import { NotificationItem } from '../../types/message';
import {
  Sun,
  Bell,
  Heart,
  Shield,
  Layers,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Settings,
  LogIn,
  UserPlus,
  Compass,
  Zap
} from 'lucide-react';

const ROLE_LABELS: Record<string, string> = {
  CUSTOMER: 'Customer',
  PROVIDER: 'Solar Provider',
  ADMIN: 'Administrator'
};

export const Navbar: React.FC = () => {
  const { user, role, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    notificationsApi
      .list()
      .then((res) => {
        setNotifications(res.items);
        setUnreadCount(res.unreadCount);
      })
      .catch(() => {
        setNotifications([]);
        setUnreadCount(0);
      });
  }, [location.pathname, isAuthenticated]);

  const handleMarkNotificationRead = async (id: string) => {
    await notificationsApi.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.notificationId === id ? { ...n, read: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const dashboardPath =
    role === 'PROVIDER'
      ? '/provider/dashboard'
      : role === 'ADMIN'
      ? '/admin/dashboard'
      : '/customer/dashboard';

  const navLinkClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
      active
        ? 'bg-[#EFF2EC] text-[#0B2B22]'
        : 'text-[#4A5D55] hover:text-[#0F1F1A] hover:bg-[#EFF2EC]/60'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F7F8F5]/95 backdrop-blur-md border-b border-[#E2E7DF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand & Primary Nav */}
        <div className="flex items-center gap-7">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-[10px] bg-[#0B2B22] text-amber-400 flex items-center justify-center transition-transform group-hover:scale-[1.03]">
              <Sun className="w-5 h-5" strokeWidth={2} />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[17px] font-bold tracking-tight text-[#0F1F1A]">
                SolarShare <span className="text-[#134E3A]">BD</span>
              </span>
              <span className="text-[10px] font-medium text-[#72857D] tracking-wide hidden sm:block">
                Clean Energy Grid
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            <Link to="/search" className={navLinkClass(location.pathname === '/search')}>
              Explore Solar
            </Link>
            {!isAuthenticated && (
              <>
                <a
                  href="/#how-it-works"
                  className="px-3 py-1.5 rounded-lg text-[13px] font-semibold text-[#4A5D55] hover:text-[#0F1F1A] hover:bg-[#EFF2EC]/60 transition-colors"
                >
                  How It Works
                </a>
                <a
                  href="/#plans"
                  className="px-3 py-1.5 rounded-lg text-[13px] font-semibold text-[#4A5D55] hover:text-[#0F1F1A] hover:bg-[#EFF2EC]/60 transition-colors"
                >
                  Plans
                </a>
              </>
            )}
            {isAuthenticated && role === 'CUSTOMER' && (
              <>
                <Link
                  to="/customer/dashboard"
                  className={navLinkClass(location.pathname.startsWith('/customer'))}
                >
                  My Energy Hub
                </Link>
                <Link
                  to="/customer/subscriptions"
                  className={navLinkClass(location.pathname === '/customer/subscriptions')}
                >
                  Subscriptions
                </Link>
              </>
            )}
            {isAuthenticated && role === 'PROVIDER' && (
              <>
                <Link
                  to="/provider/dashboard"
                  className={navLinkClass(location.pathname === '/provider/dashboard')}
                >
                  Provider Hub
                </Link>
                <Link
                  to="/provider/listings"
                  className={navLinkClass(location.pathname === '/provider/listings')}
                >
                  My Arrays
                </Link>
              </>
            )}
            {isAuthenticated && role === 'ADMIN' && (
              <Link
                to="/admin/dashboard"
                className={navLinkClass(location.pathname.startsWith('/admin'))}
              >
                Operations Center
              </Link>
            )}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {!isAuthenticated && (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/login" className="btn btn-ghost btn-sm">
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign in</span>
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                <UserPlus className="w-3.5 h-3.5" />
                <span>Get started</span>
              </Link>
            </div>
          )}

          {isAuthenticated && role === 'CUSTOMER' && (
            <Link
              to="/customer/favorites"
              className="p-2 text-[#4A5D55] hover:text-[#0F1F1A] hover:bg-[#EFF2EC] rounded-lg transition-colors"
              title="Saved solar listings"
            >
              <Heart className="w-[18px] h-[18px]" />
            </Link>
          )}

          {isAuthenticated && (
            <>
              {/* Notifications Dropdown */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => {
                    setNotificationsOpen(!notificationsOpen);
                    setProfileDropdownOpen(false);
                  }}
                  className="relative p-2 text-[#4A5D55] hover:text-[#0F1F1A] hover:bg-[#EFF2EC] rounded-lg transition-colors"
                  title="Notifications"
                  aria-label="Notifications"
                >
                  <Bell className="w-[18px] h-[18px]" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full ring-2 ring-[#F7F8F5]" />
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-[#E2E7DF] py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-[#E2E7DF] flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#0F1F1A]">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="text-[11px] font-semibold text-[#134E3A] bg-[#EFF2EC] px-2 py-0.5 rounded-md tabular-nums">
                          {unreadCount} unread
                        </span>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E7DF]">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-xs text-[#72857D]">
                          You&apos;re all caught up.
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <button
                            key={notif.notificationId}
                            type="button"
                            onClick={() => handleMarkNotificationRead(notif.notificationId)}
                            className={`w-full text-left p-3.5 text-sm hover:bg-[#F7F8F5] transition-colors ${
                              !notif.read ? 'bg-amber-50/50' : ''
                            }`}
                          >
                            <p className="font-semibold text-xs text-[#0F1F1A]">{notif.title}</p>
                            <p className="text-[#4A5D55] text-xs mt-0.5 leading-relaxed">
                              {notif.message}
                            </p>
                            <span className="text-[11px] text-[#72857D] mt-1 block tabular-nums">
                              {new Date(notif.createdAt).toLocaleString([], {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                    <div className="px-4 py-2 border-t border-[#E2E7DF]">
                      <Link
                        to="/customer/notifications"
                        onClick={() => setNotificationsOpen(false)}
                        className="text-xs font-semibold text-[#134E3A] hover:underline"
                      >
                        View all notifications &rarr;
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => {
                    setProfileDropdownOpen(!profileDropdownOpen);
                    setNotificationsOpen(false);
                  }}
                  className="flex items-center gap-2 p-1 pr-2 rounded-lg hover:bg-[#EFF2EC] transition-colors focus:outline-none"
                >
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user?.name || 'User'}
                      className="w-8 h-8 rounded-lg object-cover border border-[#E2E7DF]"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-[#0B2B22] text-white text-xs font-bold flex items-center justify-center">
                      {(user?.name || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="hidden lg:inline text-xs font-semibold text-[#0F1F1A] max-w-[110px] truncate">
                    {user?.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#72857D]" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-[#E2E7DF] p-1.5 z-50">
                    <div className="px-3 py-2.5 border-b border-[#E2E7DF] mb-1">
                      <p className="text-sm font-semibold text-[#0F1F1A] truncate">{user?.name}</p>
                      <p className="text-xs text-[#72857D] truncate">{user?.email}</p>
                      {role && (
                        <span className="inline-block mt-1.5 px-2 py-0.5 rounded bg-[#EFF2EC] text-[#134E3A] text-[10px] font-bold uppercase tracking-wider">
                          {ROLE_LABELS[role] || role}
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5 text-sm">
                      <Link
                        to={dashboardPath}
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#4A5D55] hover:bg-[#EFF2EC] hover:text-[#0F1F1A] transition-colors"
                      >
                        {role === 'PROVIDER' ? (
                          <Layers className="w-4 h-4 text-[#134E3A]" />
                        ) : role === 'ADMIN' ? (
                          <Shield className="w-4 h-4 text-[#134E3A]" />
                        ) : (
                          <Zap className="w-4 h-4 text-[#134E3A]" />
                        )}
                        Dashboard
                      </Link>
                      <Link
                        to="/profile"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#4A5D55] hover:bg-[#EFF2EC] hover:text-[#0F1F1A] transition-colors"
                      >
                        <Settings className="w-4 h-4 text-[#72857D]" />
                        Profile &amp; settings
                      </Link>
                    </div>

                    <div className="border-t border-[#E2E7DF] mt-1 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setProfileDropdownOpen(false);
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Mobile menu hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="p-2 text-[#4A5D55] hover:bg-[#EFF2EC] rounded-lg md:hidden"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E7DF] bg-[#F7F8F5] px-4 pt-3 pb-6">
          <div className="flex flex-col gap-1 text-sm">
            <Link
              to="/search"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg font-semibold text-[#0F1F1A] hover:bg-[#EFF2EC]"
            >
              <Compass className="w-4 h-4 text-[#134E3A]" />
              Explore Solar
            </Link>

            {isAuthenticated && role === 'CUSTOMER' && (
              <>
                <Link
                  to="/customer/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  My Energy Hub
                </Link>
                <Link
                  to="/customer/subscriptions"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  Subscriptions
                </Link>
                <Link
                  to="/customer/favorites"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  Saved Solar
                </Link>
              </>
            )}
            {isAuthenticated && role === 'PROVIDER' && (
              <>
                <Link
                  to="/provider/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  Provider Hub
                </Link>
                <Link
                  to="/provider/listings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  My Arrays
                </Link>
                <Link
                  to="/provider/create"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  List Solar Array
                </Link>
              </>
            )}
            {isAuthenticated && role === 'ADMIN' && (
              <>
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  Operations Center
                </Link>
                <Link
                  to="/admin/users"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  Users
                </Link>
                <Link
                  to="/admin/listings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  Listings
                </Link>
              </>
            )}
            {isAuthenticated && (
              <>
                <Link
                  to="/customer/messages"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  Messages
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  Profile &amp; settings
                </Link>
              </>
            )}
            {!isAuthenticated && (
              <>
                <a
                  href="/#how-it-works"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  How It Works
                </a>
                <a
                  href="/#plans"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg font-medium text-[#4A5D55] hover:bg-[#EFF2EC]"
                >
                  Plans
                </a>
                <div className="pt-2 mt-2 border-t border-[#E2E7DF] flex flex-col gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 rounded-lg font-semibold text-[#0F1F1A] bg-white border border-[#CBD4C7] text-center"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-2.5 rounded-lg bg-[#0B2B22] text-white text-center font-semibold"
                  >
                    Get started
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
