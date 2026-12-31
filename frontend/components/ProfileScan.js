'use client';
import { useState } from 'react';
import { analyzeUser } from '@/lib/api';

export default function ProfileScan({ user, onProfileCreated }) {
  const [name, setName] = useState('');
  const [gender, setGender] = useState('male');
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!photo || !name) return setError('Please provide your name and a clear photo.');
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('gender', gender);
      formData.append('photo', photo);
      const profile = await analyzeUser(formData);
      onProfileCreated(profile);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-zinc-400">Biometric Profile</p>
            <h2 className="text-xl font-semibold">{user.name}</h2>
          </div>
          <span className="h-8 w-8 rounded-full border border-zinc-600" style={{ backgroundColor: user.skinToneHex }} />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
          <div className="rounded-lg bg-zinc-800/70 p-3"><span className="block text-xs text-zinc-400">Undertone</span>{user.undertone}</div>
          <div className="rounded-lg bg-zinc-800/70 p-3"><span className="block text-xs text-zinc-400">Body Shape</span>{user.bodyShape}</div>
          <div className="rounded-lg bg-zinc-800/70 p-3"><span className="block text-xs text-zinc-400">Face Shape</span>{user.faceShape}</div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-white">
      <h2 className="text-lg font-semibold">1. AI Biometric Scan</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <input type="text" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm" />
        <select value={gender} onChange={(e) => setGender(e.target.value)} className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm">
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="unisex">Unisex</option>
        </select>
      </div>
      <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} className="block w-full text-sm text-zinc-300 file:mr-4 file:rounded-lg file:border-0 file:bg-white file:px-4 file:py-2 file:font-medium file:text-zinc-900" />
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button type="submit" disabled={loading} className="w-full rounded-lg bg-white py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-200 disabled:opacity-50">
        {loading ? 'Scanning with Vision AI...' : 'Analyze My Biometrics'}
      </button>
    </form>
  );
}