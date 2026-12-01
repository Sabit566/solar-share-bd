import React from 'react';

export type BadgeVariant = 'active' | 'pending' | 'warning' | 'danger' | 'neutral' | 'forest' | 'solar';

interface BadgeProps {
  variant?: BadgeVariant;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  forest: 'bg-[#EFF2EC] text-[#134E3A] border-[#CBD4C7]',
  solar: 'bg-amber-50 text-amber-800 border-amber-200',
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  warning: 'bg-orange-50 text-orange-800 border-orange-200',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  neutral: 'bg-[#F7F8F5] text-[#4A5D55] border-[#E2E7DF]',
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  active: 'bg-emerald-500',
  forest: 'bg-[#134E3A]',
  solar: 'bg-amber-500',
  pending: 'bg-amber-500',
  warning: 'bg-orange-500',
  danger: 'bg-rose-500',
  neutral: 'bg-[#72857D]',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  dot = false,
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${BADGE_CLASSES[variant]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${DOT_CLASSES[variant]}`} />}
      {children}
    </span>
  );
};
