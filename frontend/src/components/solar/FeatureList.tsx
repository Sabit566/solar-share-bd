import React from 'react';
import {
  ShieldCheck,
  Sun,
  Zap,
  Clock,
  Check,
  BatteryCharging,
  ArrowLeftRight,
  Activity,
  Share2,
  Wrench
} from 'lucide-react';

interface FeatureListProps {
  features: string[];
  maxDisplay?: number;
  size?: 'sm' | 'md';
}

const AMENITY_MAP: Record<string, { label: string; icon: React.FC<{ className?: string }> }> = {
  batteryStorage: { label: 'Battery storage', icon: BatteryCharging },
  netMetering: { label: 'Net metering', icon: ArrowLeftRight },
  evCharging: { label: 'EV charging', icon: Zap },
  evcharging: { label: 'EV charging', icon: Zap },
  remoteMonitoring: { label: 'Remote monitoring', icon: Activity },
  installation: { label: 'Free installation', icon: Wrench },
  maintenance: { label: 'Maintenance included', icon: ShieldCheck },
  gridExport: { label: 'Grid export', icon: Share2 },
  covered: { label: 'Covered rooftop', icon: Sun },
  cctv: { label: 'Monitored', icon: Activity },
  security: { label: 'Verified system', icon: ShieldCheck },
  lighting: { label: 'High yield', icon: Sun },
  '24x7': { label: 'Continuous output', icon: Clock }
};

export const FeatureList: React.FC<FeatureListProps> = ({
  features,
  maxDisplay,
  size = 'md'
}) => {
  const displayed = maxDisplay ? features.slice(0, maxDisplay) : features;
  const remaining = maxDisplay ? features.length - maxDisplay : 0;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {displayed.map((key) => {
        const item = AMENITY_MAP[key] || AMENITY_MAP[key.toLowerCase()] || {
          label: key,
          icon: Check
        };
        const IconComponent = item.icon;

        return (
          <span
            key={key}
            className={`inline-flex items-center gap-1 rounded-md text-stone-600 bg-stone-100 border border-stone-200/70 ${
              size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
            }`}
          >
            <IconComponent className="w-3 h-3 text-stone-400 shrink-0" />
            <span>{item.label}</span>
          </span>
        );
      })}

      {remaining > 0 && (
        <span className="text-xs text-stone-400 px-1.5 py-0.5">
          +{remaining} more
        </span>
      )}
    </div>
  );
};
