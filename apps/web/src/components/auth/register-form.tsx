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
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[0-9]/, 'Must contain a number'),
});

type FormData = z.infer<typeof schema>;

export function RegisterForm() {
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
      const res = await authApi.register(data);
      const { user, accessToken, refreshToken } = res.data;

      const profilesRes = await import('@/lib/api').then((m) =>
        m.api.get('/profiles', { headers: { Authorization: `Bearer ${accessToken}` } })
      );

      login(user, accessToken, refreshToken, profilesRes.data);
      router.push('/profiles');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <div className="bg-netflix-red/20 border border-netflix-red text-white text-sm p-3 rounded">
          {error}
        </div>
      )}

      {(['name', 'email', 'password'] as const).map((field) => (
        <div key={field} className="relative">
          <input
            {...register(field)}
            type={field === 'password' ? (showPassword ? 'text' : 'password') : field}
            placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
            autoComplete={field === 'password' ? 'new-password' : field}
            className={cn(
              'w-full bg-zinc-700 text-white placeholder-zinc-400 rounded px-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-white/50',
              field === 'password' && 'pr-12',
              errors[field] && 'ring-2 ring-netflix-red'
            )}
          />
          {field === 'password' && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
          {errors[field] && (
            <p className="text-netflix-red text-xs mt-1">{errors[field]?.message}</p>
          )}
        </div>
      ))}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-netflix-red hover:bg-netflix-red-hover text-white font-semibold py-4 rounded transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
      >
        {isSubmitting && <Loader2 size={18} className="animate-spin" />}
        Create Account
      </button>

      <p className="text-zinc-400 text-sm pt-4">
        Already have an account?{' '}
        <Link href="/login" className="text-white hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
