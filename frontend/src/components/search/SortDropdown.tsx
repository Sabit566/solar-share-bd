import React from 'react';
import { ArrowUpDown } from 'lucide-react';

interface SortDropdownProps {
  value?: 'price' | 'rating' | 'distance';
  onChange: (sort: 'price' | 'rating' | 'distance') => void;
}

export const SortDropdown: React.FC<SortDropdownProps> = ({
  value = 'rating',
  onChange
}) => {
  return (
    <div className="flex items-center gap-2 text-xs text-stone-600 bg-white border border-stone-200 rounded-lg px-3 py-1.5 shadow-sm">
      <ArrowUpDown className="w-3.5 h-3.5 text-stone-400 shrink-0" />
      <span className="text-stone-400">Sort:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as 'price' | 'rating' | 'distance')}
        className="bg-transparent text-stone-800 font-medium focus:outline-none cursor-pointer"
      >
        <option value="rating">Top rated</option>
        <option value="price">Lowest price</option>
        <option value="distance">Nearest first</option>
      </select>
    </div>
  );
};
