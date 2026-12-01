import React, { useState } from 'react';
import { QrCode, Copy, Check, Navigation, Download, Sun } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface QRDisplayProps {
  subscriptionId: string;
  verificationCode: string;
  qrData?: string;
  listingTitle?: string;
  listingAddress?: string;
  latitude?: number;
  longitude?: number;
  startTime?: string;
}

export const QRDisplay: React.FC<QRDisplayProps> = ({
  subscriptionId,
  verificationCode,
  listingTitle,
  listingAddress,
  latitude = 23.8103,
  longitude = 90.4125
}) => {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(verificationCode);
    setCopied(true);
    showToast('Verification PIN copied to clipboard', 'success');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenNavigation = () => {
    const destination = listingAddress
      ? encodeURIComponent(listingAddress)
      : `${latitude},${longitude}`;
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${destination}`;
    window.open(mapsUrl, '_blank');
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E2E7DF] max-w-sm mx-auto text-center flex flex-col items-center p-6">
      {/* Brand Header inside pass */}
      <div className="flex items-center gap-2 mb-5">
        <div className="w-7 h-7 rounded-lg bg-[#0B2B22] text-amber-400 flex items-center justify-center">
          <Sun className="w-4 h-4" strokeWidth={2} />
        </div>
        <span className="text-sm font-bold text-[#0F1F1A]">
          SolarShare Verification Pass
        </span>
      </div>

      {/* SVG QR Code Pattern Container */}
      <div className="relative p-4 bg-[#F7F8F5] border border-[#E2E7DF] rounded-xl mb-4 flex flex-col items-center">
        <svg viewBox="0 0 160 160" className="w-44 h-44" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="10" width="40" height="40" rx="6" fill="#0B2B22" />
          <rect x="18" y="18" width="24" height="24" rx="4" fill="#ffffff" />
          <rect x="24" y="24" width="12" height="12" rx="2" fill="#0B2B22" />

          <rect x="110" y="10" width="40" height="40" rx="6" fill="#0B2B22" />
          <rect x="118" y="18" width="24" height="24" rx="4" fill="#ffffff" />
          <rect x="124" y="24" width="12" height="12" rx="2" fill="#0B2B22" />

          <rect x="10" y="110" width="40" height="40" rx="6" fill="#0B2B22" />
          <rect x="18" y="118" width="24" height="24" rx="4" fill="#ffffff" />
          <rect x="24" y="124" width="12" height="12" rx="2" fill="#0B2B22" />

          <rect x="60" y="20" width="8" height="8" fill="#D97706" />
          <rect x="75" y="20" width="8" height="8" fill="#0B2B22" />
          <rect x="90" y="20" width="8" height="8" fill="#0B2B22" />
          <rect x="60" y="35" width="8" height="8" fill="#0B2B22" />
          <rect x="75" y="45" width="8" height="8" fill="#D97706" />
          <rect x="90" y="35" width="8" height="8" fill="#0B2B22" />

          <rect x="20" y="65" width="8" height="8" fill="#0B2B22" />
          <rect x="35" y="65" width="8" height="8" fill="#0B2B22" />
          <rect x="20" y="80" width="8" height="8" fill="#D97706" />
          <rect x="35" y="90" width="8" height="8" fill="#0B2B22" />

          <rect x="60" y="60" width="12" height="12" rx="2" fill="#0B2B22" />
          <rect x="76" y="60" width="10" height="10" rx="2" fill="#D97706" />
          <rect x="90" y="60" width="10" height="10" rx="2" fill="#0B2B22" />
          <rect x="60" y="76" width="10" height="10" rx="2" fill="#D97706" />
          <rect x="76" y="76" width="10" height="10" rx="2" fill="#0B2B22" />
          <rect x="90" y="76" width="10" height="10" rx="2" fill="#D97706" />
          <rect x="60" y="90" width="10" height="10" rx="2" fill="#0B2B22" />
          <rect x="76" y="90" width="10" height="10" rx="2" fill="#0B2B22" />
          <rect x="90" y="90" width="10" height="10" rx="2" fill="#0B2B22" />

          <rect x="110" y="65" width="8" height="8" fill="#0B2B22" />
          <rect x="125" y="65" width="8" height="8" fill="#D97706" />
          <rect x="140" y="80" width="8" height="8" fill="#0B2B22" />
          <rect x="125" y="90" width="8" height="8" fill="#0B2B22" />

          <rect x="60" y="110" width="8" height="8" fill="#D97706" />
          <rect x="75" y="110" width="8" height="8" fill="#0B2B22" />
          <rect x="90" y="125" width="8" height="8" fill="#0B2B22" />
          <rect x="60" y="135" width="8" height="8" fill="#0B2B22" />
          <rect x="75" y="135" width="8" height="8" fill="#D97706" />
          <rect x="90" y="140" width="8" height="8" fill="#0B2B22" />

          <rect x="110" y="110" width="10" height="10" rx="2" fill="#0B2B22" />
          <rect x="125" y="110" width="8" height="8" fill="#D97706" />
          <rect x="140" y="125" width="8" height="8" fill="#0B2B22" />
          <rect x="110" y="135" width="8" height="8" fill="#0B2B22" />
          <rect x="125" y="135" width="10" height="10" rx="2" fill="#D97706" />
          <rect x="140" y="140" width="8" height="8" fill="#0B2B22" />
        </svg>

        <span className="mt-2 text-xs font-medium text-[#4A5D55] flex items-center gap-1">
          <QrCode className="w-3.5 h-3.5 text-[#134E3A]" />
          Verified Energy Allocation
        </span>
      </div>

      {/* Human Readable Verification Code */}
      <div className="w-full bg-[#F7F8F5] border border-[#E2E7DF] rounded-xl px-4 py-3 mb-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#72857D] block">
          Subscription Verification PIN
        </span>
        <div className="flex items-center justify-center gap-2 mt-1">
          <span className="text-xl font-bold text-[#0F1F1A] tracking-[0.2em] font-mono tabular-nums">
            {verificationCode}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="p-1 text-[#72857D] hover:text-[#0F1F1A] transition-colors rounded"
            title="Copy verification PIN"
          >
            {copied ? <Check className="w-4 h-4 text-[#134E3A]" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Summary Info */}
      <div className="text-xs text-[#4A5D55] space-y-1 mb-5">
        <p className="font-bold text-[#0F1F1A] line-clamp-1">{listingTitle}</p>
        <p className="text-[11px] line-clamp-1">{listingAddress}</p>
        <p className="text-[11px] text-[#72857D] font-mono">Ref: {subscriptionId}</p>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2 w-full">
        <button
          type="button"
          onClick={handleOpenNavigation}
          className="btn btn-primary btn-sm"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Array Map</span>
        </button>

        <button
          type="button"
          onClick={() => showToast('Verification pass saved', 'success')}
          className="btn btn-secondary btn-sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Save Pass</span>
        </button>
      </div>
    </div>
  );
};
