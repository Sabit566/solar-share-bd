import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <div
      className={`bg-white border border-dashed border-[#CBD4C7] rounded-xl p-10 text-center flex flex-col items-center justify-center ${className}`}
    >
      {icon && (
        <div className="w-11 h-11 rounded-xl bg-[#EFF2EC] text-[#134E3A] flex items-center justify-center mb-3.5">
          {icon}
        </div>
      )}
      <h3 className="text-sm font-semibold text-[#0F1F1A]">{title}</h3>
      {description && (
        <p className="text-xs text-[#4A5D55] mt-1 max-w-sm leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};
