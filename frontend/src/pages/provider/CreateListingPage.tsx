import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { solarApi } from '../../api/solar';
import { SystemType, CancellationPolicy } from '../../types/solar';
import { Sun, CheckCircle2, ChevronRight, ChevronLeft, MapPin, Loader2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { BD_DISTRICTS } from '../../constants/bangladesh';
import { PhotoManager } from '../../components/solar/PhotoManager';

export const CreateListingPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [area, setArea] = useState('Dhaka');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<number | ''>('');
  const [longitude, setLongitude] = useState<number | ''>('');
  const [locating, setLocating] = useState(false);
  const [systemType, setSystemType] = useState<SystemType>('ROOFTOP');
  const [capacityKw, setCapacity] = useState(5);
  const [pricePerKwh, setPricePerKwh] = useState(6.5);
  const [monthlyPrice, setMonthlyPrice] = useState(1200);
  const [listingFeatures, setListingFeatures] = useState<string[]>([
    'remoteMonitoring',
    'maintenance'
  ]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [cancellationPolicy, setCancellationPolicy] = useState<CancellationPolicy>('MODERATE');

  const toggleFeature = (id: string) => {
    setListingFeatures((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const geocode = async (query: string) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      if (data?.[0]) {
        return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      }
    } catch {
      // ignore geocoding failures
    }
    return null;
  };

  const detectLocation = async () => {
    if (!address.trim()) {
      showToast('Enter the street address first', 'error');
      return;
    }
    setLocating(true);
    try {
      const found = await geocode(`${address.trim()}, ${area}, Bangladesh`);
      if (found) {
        setLatitude(found.lat);
        setLongitude(found.lng);
        showToast('Location detected from address', 'success');
      } else {
        showToast('Could not find that address — enter coordinates manually', 'error');
      }
    } finally {
      setLocating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !address.trim()) {
      showToast('Please fill in listing title and street address', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const finalDescription =
        description.trim().length >= 10
          ? description.trim()
          : `${title.trim()} — Verified clean solar installation in ${area}, Bangladesh.`;

      let lat = Number(latitude);
      let lng = Number(longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        const found =
          (await geocode(`${address.trim()}, ${area}, Bangladesh`)) ??
          (await geocode(`${area}, Bangladesh`));
        if (found) {
          lat = found.lat;
          lng = found.lng;
        }
      }
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        lat = 23.8103;
        lng = 90.4125;
      }

      await solarApi.create({
        title: title.trim(),
        description: finalDescription,
        area,
        address: address.trim(),
        city: area,
        latitude: lat,
        longitude: lng,
        systemType,
        capacityKw,
        features: listingFeatures as any,
        pricePerKwh,
        monthlyPrice,
        cancellationPolicy,
        photos
      });

      showToast('Solar array published! It is now live on the marketplace.', 'success');
      navigate('/provider/listings');
    } catch (err: any) {
      console.error('Failed to create listing:', err);
      showToast(err?.message || 'Failed to create listing', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      type="provider"
      title="List a Solar Array"
      subtitle="Publish your rooftop, ground-mount, or community solar installation to start sharing clean electricity."
    >
      <div className="bg-white rounded-xl border border-[#E2E7DF] p-6 sm:p-8 max-w-3xl">
        {/* Progress Bar */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E2E7DF]">
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center transition ${
                  step === s
                    ? 'bg-[#0B2B22] text-white'
                    : step > s
                    ? 'bg-[#EFF2EC] text-[#134E3A]'
                    : 'bg-[#F7F8F5] text-[#72857D] border border-[#E2E7DF]'
                }`}
              >
                {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
              </div>
            ))}
          </div>

          <span className="text-xs font-semibold text-[#4A5D55]">
            Step {step} of 4:{' '}
            {step === 1 ? 'Location' : step === 2 ? 'Capacity' : step === 3 ? 'Pricing' : 'Policy'}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="ss-label">Array Title *</label>
                <input
                  type="text"
                  placeholder="e.g. 10 kW Rooftop Solar Array in Mirpur"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="ss-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="ss-label">Bangladesh District *</label>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="ss-input"
                  >
                    {BD_DISTRICTS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="ss-label">Solar System Type</label>
                  <select
                    value={systemType}
                    onChange={(e) => setSystemType(e.target.value as SystemType)}
                    className="ss-input"
                  >
                    <option value="ROOFTOP">Rooftop Solar</option>
                    <option value="GROUND_MOUNT">Ground Mount</option>
                    <option value="COMMUNITY">Community Solar</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="ss-label">Full Street Address *</label>
                <input
                  type="text"
                  placeholder="e.g. House 12, Road 5, Block D, Mirpur 10"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="ss-input"
                />
              </div>

              <div>
                <label className="ss-label">Location Coordinates</label>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    step="any"
                    min={20}
                    max={27}
                    placeholder="Latitude e.g. 23.7808"
                    value={latitude}
                    onChange={(e) =>
                      setLatitude(e.target.value === '' ? '' : Number(e.target.value))
                    }
                    className="ss-input font-mono"
                  />
                  <input
                    type="number"
                    step="any"
                    min={88}
                    max={93}
                    placeholder="Longitude e.g. 90.2793"
                    value={longitude}
                    onChange={(e) =>
                      setLongitude(e.target.value === '' ? '' : Number(e.target.value))
                    }
                    className="ss-input font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={locating}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#134E3A] hover:text-[#0B2B22] disabled:opacity-50 transition"
                >
                  {locating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5" />
                  )}
                  {locating ? 'Detecting location…' : 'Detect from address'}
                </button>
                <p className="text-[11px] text-[#72857D] mt-1.5">
                  Used to place this array on the exploration map. Leave empty to auto-detect on publish.
                </p>
              </div>

              <div>
                <label className="ss-label">Technical Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe panel type, inverter capacity, net-metering status, and maintenance schedule..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="ss-input"
                />
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="ss-label">Installed Generation Capacity (kW)</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={capacityKw}
                  onChange={(e) => setCapacity(Number(e.target.value) || 1)}
                  className="ss-input max-w-[160px] font-mono"
                />
                <span className="text-[11px] text-[#72857D] block mt-1.5">
                  Each kW supports roughly 120 kWh/month of shareable clean electricity.
                </span>
              </div>

              <div>
                <label className="ss-label">Array Classification</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(['ROOFTOP', 'GROUND_MOUNT', 'COMMUNITY'] as SystemType[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setSystemType(v)}
                      className={`p-3.5 rounded-xl border text-xs font-semibold transition flex flex-col items-center gap-1.5 ${
                        systemType === v
                          ? 'bg-[#EFF2EC] border-[#0B2B22] text-[#0B2B22]'
                          : 'bg-[#F7F8F5] border-[#E2E7DF] text-[#4A5D55] hover:bg-[#EFF2EC]'
                      }`}
                    >
                      <Sun className="w-4 h-4 text-amber-600" />
                      <span>
                        {v === 'ROOFTOP'
                          ? 'Rooftop Solar'
                          : v === 'GROUND_MOUNT'
                          ? 'Ground Mount'
                          : 'Community Solar'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="ss-label">Equipment &amp; Capabilities</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  {[
                    { id: 'batteryStorage', label: 'Battery Storage' },
                    { id: 'netMetering', label: 'Net Metering' },
                    { id: 'evCharging', label: 'EV Charger Ready' },
                    { id: 'remoteMonitoring', label: 'Remote Monitoring' },
                    { id: 'installation', label: 'Grid Setup Included' },
                    { id: 'maintenance', label: 'Maintenance Included' },
                    { id: 'gridExport', label: 'Grid Export' }
                  ].map((a) => (
                    <label
                      key={a.id}
                      className="flex items-center gap-2 p-2.5 bg-[#F7F8F5] rounded-lg border border-[#E2E7DF] cursor-pointer text-[#0F1F1A] select-none"
                    >
                      <input
                        type="checkbox"
                        checked={listingFeatures.includes(a.id)}
                        onChange={() => toggleFeature(a.id)}
                        className="w-4 h-4 accent-[#0B2B22] rounded"
                      />
                      <span>{a.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="ss-label">Installation Photos (Optional)</label>
                <PhotoManager photos={photos} onChange={setPhotos} />
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="ss-label">Rate Per kWh (৳) *</label>
                  <div className="flex items-center bg-white border border-[#CBD4C7] rounded-[10px] px-3 py-2">
                    <span className="text-[#72857D] font-bold mr-1.5">৳</span>
                    <input
                      type="number"
                      step="0.1"
                      min={1}
                      max={30}
                      required
                      value={pricePerKwh}
                      onChange={(e) => setPricePerKwh(Number(e.target.value) || 6)}
                      className="w-full text-sm font-mono font-semibold text-[#0F1F1A] bg-transparent focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="ss-label">Base Monthly Plan Price (৳)</label>
                  <div className="flex items-center bg-white border border-[#CBD4C7] rounded-[10px] px-3 py-2">
                    <span className="text-[#72857D] font-bold mr-1.5">৳</span>
                    <input
                      type="number"
                      min={100}
                      max={50000}
                      value={monthlyPrice}
                      onChange={(e) => setMonthlyPrice(Number(e.target.value) || 1000)}
                      className="w-full text-sm font-mono font-semibold text-[#0F1F1A] bg-transparent focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#EFF2EC] rounded-xl border border-[#CBD4C7] text-xs text-[#0F1F1A]">
                <span>Platform fee is 10%. At ৳{pricePerKwh}/kWh, you earn </span>
                <span className="font-mono font-bold text-[#134E3A]">
                  ৳{(pricePerKwh * 0.9).toFixed(2)}/kWh
                </span>{' '}
                directly.
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <label className="ss-label">Cancellation Policy</label>
                <div className="space-y-2.5">
                  {[
                    {
                      id: 'FLEXIBLE',
                      title: 'Flexible',
                      desc: 'Subscribers can cancel anytime with full refund on unpaid/upcoming cycles.'
                    },
                    {
                      id: 'MODERATE',
                      title: 'Moderate (Recommended)',
                      desc: 'Full refund up to 24 hours before billing renewal; 50% thereafter.'
                    },
                    {
                      id: 'STRICT',
                      title: 'Strict',
                      desc: '50% refund up to 48 hours before renewal; no refund within 48 hours.'
                    }
                  ].map((p) => (
                    <label
                      key={p.id}
                      className={`block p-3.5 rounded-xl border cursor-pointer transition ${
                        cancellationPolicy === p.id
                          ? 'bg-[#EFF2EC] border-[#0B2B22]'
                          : 'bg-[#F7F8F5] border-[#E2E7DF] hover:bg-[#EFF2EC]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#0F1F1A]">{p.title}</span>
                        <input
                          type="radio"
                          name="policy"
                          checked={cancellationPolicy === p.id}
                          onChange={() => setCancellationPolicy(p.id as CancellationPolicy)}
                          className="accent-[#0B2B22]"
                        />
                      </div>
                      <p className="text-[11px] text-[#4A5D55] mt-1">{p.desc}</p>
                    </label>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-[#F7F8F5] rounded-xl border border-[#E2E7DF] text-xs space-y-1.5">
                <span className="font-bold text-[#0F1F1A] block text-sm">
                  {title || 'Untitled Solar Array'}
                </span>
                <p className="text-[#4A5D55]">
                  {address || 'Address pending'}, {area}, Bangladesh
                </p>
                <p className="font-mono font-semibold text-[#134E3A]">
                  ৳{pricePerKwh}/kWh · {capacityKw} kW · {systemType.replace(/_/g, ' ')}
                </p>
              </div>
            </div>
          )}

          {/* Wizard Footer */}
          <div className="flex items-center justify-between pt-6 border-t border-[#E2E7DF]">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="btn btn-secondary btn-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="btn btn-primary btn-sm"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button type="submit" disabled={submitting} className="btn btn-primary btn-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Publishing...' : 'Publish Solar Array'}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};
