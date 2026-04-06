'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});

type FormData = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setError('');
    try {
      const res = await authApi.login(data);
      const { user, accessToken, refreshToken } = res.data;

      // Fetch profiles
      const profilesRes = await import('@/lib/api').then((m) =>
        m.api.get('/profiles', { headers: { Authorization: `Bearer ${accessToken}` } })
      );

      login(user, accessToken, refreshToken, Array.isArray(profilesRes.data) ? profilesRes.data : [profilesRes.data].filter(Boolean));
      router.push('/profiles');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <div className="bg-netflix-red/20 border border-netflix-red text-white text-sm p-3 rounded">
          {error}
        </div>
      )}

      <div>
        <input
          {...register('email')}
          type="email"
          placeholder="Email"
          autoComplete="email"
          className={cn(
            'w-full bg-zinc-700 text-white placeholder-zinc-400 rounded px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-white/50',
            errors.email && 'ring-2 ring-netflix-red'
          )}
        />
        {errors.email && <p className="text-netflix-red text-xs mt-1">{errors.email.message}</p>}
      </div>

      <div className="relative">
        <input
          {...register('password')}
          type={showPassword ? 'text' : 'password'}
          placeholder="Password"
          autoComplete="current-password"
          className={cn(
            'w-full bg-zinc-700 text-white placeholder-zinc-400 rounded px-4 py-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-white/50',
            errors.password && 'ring-2 ring-netflix-red'
          )}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
        {errors.password && (
          <p className="text-netflix-red text-xs mt-1">{errors.password.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-netflix-red hover:bg-netflix-red-hover text-white font-semibold py-4 rounded transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
      >
        {isSubmitting && <Loader2 size={18} className="animate-spin" />}
        Sign In
      </button>

      <div className="flex items-center justify-between text-sm text-zinc-400">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" className="accent-netflix-red" />
          Remember me
        </label>
        <Link href="/forgot-password" className="hover:underline">
          Forgot password?
        </Link>
      </div>

      <p className="text-zinc-400 text-sm pt-4">
        New to StreamFlix?{' '}
        <Link href="/register" className="text-white hover:underline">
          Sign up now
        </Link>
      </p>
    </form>
  );
}
