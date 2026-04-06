import type { Metadata } from 'next';
import { RegisterForm } from '@/components/auth/register-form';

export const metadata: Metadata = { title: 'Create Account' };

export default function RegisterPage() {
  return (
    <div
      className="min-h-screen bg-cover bg-center"
      style={{ backgroundImage: 'url(https://picsum.photos/seed/auth/1920/1080)' }}
    >
      <div className="min-h-screen bg-black/60 flex flex-col">
        <header className="px-8 py-6 md:px-16">
          <span className="text-netflix-red text-3xl font-bold tracking-tight">STREAMFLIX</span>
        </header>
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="w-full max-w-md bg-black/80 rounded-md p-10 md:p-16">
            <h1 className="text-3xl font-bold mb-8">Create Account</h1>
            <RegisterForm />
          </div>
        </main>
      </div>
    </div>
  );
}
