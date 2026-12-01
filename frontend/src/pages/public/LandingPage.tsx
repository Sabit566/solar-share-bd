import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SearchBar } from '../../components/search/SearchBar';
import { solarApi } from '../../api/solar';
import { SolarListing } from '../../types/solar';
import { SolarCard } from '../../components/solar/SolarCard';
import {
  Sun,
  Zap,
  ShieldCheck,
  QrCode,
  ArrowRight,
  Check,
  ChevronDown,
  Building2,
  Home,
  Sliders,
  Wallet
} from 'lucide-react';

const FAQS = [
  {
    q: 'Do I need to install solar panels on my roof to subscribe?',
    a: 'No. SolarShare BD lets you subscribe to a monthly kWh allocation from an existing verified rooftop, ground-mount, or community solar array in your district.'
  },
  {
    q: 'How does monthly billing and pricing work?',
    a: 'Providers set their ৳/kWh rate and base monthly price. You choose your monthly kWh share at checkout, see the exact 10% platform fee upfront, and pay monthly. You can cancel anytime.'
  },
  {
    q: 'What is the Digital Verification Pass?',
    a: 'Every active subscription generates a unique QR pass and 6-character PIN. It serves as your verifiable proof of energy allocation and subscription status.'
  },
  {
    q: 'How do solar providers earn on SolarShare BD?',
    a: 'Panel owners list their surplus generation capacity (kW), set their own pricing and cancellation policy, and receive 90% of every monthly subscriber payment.'
  }
];

const PLAN_TIERS = [
  {
    name: 'Starter Home',
    kwh: '50 – 80 kWh / mo',
    ideal: 'Apartments & small households',
    features: ['Zero hardware or roof access needed', 'Flexible monthly cancellation', 'Digital QR verification pass'],
    cta: 'Browse starter arrays',
    query: '/search?sortBy=price'
  },
  {
    name: 'Household Standard',
    kwh: '100 – 180 kWh / mo',
    ideal: 'Family homes & daily appliances',
    features: ['Guaranteed monthly kWh allocation', 'Priority provider messaging', 'Net-metering & battery options'],
    cta: 'Find family plans',
    query: '/search?sortBy=rating',
    featured: true
  },
  {
    name: 'Commercial & EV',
    kwh: '200+ kWh / mo',
    ideal: 'Offices, shops & EV charging',
    features: ['High-capacity ground & community arrays', 'Dedicated provider coordination', 'Transparent invoice history'],
    cta: 'Explore high-capacity',
    query: '/search?systemType=COMMUNITY'
  }
];

export const LandingPage: React.FC = () => {
  const [featuredListings, setFeaturedListings] = useState<SolarListing[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    solarApi
      .search({ limit: 3, sortBy: 'rating' })
      .then((res) => setFeaturedListings(res.items.slice(0, 3)))
      .catch(() => setFeaturedListings([]));
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-[#F7F8F5]">
      {/* HERO SECTION */}
      <section className="relative border-b border-[#E2E7DF] ss-landing-hero overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & Search */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF2EC] border border-[#CBD4C7] text-black text-xs font-semibold mb-6">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span>Bangladesh&apos;s Community Solar Marketplace</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#0F1F1A] tracking-tight leading-[1.06] max-w-2xl">
                Clean solar electricity,{' '}
                <span className="text-[#134E3A]">shared monthly</span> without installing panels.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-black leading-relaxed max-w-xl">
                SolarShare BD connects solar array owners with surplus capacity to households and
                businesses across 64 districts. Reserve your monthly kWh share with transparent BDT
                pricing and an instant digital verification pass.
              </p>

              <div className="mt-8">
                <SearchBar />
              </div>

              <div className="mt-8 p-5 rounded-xl bg-[#0B2B22] grid grid-cols-3 gap-6 max-w-lg">
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-white tabular-nums">64</p>
                  <p className="text-xs text-white mt-0.5">Districts supported</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-white tabular-nums">90%</p>
                  <p className="text-xs text-white mt-0.5">Goes to solar providers</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-white">Monthly</p>
                  <p className="text-xs text-white mt-0.5">Flexible billing cycle</p>
                </div>
              </div>
            </div>

            {/* Right Architectural Energy-Sharing Diagram */}
            <div className="lg:col-span-5">
              <div className="bg-[#0B2B22] text-white rounded-2xl border border-[#1E6B52] p-6 sm:p-7 ss-grid-bg-dark">
                <div className="flex items-center justify-between pb-4 border-b border-[#1E6B52]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-500 text-[#0B2B22] flex items-center justify-center">
                      <Sun className="w-4 h-4" strokeWidth={2.2} />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                        Energy Sharing Model
                      </p>
                      <p className="text-xs text-[#9FB3A9]">Direct producer-to-subscriber flow</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#134E3A] text-emerald-200 text-[11px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Verified
                  </span>
                </div>

                {/* Flow Steps */}
                <div className="mt-5 space-y-3">
                  <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#134E3A]/60 border border-[#1E6B52]">
                    <div className="w-9 h-9 rounded-lg bg-[#0B2B22] text-amber-400 flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white">1. Solar Provider Array</p>
                      <p className="text-[11px] text-[#B8C7BF]">
                        Rooftop, ground-mount, or community array lists surplus kW capacity
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <div className="h-4 w-px bg-amber-400/50" />
                  </div>

                  <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#134E3A]/60 border border-[#1E6B52]">
                    <div className="w-9 h-9 rounded-lg bg-[#0B2B22] text-emerald-400 flex items-center justify-center shrink-0">
                      <Sliders className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white">2. Monthly kWh Allocation</p>
                      <p className="text-[11px] text-[#B8C7BF]">
                        Subscriber selects 10–500+ kWh/mo at transparent ৳/kWh rate
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <div className="h-4 w-px bg-amber-400/50" />
                  </div>

                  <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-white text-[#0F1F1A]">
                    <div className="w-9 h-9 rounded-lg bg-[#EFF2EC] text-[#134E3A] flex items-center justify-center shrink-0">
                      <QrCode className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold">3. Digital Verification Pass</p>
                        <span className="font-mono text-[11px] font-semibold text-[#134E3A] bg-[#EFF2EC] px-2 py-0.5 rounded">
                          PIN · QR
                        </span>
                      </div>
                      <p className="text-[11px] text-[#4A5D55]">
                        Instant proof of active solar subscription &amp; monthly billing receipt
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-16 lg:py-20 bg-white border-b border-[#E2E7DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#134E3A]">
              How It Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F1A] tracking-tight mt-2">
              From surplus sunlight to your monthly electricity plan
            </h2>
            <p className="text-sm text-[#4A5D55] mt-2 leading-relaxed">
              Designed for Bangladesh&apos;s growing decentralized solar network — simple for
              households, profitable for array owners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                icon: ShieldCheck,
                title: 'Discover Verified Arrays',
                desc: 'Search rooftop, ground-mount, or community solar installations by district, ৳/kWh rate, battery storage, and net-metering support.'
              },
              {
                step: '02',
                icon: Zap,
                title: 'Reserve Your Monthly kWh',
                desc: 'Pick your exact monthly energy share. See the base energy charge and 10% platform fee upfront with zero hidden charges.'
              },
              {
                step: '03',
                icon: QrCode,
                title: 'Activate & Track Energy',
                desc: 'Receive an instant digital QR verification pass, track your active subscription in your Energy Hub, and message providers directly.'
              }
            ].map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-xl border border-[#E2E7DF] bg-[#F7F8F5] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-10 h-10 rounded-lg bg-[#0B2B22] text-amber-400 flex items-center justify-center">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#72857D]">{item.step}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#0F1F1A]">{item.title}</h3>
                  <p className="text-sm text-[#4A5D55] mt-2 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOMER VS PROVIDER BENEFITS */}
      <section className="py-16 lg:py-20 bg-[#F7F8F5] border-b border-[#E2E7DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Customer Card */}
            <div className="ss-explore-card border border-[#E2E7DF] rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#EFF2EC] text-[#134E3A] text-xs font-bold uppercase tracking-wider mb-4">
                  <Home className="w-3.5 h-3.5" />
                  For Subscribers
                </div>
                <h3 className="text-2xl font-bold text-[#0F1F1A] tracking-tight">
                  Solar power without roof ownership or upfront capex
                </h3>
                <p className="text-sm text-[#4A5D55] mt-2 leading-relaxed">
                  Renters, apartment residents, and small businesses can switch to clean solar
                  electricity in minutes.
                </p>

                <ul className="mt-6 space-y-3">
                  {[
                    'Compare verified providers by district, rating, and ৳/kWh price',
                    'Adjust your monthly kWh share before subscribing',
                    'Clear flexible, moderate, or strict cancellation policies',
                    'Save favorite arrays and message providers directly'
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-[#0F1F1A]">
                      <Check className="w-4 h-4 text-[#134E3A] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-[#E2E7DF]">
                <Link to="/search" className="btn btn-primary w-full sm:w-auto">
                  <span>Explore Solar Plans</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Provider Card */}
            <div className="bg-[#0B2B22] text-white border border-[#1E6B52] rounded-2xl p-7 sm:p-8 flex flex-col justify-between ss-grid-bg-dark">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#134E3A] text-amber-300 text-xs font-bold uppercase tracking-wider mb-4">
                  <Wallet className="w-3.5 h-3.5" />
                  For Solar Providers
                </div>
                <h3 className="text-2xl font-bold text-white tracking-tight">
                  Monetize surplus rooftop or community solar capacity
                </h3>
                <p className="text-sm text-[#B8C7BF] mt-2 leading-relaxed">
                  Turn idle daytime generation into predictable recurring monthly income with full
                  control over pricing and availability.
                </p>

                <ul className="mt-6 space-y-3">
                  {[
                    'Keep 90% of every monthly subscription payment',
                    'List rooftop, ground-mount, or community arrays in 4 steps',
                    'Pause or reactivate listings anytime from your console',
                    'Monitor subscriber activity, ratings, and earnings in real time'
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-emerald-50">
                      <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-[#1E6B52] flex flex-wrap gap-3">
                <Link to="/signup" className="btn btn-accent w-full sm:w-auto">
                  <span>List Your Solar Array</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SUBSCRIPTION PLANS OVERVIEW */}
      <section id="plans" className="py-16 lg:py-20 bg-white border-b border-[#E2E7DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#134E3A]">
              Subscription Tiers
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F1A] tracking-tight mt-2">
              Flexible monthly kWh allocations for every need
            </h2>
            <p className="text-sm text-[#4A5D55] mt-2">
              Rates are set transparently by local providers in BDT (৳/kWh). Choose the tier that
              matches your monthly electricity usage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PLAN_TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-2xl p-6 border flex flex-col justify-between ${
                  tier.featured
                    ? 'bg-[#0B2B22] text-white border-[#0B2B22]'
                    : 'bg-[#F7F8F5] text-[#0F1F1A] border-[#E2E7DF]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">{tier.name}</h3>
                    {tier.featured && (
                      <span className="px-2.5 py-0.5 rounded-md bg-amber-500 text-[#0F1F1A] text-[10px] font-bold uppercase tracking-wider">
                        Popular
                      </span>
                    )}
                  </div>
                  <p
                    className={`font-mono text-xl font-bold mt-3 ${
                      tier.featured ? 'text-amber-400' : 'text-[#134E3A]'
                    }`}
                  >
                    {tier.kwh}
                  </p>
                  <p
                    className={`text-xs mt-1 ${
                      tier.featured ? 'text-[#B8C7BF]' : 'text-[#4A5D55]'
                    }`}
                  >
                    {tier.ideal}
                  </p>

                  <ul className="mt-6 space-y-2.5">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs">
                        <Check
                          className={`w-4 h-4 shrink-0 ${
                            tier.featured ? 'text-emerald-400' : 'text-[#134E3A]'
                          }`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={tier.query}
                  className={`mt-8 w-full py-2.5 px-4 rounded-xl text-xs font-bold text-center transition-colors ${
                    tier.featured
                      ? 'bg-amber-500 text-[#0F1F1A] hover:bg-amber-400'
                      : 'bg-white border border-[#CBD4C7] text-[#0F1F1A] hover:bg-[#EFF2EC]'
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED LIVE LISTINGS (ONLY RENDERED IF REAL BACKEND DATA EXISTS) */}
      {featuredListings.length > 0 && (
        <section className="py-16 lg:py-20 bg-[#F7F8F5] border-b border-[#E2E7DF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#134E3A]">
                  Live Marketplace
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F1A] tracking-tight mt-1">
                  Top-rated solar arrays available now
                </h2>
              </div>
              <Link
                to="/search"
                className="text-sm font-semibold text-[#134E3A] hover:underline inline-flex items-center gap-1"
              >
                View all arrays <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredListings.map((listing) => (
                <SolarCard key={listing.listingId} listing={listing} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ SECTION */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#134E3A]">FAQ</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F1A] tracking-tight mt-2">
              Common questions about solar sharing
            </h2>
          </div>

          <div className="divide-y divide-[#E2E7DF] border-y border-[#E2E7DF]">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left py-1"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm font-semibold text-[#0F1F1A]">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#4A5D55] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-[#4A5D55] leading-relaxed pr-6">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
