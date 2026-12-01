import React, { useState, useRef } from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authApi } from '../../api/auth';
import { ApiError } from '../../api/client';
import { Badge } from '../../components/ui/Badge';
import {
  User as UserIcon,
  Mail,
  Phone,
  Shield,
  Camera,
  Save,
  Key,
  Bell
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, role, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please choose an image file', 'error');
      return;
    }

    setUploadingPhoto(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const maxSize = 400;
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) return reject(new Error('Canvas unavailable'));
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => reject(new Error('Could not read image'));
        img.src = URL.createObjectURL(file);
      });

      await authApi.updateProfile({ profileImage: dataUrl });
      await refreshUser();
      showToast('Profile photo updated', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to upload photo', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await authApi.updateProfile({ name: name.trim(), phone: phone.trim() || undefined });
      await refreshUser();
      showToast('Profile updated successfully', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 8) {
      showToast('New password must be at least 8 characters', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    setChangingPassword(true);
    try {
      await authApi.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated successfully', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to change password', 'error');
    } finally {
      setChangingPassword(false);
    }
  };

  const dashboardType = role === 'PROVIDER' ? 'provider' : role === 'ADMIN' ? 'admin' : 'customer';

  return (
    <DashboardLayout
      type={dashboardType}
      title="Account Settings"
      subtitle="Manage your personal information, security credentials, and alert preferences."
    >
      <div className="space-y-6 max-w-2xl">
        {/* Personal Info */}
        <div className="bg-white rounded-xl border border-[#E2E7DF] p-6">
          <h3 className="font-bold text-[#0F1F1A] text-sm mb-5 flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-[#134E3A]" />
            Personal Information
          </h3>

          <div className="flex items-start gap-5 mb-6">
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#E2E7DF] bg-[#EFF2EC] flex items-center justify-center">
                {user?.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt={user?.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-bold text-[#134E3A]">
                    {(user?.name || '?').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoSelected}
              />
              <button
                type="button"
                title={uploadingPhoto ? 'Uploading...' : 'Change photo'}
                disabled={uploadingPhoto}
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-lg bg-[#0B2B22] text-white flex items-center justify-center shadow-sm hover:bg-[#134E3A] disabled:opacity-50 transition"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <div>
              <h4 className="font-bold text-[#0F1F1A] text-base">{user?.name}</h4>
              <p className="text-xs text-[#4A5D55]">{user?.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant={role === 'PROVIDER' ? 'forest' : role === 'ADMIN' ? 'solar' : 'active'}>
                  {role}
                </Badge>
                <span className="text-[11px] text-[#72857D]">
                  Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-BD') : '—'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="ss-label">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72857D]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="ss-input !pl-10"
                />
              </div>
            </div>

            <div>
              <label className="ss-label">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72857D]" />
                <input
                  type="email"
                  value={user?.email || ''}
                  readOnly
                  className="ss-input !pl-10 !bg-[#F7F8F5] !text-[#72857D] cursor-not-allowed"
                />
              </div>
              <p className="text-[11px] text-[#72857D] mt-1">
                Your email is your sign-in identity and cannot be changed.
              </p>
            </div>

            <div>
              <label className="ss-label">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72857D]" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1XXX-XXXXXX"
                  className="ss-input !pl-10"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn btn-primary btn-sm"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Security */}
        <div className="bg-white rounded-xl border border-[#E2E7DF] p-6">
          <h3 className="font-bold text-[#0F1F1A] text-sm mb-5 flex items-center gap-2">
            <Key className="w-4 h-4 text-[#134E3A]" />
            Security &amp; Password
          </h3>
          <div className="space-y-4">
            <div>
              <label className="ss-label">Current Password</label>
              <input
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="ss-input"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="ss-label">New Password</label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="ss-input"
                />
              </div>
              <div>
                <label className="ss-label">Confirm New Password</label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="ss-input"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleChangePassword}
              disabled={changingPassword || !currentPassword || !newPassword}
              className="btn btn-primary btn-sm"
            >
              <Shield className="w-3.5 h-3.5" />
              {changingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="bg-white rounded-xl border border-[#E2E7DF] p-6">
          <h3 className="font-bold text-[#0F1F1A] text-sm mb-5 flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#134E3A]" />
            Alert Preferences
          </h3>
          <div className="space-y-3.5">
            {[
              { label: 'Subscription confirmations', sub: 'Instant email + in-app', checked: true },
              { label: 'Monthly billing reminders', sub: 'Before each cycle renewal', checked: true },
              { label: 'Payment receipts', sub: 'After each transaction', checked: true }
            ].map((pref) => (
              <div key={pref.label} className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#0F1F1A]">{pref.label}</p>
                  <p className="text-[11px] text-[#4A5D55]">{pref.sub}</p>
                </div>
                <span className="text-[11px] font-semibold text-[#134E3A] bg-[#EFF2EC] px-2.5 py-0.5 rounded-md">
                  Enabled
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
