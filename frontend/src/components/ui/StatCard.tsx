import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: React.ReactNode;
  icon?: React.ReactNode;
  accent?: 'forest' | 'emerald' | 'solar' | 'neutral';
  className?: string;
}

const ACCENT_BORDER: Record<NonNullable<StatCardProps['accent']>, string> = {
  forest: 'border-t-[#0B2B22]',
  emerald: 'border-t-emerald-600',
  solar: 'border-t-amber-500',
  neutral: 'border-t-[#CBD4C7]',
};

const ICON_BG: Record<NonNullable<StatCardProps['accent']>, string> = {
  forest: 'bg-[#EFF2EC] text-[#134E3A]',
  emerald: 'bg-emerald-50 text-emerald-700',
  solar: 'bg-amber-50 text-amber-700',
  neutral: 'bg-[#F7F8F5] text-[#4A5D55]',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon,
  accent = 'forest',
  className = '',
}) => {
  return (
    <div
      className={`bg-white border border-[#E2E7DF] border-t-2 ${ACCENT_BORDER[accent]} rounded-xl p-5 flex flex-col justify-between ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#72857D]">
          {label}
        </span>
        {icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${ICON_BG[accent]}`}>
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3">
        <p className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#0F1F1A] tabular-nums leading-none">
          {value}
        </p>
        {subtext && (
          <div className="mt-2 text-xs text-[#4A5D55] leading-snug">{subtext}</div>
        )}
      </div>
    </div>
  );
};
