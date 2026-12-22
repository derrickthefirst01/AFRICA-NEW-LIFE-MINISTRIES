import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import api, { apiError, mediaUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function ImageField({
  value = '',
  onChange,
  label = 'Image',
  hint = 'JPG, PNG, WEBP or GIF. Maximum 8 MB.',
}) {
  const inputRef = useRef(null);
  const toast = useToast();
  const [uploading, setUploading] = useState(false);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
      toast.error('Please choose a JPG, PNG, WEBP or GIF image.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error('The image must be smaller than 8 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    try {
      const response = await api.post('/uploads', formData);
      onChange(response.data.url);
      toast.success('Image uploaded.');
    } catch (error) {
      toast.error(apiError(error, 'The image could not be uploaded.'));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <span className="admin-label">{label}</span>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-lg bg-white">
          {value ? (
            <img
              src={mediaUrl(value)}
              alt="Selected preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-300">
              <ImagePlus size={30} aria-hidden="true" />
              <span className="text-xs font-semibold">No image selected</span>
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-brand-navy/60 text-white backdrop-blur-sm">
              <Loader2 size={24} className="animate-spin" aria-hidden="true" />
              <span className="text-xs font-bold">Uploading…</span>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="admin-btn-ghost !py-2 text-xs"
          >
            <Upload size={14} aria-hidden="true" />
            {value ? 'Replace image' : 'Upload image'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="admin-btn-danger !py-2 text-xs"
            >
              <Trash2 size={14} aria-hidden="true" />
              Remove
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFile}
          />
        </div>

        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="/images/example.jpg or /uploads/…"
          className="admin-input mt-3 text-xs"
          aria-label="Image URL"
        />
      </div>
      {hint && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
