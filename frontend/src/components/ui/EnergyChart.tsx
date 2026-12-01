import React from 'react';

interface BarDatum {
  label: string;
  value: number;
  sublabel?: string;
  color?: string;
}

export const BarChart: React.FC<{
  data: BarDatum[];
  unit?: string;
  height?: number;
  emptyText?: string;
}> = ({ data, unit = '', height = 160, emptyText = 'No data available yet' }) => {
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-xs text-[#72857D] bg-[#F7F8F5] rounded-lg border border-dashed border-[#E2E7DF]"
        style={{ height }}
      >
        {emptyText}
      </div>
    );
  }

  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="w-full">
      <div className="flex items-end gap-3 pt-4" style={{ height }}>
        {data.map((item, idx) => {
          const pct = Math.max(6, Math.round((item.value / max) * 100));
          return (
            <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group min-w-0">
              <span className="text-[11px] font-semibold text-[#0F1F1A] tabular-nums mb-1.5 opacity-80 group-hover:opacity-100 truncate max-w-full">
                {unit}
                {item.value.toLocaleString('en-BD')}
              </span>
              <div className="w-full max-w-[44px] flex-1 flex items-end">
                <div
                  className="w-full rounded-t-md transition-all duration-300"
                  style={{
                    height: `${pct}%`,
                    backgroundColor: item.color || '#134E3A',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-start gap-3 border-t border-[#E2E7DF] pt-2 mt-1">
        {data.map((item, idx) => (
          <div key={idx} className="flex-1 text-center min-w-0">
            <p className="text-[11px] font-medium text-[#4A5D55] truncate">{item.label}</p>
            {item.sublabel && (
              <p className="text-[10px] text-[#72857D] truncate">{item.sublabel}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

export const DonutChart: React.FC<{
  segments: DonutSegment[];
  centerLabel: string;
  centerValue: string | number;
}> = ({ segments, centerLabel, centerValue }) => {
  const total = segments.reduce((acc, s) => acc + s.value, 0);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-32 h-32 shrink-0">
        <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke="#EFF2EC"
            strokeWidth="12"
          />
          {total > 0 &&
            segments.map((seg, i) => {
              const fraction = seg.value / total;
              const dash = fraction * circumference;
              const offset = -cumulative * circumference;
              cumulative += fraction;
              return (
                <circle
                  key={i}
                  cx="55"
                  cy="55"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="12"
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-lg font-bold text-[#0F1F1A] tabular-nums leading-none">
            {centerValue}
          </span>
          <span className="text-[10px] font-medium text-[#72857D] mt-1">{centerLabel}</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {segments.map((seg, i) => {
          const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div key={i} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="text-[#4A5D55] truncate">{seg.label}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0 tabular-nums">
                <span className="font-semibold text-[#0F1F1A]">{seg.value}</span>
                <span className="text-[#72857D] w-9 text-right">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CapacityBar: React.FC<{
  used: number;
  total: number;
  label?: string;
  unit?: string;
}> = ({ used, total, label, unit = 'kWh' }) => {
  const safeTotal = Math.max(total, 1);
  const pct = Math.min(100, Math.round((used / safeTotal) * 100));

  return (
    <div>
      {(label || unit) && (
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-medium text-[#4A5D55]">{label}</span>
          <span className="font-semibold text-[#0F1F1A] tabular-nums">
            {used.toLocaleString('en-BD')} / {total.toLocaleString('en-BD')} {unit} ({pct}%)
          </span>
        </div>
      )}
      <div className="w-full h-2.5 bg-[#EFF2EC] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#134E3A] rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
