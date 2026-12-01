import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/admin';
import { User, UserRole } from '../../types/user';
import { useAuth } from '../../context/AuthContext';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../../components/ui/Badge';
import {
  Users,
  Search,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Filter
} from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('ALL');
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    adminApi
      .getUsers()
      .then(setUsers)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'ALL' || u.role === filterRole;
    return matchSearch && matchRole;
  });

  const handleStatusChange = async (
    userId: string,
    name: string,
    nextStatus: 'ACTIVE' | 'SUSPENDED'
  ) => {
    setUpdatingUserId(userId);
    try {
      const updated = await adminApi.updateUserStatus(userId, nextStatus);
      setUsers((prev) =>
        prev.map((u) => (u.userId === userId ? { ...u, ...updated, status: updated.status } : u))
      );
      showToast(
        nextStatus === 'SUSPENDED' ? `${name} has been suspended` : `${name} has been activated`,
        nextStatus === 'SUSPENDED' ? 'info' : 'success'
      );
    } catch (err: any) {
      showToast(err?.message || 'Failed to update user status', 'error');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleRoleChange = async (userId: string, name: string, nextRole: UserRole) => {
    setUpdatingUserId(userId);
    try {
      const updated = await adminApi.updateUserRole(userId, nextRole);
      setUsers((prev) =>
        prev.map((u) => (u.userId === userId ? { ...u, ...updated, role: updated.role } : u))
      );
      showToast(`${name}'s role updated to ${nextRole}`, 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to update user role', 'error');
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <DashboardLayout
      type="admin"
      title="User Management"
      subtitle="View and filter all platform accounts — subscribers, solar providers, and administrators."
    >
      <div className="space-y-5">
        {/* Filters */}
        <div className="bg-white rounded-xl border border-[#E2E7DF] p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72857D]" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="ss-input !pl-9 !py-2"
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <Filter className="w-4 h-4 text-[#72857D] shrink-0 mr-1" />
              {['ALL', 'CUSTOMER', 'PROVIDER', 'ADMIN'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setFilterRole(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
                    filterRole === r
                      ? 'bg-[#0B2B22] text-white'
                      : 'bg-[#F7F8F5] text-[#4A5D55] hover:bg-[#EFF2EC]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-[#E2E7DF] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E7DF] flex items-center justify-between">
            <h3 className="font-bold text-[#0F1F1A] text-sm flex items-center gap-2">
              <Users className="w-4 h-4 text-[#134E3A]" />
              All Users ({filtered.length})
            </h3>
          </div>

          {loading ? (
            <div className="p-6 space-y-3 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-14 bg-[#F7F8F5] rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E7DF] bg-[#F7F8F5] text-[#4A5D55] uppercase text-[11px] tracking-wider">
                    <th className="px-6 py-3 font-bold">User</th>
                    <th className="px-6 py-3 font-bold">Role</th>
                    <th className="px-6 py-3 font-bold">Status</th>
                    <th className="px-6 py-3 font-bold">Joined</th>
                    <th className="px-6 py-3 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E7DF]">
                  {filtered.map((user) => {
                    const isSelf = currentUser?.userId === user.userId;
                    const isUpdating = updatingUserId === user.userId;

                    return (
                    <tr key={user.userId} className="hover:bg-[#F7F8F5] transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#EFF2EC] overflow-hidden shrink-0 flex items-center justify-center text-[#134E3A] font-bold">
                            {user.profileImage ? (
                              <img
                                src={user.profileImage}
                                alt={user.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              user.name.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-[#0F1F1A]">{user.name}</p>
                            <p className="text-[#4A5D55]">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          aria-label={`Change role for ${user.name}`}
                          value={user.role}
                          disabled={isSelf || isUpdating}
                          title={isSelf ? 'You cannot change your own role' : 'Change user role'}
                          onChange={(e) =>
                            handleRoleChange(user.userId, user.name, e.target.value as UserRole)
                          }
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#134E3A]/30 disabled:opacity-60 disabled:cursor-not-allowed ${
                            user.role === 'PROVIDER'
                              ? 'bg-emerald-50 border-emerald-200 text-[#134E3A]'
                              : user.role === 'ADMIN'
                              ? 'bg-amber-50 border-amber-200 text-amber-800'
                              : 'bg-[#F7F8F5] border-[#CBD4C7] text-[#4A5D55]'
                          }`}
                        >
                          <option value="CUSTOMER">CUSTOMER</option>
                          <option value="PROVIDER">PROVIDER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <Badge
                          variant={
                            (user as any).status === 'SUSPENDED' ? 'danger' : 'active'
                          }
                          dot
                        >
                          {(user as any).status || 'ACTIVE'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-[#4A5D55] tabular-nums">
                        {new Date(user.createdAt).toLocaleDateString('en-BD', {
                          month: 'short',
                          day: 'numeric',
                          year: '2-digit'
                        })}
                      </td>
                      <td className="px-6 py-4">
                        {(user as any).status !== 'SUSPENDED' ? (
                          <button
                            type="button"
                            disabled={isSelf || isUpdating}
                            title={isSelf ? 'You cannot suspend your own account' : 'Suspend user'}
                            onClick={() => handleStatusChange(user.userId, user.name, 'SUSPENDED')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <XCircle className="w-3 h-3" />
                            Suspend
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleStatusChange(user.userId, user.name, 'ACTIVE')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            Activate
                          </button>
                        )}
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>

              {filtered.length === 0 && (
                <div className="p-12 text-center text-[#72857D] text-xs">
                  <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-[#CBD4C7]" />
                  No users matching your search or filter.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};
