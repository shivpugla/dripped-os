'use client';
import { useState } from 'react';
import { uploadGarment } from '@/lib/api';

export default function WardrobeGrid({ userId, items, onItemAdded }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState('');

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!files.length) return setError('Select at least one clothing photo first.');

    setLoading(true);
    setError('');
    setProgress({ current: 0, total: files.length });

    const failed = [];

    for (let i = 0; i < files.length; i++) {
      setProgress({ current: i + 1, total: files.length });
      try {
        const formData = new FormData();
        formData.append('userId', userId);
        formData.append('image', files[i]);
        const newItem = await uploadGarment(formData);
        onItemAdded(newItem);
      } catch (err) {
        console.error(`Failed on ${files[i].name}:`, err);
        failed.push(files[i].name);
      }
    }

    if (failed.length) {
      setError(`Failed to analyze ${failed.length} image(s): ${failed.join(', ')}`);
    }

    setFiles([]);
    setLoading(false);
    setProgress({ current: 0, total: 0 });
    e.target.reset();
  };

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-white">
      <h2 className="text-lg font-semibold">2. Digital Closet ({items.length})</h2>

      <form onSubmit={handleUpload} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={loading}
          onChange={(e) => setFiles(Array.from(e.target.files || []))}
          className="flex-1 text-sm text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-700 file:px-3 file:py-2 file:text-white disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-white px-5 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-200 disabled:opacity-50"
        >
          {loading
            ? `Tagging ${progress.current}/${progress.total}...`
            : files.length > 1
              ? `Add ${files.length} Pieces`
              : 'Add Piece'}
        </button>
      </form>

      {loading && progress.total > 0 && (
        <div className="w-full">
          <div className="mb-1 flex justify-between text-xs text-zinc-400">
            <span>Analyzing garment {progress.current} of {progress.total}...</span>
            <span>{Math.round((progress.current / progress.total) * 100)}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-white transition-all duration-300"
              style={{ width: `${(progress.current / progress.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <div key={item._id} className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 p-2.5">
            <img src={item.imageUrl} alt={item.subCategory} className="h-32 w-full rounded-lg object-cover" />
            <div className="mt-2 flex items-center justify-between">
              <p className="truncate text-sm font-medium capitalize">{item.subCategory}</p>
              <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-zinc-600" style={{ backgroundColor: item.colorHex }} />
            </div>
            <p className="mt-1 text-xs capitalize text-zinc-400">{item.fit} · {item.formality}</p>
          </div>
        ))}
      </div>
    </div>
  );
}