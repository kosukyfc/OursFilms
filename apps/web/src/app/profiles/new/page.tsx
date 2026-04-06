'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { profilesApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { Profile } from '@streamflix/types';

const schema = z.object({
  name: z.string().min(1, 'Name required').max(50),
  isKid: z.boolean().default(false),
});

type FormData = z.infer<typeof schema>;

const COLORS = ['bg-red-600', 'bg-blue-600', 'bg-green-600', 'bg-yellow-600', 'bg-purple-600'];

export default function NewProfilePage() {
  const router = useRouter();
  const { user, profiles, setProfiles } = useAuthStore();
  const [error, setError] = useState('');
  const [colorIdx, setColorIdx] = useState(0);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { isKid: false },
  });

  const name = watch('name') || '';

  useEffect(() => {
    if (!user) router.push('/login');
  }, [user, router]);

  if (!user) return null;

  const onSubmit = async (data: FormData) => {
    setError('');
    try {
      const res = await profilesApi.create({ name: data.name, isKid: data.isKid });
      setProfiles([...profiles, res.data as Profile]);
      router.push('/profiles');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create profile');
    }
  };

  return (
    <div className="min-h-screen bg-netflix-black flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md">
        <button
          onClick={() => router.push('/profiles')}
          className="flex items-center gap-2 text-zinc-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <h1 className="text-3xl font-bold mb-8 text-white">Add Profile</h1>

        <div className="flex justify-center mb-8">
          <div className="flex flex-col items-center gap-4">
            <div
              className={cn(
                'w-28 h-28 rounded flex items-center justify-center text-5xl font-bold text-white',
                COLORS[colorIdx]
              )}
            >
              {name[0]?.toUpperCase() || '?'}
            </div>
            <div className="flex gap-2">
              {COLORS.map((color, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setColorIdx(i)}
                  className={cn(
                    'w-6 h-6 rounded-full',
                    color,
                    colorIdx === i && 'ring-2 ring-white ring-offset-2 ring-offset-netflix-black'
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <div className="bg-netflix-red/20 border border-netflix-red text-white text-sm p-3 rounded">
              {error}
            </div>
          )}

          <div>
            <input
              {...register('name')}
              placeholder="Profile name"
              autoFocus
              className={cn(
                'w-full bg-zinc-700 text-white placeholder-zinc-400 rounded px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-white/50',
                errors.name && 'ring-2 ring-netflix-red'
              )}
            />
            {errors.name && (
              <p className="text-netflix-red text-xs mt-1">{errors.name.message}</p>
            )}
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              {...register('isKid')}
              type="checkbox"
              className="w-4 h-4 accent-netflix-red"
            />
            <span className="text-sm text-zinc-300">
              Kid&apos;s profile (restricts content to PG and under)
            </span>
          </label>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-white text-black font-semibold py-3 rounded hover:bg-zinc-200 transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              Save
            </button>
            <button
              type="button"
              onClick={() => router.push('/profiles')}
              className="flex-1 border border-zinc-500 text-zinc-300 font-semibold py-3 rounded hover:border-white hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
