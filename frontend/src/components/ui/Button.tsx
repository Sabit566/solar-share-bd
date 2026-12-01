import React from 'react';

export type ButtonVariant = 'primary' | 'forest' | 'accent' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-[#0B2B22] text-white hover:bg-[#134E3A] border border-transparent',
  forest: 'bg-[#134E3A] text-white hover:bg-[#0B2B22] border border-transparent',
  accent: 'bg-amber-500 text-[#0F1F1A] hover:bg-amber-600 hover:text-white border border-transparent',
  secondary: 'bg-white text-[#0F1F1A] border border-[#CBD4C7] hover:bg-[#EFF2EC]',
  ghost: 'bg-transparent text-[#4A5D55] hover:bg-[#EFF2EC] hover:text-[#0F1F1A] border border-transparent',
  danger: 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-[10px] gap-2',
  lg: 'h-11 px-6 text-sm rounded-[10px] gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}) => {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#134E3A] focus-visible:ring-offset-2 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
      ) : (
        icon && <span className="shrink-0">{icon}</span>
      )}
      {children}
    </button>
  );
};
