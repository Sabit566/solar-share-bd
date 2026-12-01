import React from 'react';
import { ProfilePage } from '../shared/ProfilePage';

/**
 * ProfileSettingsPage delegates directly to ProfilePage (which includes DashboardLayout).
 */
export const ProfileSettingsPage: React.FC = () => {
  return <ProfilePage />;
};
