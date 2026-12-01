import React from 'react';
import { SystemType } from '../../types/solar';
import { RotateCcw, ShieldCheck, Zap, Star, BatteryCharging, ArrowLeftRight, Activity, Share2 } from 'lucide-react';

export interface FilterState {
  solarType?: SystemType | '';
  systemType?: SystemType | '';
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  features: string[];
}

interface FilterPanelProps {
  filters: FilterState;
  onChange: (updated: FilterState) => void;
  onReset: () => void;
  className?: string;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onChange,
  onReset,
  className = ''
}) => {
  const SYSTEM_TYPES: { value: SystemType; label: string }[] = [
    { value: 'ROOFTOP', label: 'Rooftop solar' },
    { value: 'GROUND_MOUNT', label: 'Ground mount' },
    { value: 'COMMUNITY', label: 'Community solar' }
  ];

  const FEATURE_OPTIONS = [
    { id: 'batteryStorage', label: 'Battery storage', icon: BatteryCharging },
    { id: 'netMetering', label: 'Net metering', icon: ArrowLeftRight },
    { id: 'evCharging', label: 'EV charger ready', icon: Zap },
    { id: 'remoteMonitoring', label: 'Remote monitoring', icon: Activity },
    { id: 'gridExport', label: 'Grid export', icon: Share2 },
    { id: 'maintenance', label: 'Maintenance included', icon: ShieldCheck }
  ];

  const toggleFeature = (id: string) => {
    const next = filters.features.includes(id)
      ? filters.features.filter((a) => a !== id)
      : [...filters.features, id];
    onChange({ ...filters, features: next });
  };

  const currentSystemType = filters.systemType || filters.solarType || '';

  const sectionLabel = 'text-xs font-medium text-amber-400 block mb-2';

  return (
    <div className={`bg-[#0B2B22] text-white rounded-2xl border border-[#1E6B52] p-4 lg:p-5 space-y-5 lg:space-y-6 ss-grid-bg-dark ${className}`}>
      <div className="flex items-center justify-between pb-3 border-b border-[#1E6B52]">
        <h3 className="font-semibold text-white text-sm">Filters</h3>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-[#B8C7BF] hover:text-white flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {/* Energy Rate Range */}
      <div>
        <label className={sectionLabel}>
          Energy rate (৳/kWh)
        </label>
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-[#134E3A]/60 border border-[#1E6B52] rounded-lg px-3 py-2">
            <span className="text-[11px] text-[#B8C7BF] block font-medium">Min</span>
            <input
              type="number"
              min={1}
              max={25}
              placeholder="3"
              value={filters.minPrice ?? ''}
              onChange={(e) =>
                onChange({ ...filters, minPrice: e.target.value ? Number(e.target.value) : undefined })
              }
              className="w-full text-sm font-medium text-white bg-transparent focus:outline-none tabular-nums placeholder:text-[#B8C7BF]"
            />
          </div>
          <span className="text-[#B8C7BF] text-xs">–</span>
          <div className="flex-1 bg-[#134E3A]/60 border border-[#1E6B52] rounded-lg px-3 py-2">
            <span className="text-[11px] text-[#B8C7BF] block font-medium">Max</span>
            <input
              type="number"
              min={2}
              max={50}
              placeholder="15"
              value={filters.maxPrice ?? ''}
              onChange={(e) =>
                onChange({ ...filters, maxPrice: e.target.value ? Number(e.target.value) : undefined })
              }
              className="w-full text-sm font-medium text-white bg-transparent focus:outline-none tabular-nums placeholder:text-[#B8C7BF]"
            />
          </div>
        </div>
      </div>

      {/* Solar System Type */}
      <div>
        <label className={sectionLabel}>
          Installation type
        </label>
        <div className="space-y-1.5">
          <label className="flex items-center gap-2.5 text-sm text-emerald-50 cursor-pointer hover:text-white transition-colors">
            <input
              type="radio"
              name="systemType"
              checked={!currentSystemType}
              onChange={() => onChange({ ...filters, systemType: '', solarType: '' })}
              className="accent-amber-500"
            />
            <span>All system types</span>
          </label>
          {SYSTEM_TYPES.map((type) => (
            <label
              key={type.value}
              className="flex items-center gap-2.5 text-sm text-emerald-50 cursor-pointer hover:text-white transition-colors"
            >
              <input
                type="radio"
                name="systemType"
                checked={currentSystemType === type.value}
                onChange={() => onChange({ ...filters, systemType: type.value, solarType: type.value })}
                className="accent-amber-500"
              />
              <span>{type.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Solar Features */}
      <div>
        <label className={sectionLabel}>
          Features
        </label>
        <div className="space-y-2">
          {FEATURE_OPTIONS.map((feature) => {
            const isChecked = filters.features.includes(feature.id);
            const Icon = feature.icon;
            return (
              <label
                key={feature.id}
                className="flex items-center gap-2.5 text-sm text-emerald-50 cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleFeature(feature.id)}
                  className="w-4 h-4 rounded border-[#1E6B52] accent-amber-500"
                />
                <span className="flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 text-amber-400" />
                  <span>{feature.label}</span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Minimum Rating */}
      <div>
        <label className={sectionLabel}>
          Minimum rating
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Any', value: undefined },
            { label: '4.0+', value: 4.0 },
            { label: '4.7+', value: 4.7 }
          ].map((r) => (
            <button
              key={r.label}
              type="button"
              onClick={() => onChange({ ...filters, rating: r.value })}
              className={`py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1 border ${filters.rating === r.value
                  ? 'bg-amber-500 text-[#0B2B22] border-amber-500'
                  : 'bg-[#134E3A]/60 text-emerald-50 border-[#1E6B52] hover:bg-[#1E6B52]'
                }`}
            >
              {r.value && <Star className="w-3 h-3 fill-current" />}
              <span>{r.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
