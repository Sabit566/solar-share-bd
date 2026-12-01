import React from 'react';
import { DashboardSidebar } from './DashboardSidebar';

interface DashboardLayoutProps {
  type: 'customer' | 'provider' | 'admin';
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  type,
  title,
  subtitle,
  action,
  children
}) => {
  return (
    <div className="min-h-screen py-6 sm:py-8 bg-[#F7F8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row gap-6 lg:gap-8 items-start">
          {/* Left Sidebar */}
          <div className="w-full md:w-64 shrink-0 md:sticky md:top-24">
            <DashboardSidebar type={type} />
          </div>

          {/* Main Dashboard Content */}
          <div className="flex-1 w-full min-w-0">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-6 border-b border-[#E2E7DF]">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#0F1F1A]">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-sm text-[#4A5D55] mt-1 leading-relaxed">{subtitle}</p>
                )}
              </div>
              {action && <div className="shrink-0">{action}</div>}
            </div>

            {/* Page Content */}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
