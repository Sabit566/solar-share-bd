import React, { useRef, useState } from 'react';
import { ImagePlus, Trash2, Star, Loader2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface PhotoManagerProps {
  photos: string[];
  onChange: (nextPhotos: string[]) => void;
  maxPhotos?: number;
}

const downscaleImageToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const maxDim = 1200;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not read "${file.name}"`));
    };
    img.src = objectUrl;
  });

export const PhotoManager: React.FC<PhotoManagerProps> = ({
  photos,
  onChange,
  maxPhotos = 6
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const { showToast } = useToast();

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length === 0) return;

    const remainingSlots = maxPhotos - photos.length;
    if (remainingSlots <= 0) {
      showToast(`Maximum of ${maxPhotos} installation photos allowed`, 'error');
      return;
    }

    const selectedFiles = files
      .filter((f) => f.type.startsWith('image/') || (!f.type && /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name)))
      .slice(0, remainingSlots);

    if (selectedFiles.length === 0) {
      showToast('Please select valid image files (JPG, PNG, WebP)', 'error');
      return;
    }

    setProcessing(true);
    try {
      const dataUrls = await Promise.all(selectedFiles.map(downscaleImageToDataUrl));
      onChange([...photos, ...dataUrls]);
      showToast(
        `Added ${dataUrls.length} ${dataUrls.length === 1 ? 'photo' : 'photos'}`,
        'success'
      );
    } catch (err: any) {
      showToast(err?.message || 'Failed to process selected photos', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleRemove = (index: number) => {
    onChange(photos.filter((_, i) => i !== index));
  };

  const handleSetCover = (index: number) => {
    if (index === 0) return;
    const next = [...photos];
    const [picked] = next.splice(index, 1);
    next.unshift(picked);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-[#4A5D55]">
          {photos.length} / {maxPhotos} photos attached
        </span>
        {photos.length < maxPhotos && (
          <button
            type="button"
            disabled={processing}
            onClick={() => fileInputRef.current?.click()}
            className="btn btn-secondary btn-sm"
          >
            {processing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ImagePlus className="w-3.5 h-3.5 text-[#134E3A]" />
            )}
            <span>{processing ? 'Processing...' : 'Attach Photos'}</span>
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFilesSelected}
      />

      {photos.length === 0 ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={processing}
          className="w-full py-8 px-4 rounded-xl border-2 border-dashed border-[#CBD4C7] bg-[#F7F8F5] hover:bg-[#EFF2EC] hover:border-[#134E3A] transition flex flex-col items-center justify-center gap-2 text-center cursor-pointer"
        >
          <div className="w-10 h-10 rounded-lg bg-white border border-[#E2E7DF] text-[#134E3A] flex items-center justify-center">
            <ImagePlus className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#0F1F1A]">
              Click to upload installation photos
            </p>
            <p className="text-[11px] text-[#72857D] mt-0.5">
              JPG, PNG, or WebP · Automatically optimized for fast loading
            </p>
          </div>
        </button>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {photos.map((src, idx) => (
            <div
              key={`${idx}-${src.slice(0, 32)}`}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E2E7DF] bg-[#F7F8F5]"
            >
              <img
                src={src}
                alt={`Installation photo ${idx + 1}`}
                className="w-full h-full object-cover"
              />

              {/* Cover badge */}
              {idx === 0 ? (
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#0B2B22]/90 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
                  Cover
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSetCover(idx)}
                  title="Set as cover photo"
                  className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-white/90 text-[#0F1F1A] hover:bg-amber-400 text-[10px] font-bold opacity-0 group-hover:opacity-100 transition flex items-center gap-1"
                >
                  <Star className="w-2.5 h-2.5" />
                  Cover
                </button>
              )}

              {/* Remove button */}
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                title="Remove photo"
                aria-label={`Remove installation photo ${idx + 1}`}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-700/90 hover:bg-rose-800 text-white transition shadow-sm"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
