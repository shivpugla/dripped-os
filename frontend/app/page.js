'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, RotateCcw, User } from 'lucide-react';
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
    <main className="min-h-screen px-4 py-6 text-[#E1DBE4] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top OS Navigation Bar */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-3.5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4C5F93]/60 border border-[#E1DBE4]/20 shadow-inner">
              <Sparkles className="h-4 w-4 text-[#E1DBE4]" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-[0.18em] text-[#E1DBE4]">
                DRIPPED
              </h1>
              <p className="text-[11px] uppercase tracking-widest text-[#9A9EA9]">
                Generative AI Fashion OS
              </p>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-2.5">
              <div className="glass-pill flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs">
                <span
                  className="h-2.5 w-2.5 rounded-full border border-[#E1DBE4]/40"
                  style={{ backgroundColor: user.skinToneHex || '#d8b4a0' }}
                />
                <User className="h-3.5 w-3.5 text-[#9A9EA9]" />
                <span className="font-medium capitalize text-[#E1DBE4]">
                  {user.name || 'Persona'}
                </span>
                <span className="hidden text-[#9A9EA9] sm:inline">
                  · {user.undertone} · {user.bodyShape}
                </span>
              </div>

              <button
                onClick={handleReset}
                className="glass-pill flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-[#E1DBE4]/80 transition hover:bg-[#4C5F93]/60 hover:text-[#E1DBE4]"
                title="Switch or reset profile"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>
          )}
        </motion.header>

        {/* Biometric Profile / Onboarding */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
        >
          <ProfileScan user={user} onProfileCreated={handleProfileCreated} />
        </motion.section>

        {/* Main OS Workspace */}
        <AnimatePresence>
          {user && (
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.5, delay: 0.14, ease: 'easeOut' }}
              className="grid gap-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-5">
                <WardrobeGrid
                  userId={user._id}
                  items={items}
                  onItemAdded={(item) => setItems((prev) => [item, ...prev])}
                />
              </div>
              <div className="lg:col-span-7">
                <OutfitStylist userId={user._id} items={items} />
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
