import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, MapPin, Sun, ArrowUpRight } from 'lucide-react';
import { POPULAR_DISTRICTS } from '../../constants/bangladesh';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0B2B22] text-[#B8C7BF] mt-16 border-t border-[#134E3A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[10px] bg-amber-500 text-[#0B2B22] flex items-center justify-center">
                <Sun className="w-5 h-5" strokeWidth={2} />
              </div>
              <div>
                <span className="text-base font-bold text-white tracking-tight block leading-none">
                  SolarShare BD
                </span>
                <span className="text-[11px] text-[#8DA399]">Community Solar Grid</span>
              </div>
            </div>
            <p className="text-sm text-[#9FB3A9] leading-relaxed max-w-sm">
              Connecting rooftop, ground-mount, and community solar producers across Bangladesh
              with subscribers seeking clean, predictable monthly electricity without hardware
              installation.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#134E3A]/60 border border-[#1E6B52] text-xs text-emerald-100">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Verified kWh allocation &amp; transparent monthly billing</span>
            </div>
          </div>

          {/* Popular Districts */}
          <div className="md:col-span-3">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">
              Active Districts
            </h4>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              {POPULAR_DISTRICTS.slice(0, 8).map((loc) => (
                <li key={loc}>
                  <Link
                    to={`/search?area=${encodeURIComponent(loc)}`}
                    className="hover:text-white transition-colors flex items-center gap-1.5 text-xs"
                  >
                    <MapPin className="w-3.5 h-3.5 text-amber-400/80 shrink-0" />
                    <span className="truncate">{loc}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <div className="md:col-span-3">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/search" className="hover:text-white transition-colors inline-flex items-center gap-1">
                  Explore solar arrays <ArrowUpRight className="w-3 h-3 opacity-60" />
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-white transition-colors">
                  Become a solar provider
                </Link>
              </li>
              <li>
                <Link to="/customer/dashboard" className="hover:text-white transition-colors">
                  Customer energy hub
                </Link>
              </li>
              <li>
                <Link to="/provider/dashboard" className="hover:text-white transition-colors">
                  Provider console
                </Link>
              </li>
              <li>
                <Link to="/admin/dashboard" className="hover:text-white transition-colors">
                  Operations center
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Billing */}
          <div className="md:col-span-2">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">
              Standards
            </h4>
            <ul className="space-y-2.5 text-xs text-[#9FB3A9]">
              <li>Monthly BDT billing</li>
              <li>Digital QR energy pass</li>
              <li>Cancel anytime policy</li>
              <li>90% direct to providers</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#134E3A] flex flex-col sm:flex-row items-center justify-between text-xs text-[#8DA399] gap-4">
          <p>&copy; {new Date().getFullYear()} SolarShare BD. Renewable Energy Sharing Platform.</p>
          <p>Serving all 64 districts of Bangladesh</p>
        </div>
      </div>
    </footer>
  );
};
