import React from 'react';

interface PriceDisplayProps {
  pricePerKwh: number;
  monthlyPrice?: number;
  size?: 'sm' | 'md' | 'lg';
  period?: 'hr' | 'day' | 'both';
}

export const PriceDisplay: React.FC<PriceDisplayProps> = ({
  pricePerKwh,
  monthlyPrice,
  size = 'md',
  period = 'both'
}) => {
  if (size === 'sm') {
    return (
      <div className="flex items-baseline gap-1">
        <span className="text-sm font-medium text-stone-900 tabular-nums">৳{pricePerKwh}</span>
        <span className="text-xs text-stone-500">/kWh</span>
      </div>
    );
  }

  if (size === 'lg') {
    return (
      <div className="flex flex-col">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-medium text-stone-900 tabular-nums">৳{pricePerKwh}</span>
          <span className="text-sm font-normal text-stone-500">/ kWh</span>
        </div>
        {monthlyPrice && (
          <span className="text-xs text-stone-500 mt-0.5 tabular-nums">
            or ৳{monthlyPrice}/mo
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-baseline gap-2">
      <div className="flex items-baseline gap-1">
        <span className="text-[15px] font-medium text-stone-900 tabular-nums">৳{pricePerKwh}</span>
        <span className="text-xs text-stone-500">/kWh</span>
      </div>
      {period === 'both' && monthlyPrice && (
        <span className="text-xs text-stone-400 tabular-nums">
          · ৳{monthlyPrice}/mo
        </span>
      )}
    </div>
  );
};
