import React from 'react';
import { SolarListing } from '../../types/solar';
import { Info, ShieldCheck } from 'lucide-react';

interface SubscriptionSummaryProps {
  listing: SolarListing;
  date: string;
  startTime: string;
  endTime: string;
  durationHours: number;
}

export const SubscriptionSummary: React.FC<SubscriptionSummaryProps> = ({
  listing,
  date,
  startTime,
  endTime,
  durationHours
}) => {
  const baseAmount = listing.pricePerKwh * durationHours;
  const platformFee = Math.round(baseAmount * 0.1);
  const tax = 0;
  const totalAmount = baseAmount + platformFee + tax;

  const policyText = {
    FLEXIBLE: 'Free cancellation up to 1 hour before scheduled reservation start.',
    MODERATE: 'Full refund up to 24 hours before start time. 50% refund thereafter.',
    STRICT: '50% refund up to 48 hours before reservation start.'
  }[listing.cancellationPolicy || 'MODERATE'];

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
      <h3 className="text-sm font-semibold text-stone-900 border-b border-stone-100 pb-3">
        Price breakdown
      </h3>

      {/* Listing Mini Card */}
      <div className="flex gap-3 pb-3 border-b border-stone-100">
        <img
          src={listing.photos[0]}
          alt={listing.title}
          className="w-16 h-16 rounded-xl object-cover shrink-0"
        />
        <div className="min-w-0">
          <h4 className="text-xs font-semibold text-stone-900 line-clamp-1">{listing.title}</h4>
          <p className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">{listing.address}</p>
          <div className="mt-1 flex items-center gap-2 text-[11px] font-medium text-stone-500">
            <span>{listing.systemType.replace(/_/g, ' ')}</span>
            <span>·</span>
            <span className="tabular-nums">৳{listing.pricePerKwh}/hr</span>
          </div>
        </div>
      </div>

      {/* Reservation Times */}
      <div className="text-xs space-y-1.5 pb-3 border-b border-stone-100">
        <div className="flex justify-between text-stone-600">
          <span>Date</span>
          <span className="font-medium text-stone-900 tabular-nums">
            {new Date(date).toLocaleDateString('en-BD', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </span>
        </div>
        <div className="flex justify-between text-stone-600">
          <span>Time slot</span>
          <span className="font-medium text-stone-900 tabular-nums">
            {startTime} – {endTime} ({durationHours} {durationHours === 1 ? 'hr' : 'hrs'})
          </span>
        </div>
      </div>

      {/* Financial Line Items */}
      <div className="space-y-2 text-xs">
        <div className="flex justify-between text-stone-600">
          <span>
            Solar fee (৳{listing.pricePerKwh} × {durationHours} {durationHours === 1 ? 'hr' : 'hrs'})
          </span>
          <span className="font-medium text-stone-900 tabular-nums">৳{baseAmount}</span>
        </div>

        <div className="flex justify-between text-stone-600">
          <span>Platform service fee (10%)</span>
          <span className="font-medium text-stone-900 tabular-nums">৳{platformFee}</span>
        </div>

        <div className="flex justify-between text-stone-600">
          <span>GST / taxes</span>
          <span className="font-medium text-emerald-700">৳0 (waived)</span>
        </div>

        <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline">
          <span className="text-sm font-semibold text-stone-900">Total payable</span>
          <span className="text-xl font-semibold text-stone-900 tabular-nums">৳{totalAmount}</span>
        </div>
      </div>

      {/* Cancellation policy note */}
      <div className="pt-2">
        <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-start gap-2 text-xs text-stone-600">
          <Info className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-medium text-stone-800 block text-[11px]">
              {listing.cancellationPolicy} policy
            </span>
            <span>{policyText}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200/70 px-3 py-2.5 rounded-xl">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>Subscription slot locked on payment</span>
      </div>
    </div>
  );
};
