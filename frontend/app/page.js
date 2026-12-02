'use client';
import { useState, useEffect } from 'react';
import ProfileScan from '@/components/ProfileScan';
import WardrobeGrid from '@/components/WardrobeGrid';
import OutfitStylist from '@/components/OutfitStylist';
import { getWardrobe } from '@/lib/api';

export default function Home() {
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('dripped_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      setUser(parsed);
      getWardrobe(parsed._id).then(setItems).catch(console.error);
    }
  }, []);

  const handleProfileCreated = (profile) => {
    setUser(profile);
    localStorage.setItem('dripped_user', JSON.stringify(profile));
  };

  const handleReset = () => {
    localStorage.removeItem('dripped_user');
    setUser(null);
    setItems([]);
  };

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">DRIPPED</h1>
            <p className="text-sm text-zinc-400">Open-Source AI Personal Stylist &amp; Digital Wardrobe</p>
          </div>
          {user && (
            <button onClick={handleReset} className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800">
              Reset Profile
            </button>
          )}
        </header>

        <ProfileScan user={user} onProfileCreated={handleProfileCreated} />

        {user && (
          <div className="grid gap-6 lg:grid-cols-2">
            <WardrobeGrid userId={user._id} items={items} onItemAdded={(item) => setItems([item, ...items])} />
            <OutfitStylist userId={user._id} items={items} />
          </div>
        )}
      </div>
    </main>
  );
}