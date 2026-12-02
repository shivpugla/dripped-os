'use client';
import { useState } from 'react';
import { recommendOutfit } from '@/lib/api';

export default function OutfitStylist({ userId, items }) {
  const [occasion, setOccasion] = useState('casual college day');
  const [outfit, setOutfit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (items.length < 2) return setError('Add at least 2 items to your closet first.');
    setLoading(true);
    setError('');
    try {
      const result = await recommendOutfit(userId, occasion);
      setOutfit(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const matchedItems = outfit ? items.filter((item) => outfit.selectedItemIds?.includes(item._id)) : [];

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-white">
      <h2 className="text-lg font-semibold">3. AI Outfit Stylist</h2>
      <form onSubmit={handleGenerate} className="flex flex-col gap-3 sm:flex-row">
        <input type="text" value={occasion} onChange={(e) => setOccasion(e.target.value)} placeholder="e.g. evening date, tech fest, streetwear" className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm" />
        <button type="submit" disabled={loading} className="rounded-lg bg-emerald-400 px-5 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-300 disabled:opacity-50">
          {loading ? 'Styling...' : 'Generate Fit'}
        </button>
      </form>
      {error && <p className="text-sm text-red-400">{error}</p>}

      {outfit && (
        <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <h3 className="text-base font-semibold text-emerald-400">{outfit.outfitTitle}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {matchedItems.map((item) => (
              <div key={item._id} className="rounded-lg border border-zinc-800 bg-zinc-900 p-2">
                <img src={item.imageUrl} alt={item.subCategory} className="h-28 w-full rounded object-cover" />
                <p className="mt-1.5 truncate text-xs font-medium capitalize">{item.subCategory}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-zinc-300"><strong className="text-white">Color Theory:</strong> {outfit.colorTheoryReason}</p>
          <p className="text-xs text-zinc-300"><strong className="text-white">Silhouette:</strong> {outfit.silhouetteReason}</p>
        </div>
      )}
    </div>
  );
}