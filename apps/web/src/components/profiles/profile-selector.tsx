'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Plus, Pencil } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import type { Profile } from '@streamflix/types';

const AVATAR_COLORS = [
  'bg-red-600', 'bg-blue-600', 'bg-green-600', 'bg-yellow-600', 'bg-purple-600',
];

export function ProfileSelector() {
  const router = useRouter();
  const { profiles, setActiveProfile, user } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');

  const handleSelectProfile = (profile: Profile) => {
    if (isEditing) {
      router.push(`/profiles/${profile.id}/edit`);
      return;
    }

    if (profile.pinEnabled) {
      setSelectedProfile(profile);
      return;
    }

    setActiveProfile(profile);
    router.push('/browse');
  };

  const handlePinSubmit = async () => {
    if (!selectedProfile) return;
    try {
      const { api } = await import('@/lib/api');
      const res = await api.post(`/profiles/${selectedProfile.id}/pin/verify`, { pin });
      if (res.data.valid) {
        setActiveProfile(selectedProfile);
        router.push('/browse');
      } else {
        setPinError('Incorrect PIN');
        setPin('');
      }
    } catch {
      setPinError('Incorrect PIN');
      setPin('');
    }
  };

  if (!user) {
    router.push('/login');
    return null;
  }

  useEffect(() => {
    if (!user) router.push('/login');
  }, [user, router]);

  return (
    <div className="min-h-screen bg-netflix-black flex flex-col items-center justify-center">
      <AnimatePresence mode="wait">
        {selectedProfile ? (
          <motion.div
            key="pin"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center"
          >
            <h2 className="text-3xl font-medium mb-8">Enter PIN for {selectedProfile.name}</h2>
            <div className="flex gap-3 justify-center mb-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-14 h-14 border-2 border-white/30 rounded flex items-center justify-center text-2xl"
                >
                  {pin[i] ? '●' : ''}
                </div>
              ))}
            </div>
            {pinError && <p className="text-netflix-red text-sm mb-4">{pinError}</p>}
            <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto mb-6">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, 'del'].map((key, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (key === null) return;
                    if (key === 'del') {
                      setPin((p) => p.slice(0, -1));
                    } else if (pin.length < 4) {
                      const newPin = pin + key;
                      setPin(newPin);
                      if (newPin.length === 4) {
                        setTimeout(() => handlePinSubmit(), 100);
                      }
                    }
                  }}
                  className={`h-14 rounded text-xl font-medium transition-colors ${
                    key === null
                      ? 'invisible'
                      : 'bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-600'
                  }`}
                >
                  {key === 'del' ? '⌫' : key}
                </button>
              ))}
            </div>
            <button
              onClick={() => { setSelectedProfile(null); setPin(''); setPinError(''); }}
              className="text-zinc-400 hover:text-white text-sm underline"
            >
              Cancel
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="profiles"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-medium mb-10">
              {isEditing ? 'Manage Profiles' : "Who's watching?"}
            </h1>

            <div className="flex flex-wrap justify-center gap-6 mb-10">
              {profiles.map((profile, idx) => (
                <motion.button
                  key={profile.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSelectProfile(profile)}
                  className="group flex flex-col items-center gap-3 w-32"
                >
                  <div className="relative w-28 h-28 rounded overflow-hidden ring-2 ring-transparent group-hover:ring-white transition-all">
                    <div className={`w-full h-full ${AVATAR_COLORS[idx % AVATAR_COLORS.length]} flex items-center justify-center text-4xl font-bold`}>
                      {profile.name[0]?.toUpperCase()}
                    </div>
                    {isEditing && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <Pencil size={28} />
                      </div>
                    )}
                    {profile.isKid && (
                      <div className="absolute bottom-0 left-0 right-0 bg-blue-600 text-xs text-center py-0.5">
                        KIDS
                      </div>
                    )}
                  </div>
                  <span className="text-zinc-400 group-hover:text-white text-sm transition-colors">
                    {profile.name}
                  </span>
                </motion.button>
              ))}

              {profiles.length < 5 && !isEditing && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push('/profiles/new')}
                  className="group flex flex-col items-center gap-3 w-32"
                >
                  <div className="w-28 h-28 rounded bg-zinc-800 group-hover:bg-zinc-700 flex items-center justify-center transition-colors">
                    <Plus size={40} className="text-zinc-400 group-hover:text-white" />
                  </div>
                  <span className="text-zinc-400 group-hover:text-white text-sm transition-colors">
                    Add Profile
                  </span>
                </motion.button>
              )}
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className="border border-zinc-400 text-zinc-400 hover:border-white hover:text-white px-8 py-2 text-sm tracking-widest uppercase transition-colors"
            >
              {isEditing ? 'Done' : 'Manage Profiles'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
