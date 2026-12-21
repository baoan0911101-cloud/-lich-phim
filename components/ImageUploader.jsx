'use client';
import { useState, useRef, useEffect } from 'react';

export default function ImageUploader({
  value,
  onChange,
  password,
  folder = 'posters',
  label = 'Link ảnh poster *',
  input,
  labelClass,
  required = false,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(value || '');
  const fileRef = useRef(null);

  // Đồng bộ ảnh xem trước khi form được reset hoặc đổi phim.
  useEffect(() => {
    setPreview(value || '');
  }, [value]);

  // Cập nhật preview khi value thay đổi từ bên ngoài
  const handleUrlChange = (e) => {
    const url = e.target.value;
    setPreview(url);
    onChange(url);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploading(true);

    // Hiển thị preview local ngay lập tức
    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);

    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('password', password || '');
      fd.append('folder', folder);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: fd,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Upload thất bại');
      }

      onChange(data.url);
      setPreview(data.url);
    } catch (err) {
      setError('❌ ' + (err.message || 'Upload thất bại'));
      setPreview(value || '');
      onChange(value || '');
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div>
      <label className={labelClass || 'text-xs font-bold text-slate-400 mb-1.5 block'}>
        {label}
      </label>

      {/* Preview ảnh */}
      {preview && (
        <div className="mb-2 relative rounded-xl overflow-hidden border border-white/10 bg-[#151d2e] aspect-[2/3] w-28">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          {uploading && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <div className="text-2xl animate-pulse">⏳</div>
            </div>
          )}
        </div>
      )}

      {/* Nút chọn file */}
      <div className="flex gap-2 mb-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
          id={`upload-${folder}-${Math.random().toString(36).slice(2)}`}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className={`flex-1 h-11 rounded-xl bg-sky-500/20 border border-sky-500/40 text-sky-300 text-xs font-bold btn-tap flex items-center justify-center gap-2 ${
            uploading ? 'opacity-50' : ''
          }`}
        >
          {uploading ? '⏳ Đang upload...' : '📤 Upload ảnh từ máy'}
        </button>
      </div>

      {/* Hoặc nhập URL */}
      <input
        required={required && !preview}
        value={value || ''}
        onChange={handleUrlChange}
        className={input}
        placeholder="Hoặc dán URL: https://... hoặc /posters/abc.jpg"
      />

      {error && (
        <p className="text-[11px] text-rose-300 mt-1.5 font-bold">{error}</p>
      )}
    </div>
  );
}
