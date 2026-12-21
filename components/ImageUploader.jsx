'use client';

import { useEffect, useRef, useState } from 'react';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_EDGE = 1800;
const WEBP_QUALITY = 0.84;

async function optimizeImage(file) {
  // Keep vector images and animated GIFs intact.
  if (
    file.type === 'image/svg+xml' ||
    file.type === 'image/gif' ||
    !['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)
  ) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d', { alpha: true });
    if (!context) {
      bitmap.close?.();
      return file;
    }

    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    const optimizedBlob = await new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/webp', WEBP_QUALITY);
    });

    // Use the optimized file only when the browser produced a smaller image.
    if (!optimizedBlob || optimizedBlob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'poster';
    return new File([optimizedBlob], `${baseName}.webp`, {
      type: 'image/webp',
      lastModified: Date.now(),
    });
  } catch (error) {
    console.warn('Không thể tối ưu ảnh ở trình duyệt, sẽ tải ảnh gốc:', error);
    return file;
  }
}

function optimizedDeliveryUrl(url) {
  if (!url || !url.includes('ik.imagekit.io/')) return url;
  if (url.includes('tr=')) return url;

  // ImageKit applies automatic format and quality at delivery time.
  return `${url}${url.includes('?') ? '&' : '?'}tr=f-auto,q-auto`;
}

export default function ImageUploader({
  value,
  onChange,
  password,
  folder = 'posters',
  label = 'Ảnh poster *',
  input,
  labelClass,
  required = false,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(value || '');
  const [dragging, setDragging] = useState(false);
  const [optimizationNote, setOptimizationNote] = useState('');
  const fileRef = useRef(null);
  const localPreviewRef = useRef(null);

  useEffect(() => {
    setPreview(value || '');
  }, [value]);

  useEffect(() => {
    return () => {
      if (localPreviewRef.current) {
        URL.revokeObjectURL(localPreviewRef.current);
      }
    };
  }, []);

  const handleUrlChange = (event) => {
    const url = event.target.value;
    setPreview(url);
    onChange(url);
    setError('');
    setOptimizationNote('');
  };

  const uploadFile = async (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Vui lòng chọn một tệp hình ảnh.');
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError('Ảnh gốc vượt quá 10 MB. Vui lòng chọn ảnh nhỏ hơn.');
      return;
    }

    setError('');
    setOptimizationNote('');
    setUploading(true);

    if (localPreviewRef.current) {
      URL.revokeObjectURL(localPreviewRef.current);
    }
    const localPreview = URL.createObjectURL(file);
    localPreviewRef.current = localPreview;
    setPreview(localPreview);

    try {
      const optimizedFile = await optimizeImage(file);
      const savedBytes = Math.max(0, file.size - optimizedFile.size);
      if (savedBytes > 0) {
        const percent = Math.round((savedBytes / file.size) * 100);
        setOptimizationNote(`Đã tối ưu ảnh, giảm ${percent}% dung lượng trước khi tải lên.`);
      } else {
        setOptimizationNote('Ảnh đã được kiểm tra; giữ nguyên vì bản nén không nhẹ hơn.');
      }

      const formData = new FormData();
      formData.append('file', optimizedFile);
      formData.append('password', password || '');
      formData.append('folder', folder);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok || !data.success || !data.url) {
        throw new Error(data.error || 'Upload thất bại.');
      }

      const deliveryUrl = optimizedDeliveryUrl(data.url);
      onChange(deliveryUrl);
      setPreview(deliveryUrl);
    } catch (uploadError) {
      setError(uploadError.message || 'Upload thất bại. Vui lòng thử lại.');
      setPreview(value || '');
      onChange(value || '');
      setOptimizationNote('');
    } finally {
      if (localPreviewRef.current) {
        URL.revokeObjectURL(localPreviewRef.current);
        localPreviewRef.current = null;
      }
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleFileChange = (event) => {
    uploadFile(event.target.files?.[0]);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    uploadFile(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="w-full">
      <label className={labelClass || 'text-xs font-bold text-slate-400 mb-1.5 block'}>
        {label}
      </label>

      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.15fr)_minmax(220px,0.85fr)] gap-3 items-stretch">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            if (!uploading) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`group flex min-h-[154px] md:min-h-[190px] w-full flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-5 text-center transition-all ${
            dragging
              ? 'border-sky-400 bg-sky-500/15'
              : 'border-slate-500/70 bg-[#151f32]/70 hover:border-sky-400/80 hover:bg-sky-500/5'
          } ${uploading ? 'cursor-wait opacity-60' : 'cursor-pointer'}`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="mb-2 h-8 w-8 text-sky-300 transition-transform group-hover:-translate-y-0.5"
            aria-hidden="true"
          >
            <path
              d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5v4A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-sm font-bold text-slate-100">
            {uploading ? 'Đang tối ưu và tải ảnh lên...' : 'Kéo thả file vào đây'}
          </span>
          <span className="mt-1 text-sm text-slate-400">
            hoặc nhấn để chọn file từ máy tính
          </span>
          <span className="mt-3 text-sm font-medium text-sky-200">
            Chưa chọn tệp
          </span>
          <span className="mt-2 text-[11px] text-slate-500">
            JPG, PNG, WEBP, AVIF · Tối đa 10 MB
          </span>
        </button>

        <div className="relative min-h-[154px] md:min-h-[190px] overflow-hidden rounded-xl border border-white/10 bg-[#111a2a]">
          {preview ? (
            <>
              <img
                src={preview}
                alt="Xem trước ảnh poster"
                className="absolute inset-0 h-full w-full object-contain p-1.5"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                  <div className="text-sm font-bold text-white animate-pulse">
                    Đang tối ưu ảnh...
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              <svg viewBox="0 0 24 24" fill="none" className="mb-2 h-8 w-8 text-slate-500" aria-hidden="true">
                <rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                <circle cx="9" cy="10" r="1.5" stroke="currentColor" strokeWidth="1.5"/>
                <path d="m5 17 4.5-4 3 2 2.5-2 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="text-xs font-medium text-slate-400">Ảnh xem trước</span>
              <span className="mt-1 text-[11px] text-slate-500">Ảnh sẽ hiển thị tại đây</span>
            </div>
          )}
        </div>
      </div>

      {optimizationNote && (
        <p className="mt-2 text-[11px] font-medium text-emerald-300">
          ✓ {optimizationNote}
        </p>
      )}

      {error && (
        <p className="mt-2 text-[11px] font-bold text-rose-300">
          ❌ {error}
        </p>
      )}

      <input
        required={required && !preview}
        value={value || ''}
        onChange={handleUrlChange}
        className={`${input || ''} mt-3`}
        placeholder="Hoặc dán URL ảnh: https://..."
      />
    </div>
  );
}
