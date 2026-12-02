'use client';
import { useState } from 'react';
import { uploadGarment } from '@/lib/api';

export default function WardrobeGrid({ userId, items, onItemAdded }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return setError('Select a clothing photo first.');
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('userId', userId);
      formData.append('image', file);
      const newItem = await uploadGarment(formData);
      onItemAdded(newItem);
      setFile(null);
      e.target.reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-white">
      <h2 className="text-lg font-semibold">2. Digital Closet ({items.length})</h2>
      <form onSubmit={handleUpload} className="flex flex-col gap-3 sm:flex-row">
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="flex-1 text-sm text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-700 file:px-3 file:py-2 file:text-white" />
        <button type="submit" disabled={loading} className="rounded-lg bg-white px-5 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-200 disabled:opacity-50">
          {loading ? 'Tagging...' : 'Add Piece'}
        </button>
      </form>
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