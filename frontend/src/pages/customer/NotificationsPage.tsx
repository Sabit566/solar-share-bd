import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { notificationsApi } from '../../api/notifications';
import { NotificationItem } from '../../types/message';
import { useAuth } from '../../context/AuthContext';
import { Bell, Check, Clock } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { EmptyState } from '../../components/ui/EmptyState';

export const NotificationsPage: React.FC = () => {
  const { role } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const dashboardType = role === 'PROVIDER' ? 'provider' : role === 'ADMIN' ? 'admin' : 'customer';

  const loadNotifs = async () => {
    setLoading(true);
    try {
      const res = await notificationsApi.list();
      setNotifications(res.items);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifs();
  }, []);

  const handleMarkAllRead = async () => {
    await notificationsApi.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read', 'success');
  };

  const handleMarkOne = async (id: string) => {
    await notificationsApi.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.notificationId === id ? { ...n, read: true } : n))
    );
  };

  return (
    <DashboardLayout
      type={dashboardType}
      title="Notification Center"
      subtitle="Alerts for subscription activations, monthly billing, and platform updates."
      action={
        notifications.length > 0 ? (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="btn btn-secondary btn-sm"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Mark all as read</span>
          </button>
        ) : undefined
      }
    >
      {loading ? (
        <div className="bg-white rounded-xl border border-[#E2E7DF] p-6 space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-16 bg-[#F7F8F5] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-5 h-5" />}
          title="No notifications yet"
          description="Subscription confirmations, billing updates, and messages will appear here."
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#E2E7DF] divide-y divide-[#E2E7DF] overflow-hidden">
          {notifications.map((notif) => (
            <div
              key={notif.notificationId}
              onClick={() => handleMarkOne(notif.notificationId)}
              className={`p-5 flex items-start justify-between gap-4 cursor-pointer transition ${
                !notif.read ? 'bg-[#EFF2EC]/50 hover:bg-[#EFF2EC]' : 'hover:bg-[#F7F8F5]'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`p-2.5 rounded-lg shrink-0 ${
                    !notif.read ? 'bg-[#0B2B22] text-amber-400' : 'bg-[#F7F8F5] text-[#72857D]'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#0F1F1A]">{notif.title}</h4>
                  <p className="text-xs text-[#4A5D55] mt-0.5 leading-relaxed">{notif.message}</p>
                  <span className="text-[11px] text-[#72857D] mt-1.5 flex items-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3" />
                    {new Date(notif.createdAt).toLocaleDateString('en-BD', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </div>

              {!notif.read && (
                <span className="w-2.5 h-2.5 rounded-full bg-[#134E3A] shrink-0 mt-2" />
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
