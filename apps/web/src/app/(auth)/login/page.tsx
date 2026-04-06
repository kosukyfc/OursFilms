import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/login-form';

export const metadata: Metadata = { title: 'Sign In' };

export default function LoginPage() {
  return (
    <div
      className="min-h-screen bg-cover bg-center"
      style={{ backgroundImage: 'url(https://picsum.photos/seed/auth/1920/1080)' }}
    >
      <div className="min-h-screen bg-black/60 flex flex-col">
        {/* Header */}
        <header className="px-8 py-6 md:px-16">
          <span className="text-netflix-red text-3xl font-bold tracking-tight">STREAMFLIX</span>
        </header>

        {/* Form */}
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="w-full max-w-md bg-black/80 rounded-md p-10 md:p-16">
            <h1 className="text-3xl font-bold mb-8">Sign In</h1>
            <LoginForm />
          </div>
        </main>

        {/* Footer */}
        <footer className="px-8 py-8 md:px-16 text-netflix-light-gray text-sm">
          <p>© 2024 StreamFlix. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}
