import Link from 'next/link';
import Image from 'next/image';
import { Play, Download, Tv, Smartphone, Monitor } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-netflix-black text-white">
      {/* Hero */}
      <div className="relative min-h-screen flex flex-col">
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src="https://picsum.photos/seed/landing/1920/1080"
            alt="StreamFlix"
            fill
            priority
            className="object-cover opacity-40"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-netflix-black" />
        </div>

        {/* Header */}
        <header className="relative z-10 flex items-center justify-between px-8 md:px-16 py-6">
          <span className="text-netflix-red text-3xl font-bold tracking-tight">STREAMFLIX</span>
          <div className="flex items-center gap-4">
            <select className="bg-transparent border border-zinc-500 text-white text-sm px-3 py-1.5 rounded">
              <option>English</option>
              <option>Português</option>
              <option>Español</option>
            </select>
            <Link
              href="/login"
              className="bg-netflix-red hover:bg-netflix-red-hover text-white font-semibold px-5 py-2 rounded text-sm transition-colors"
            >
              Sign In
            </Link>
          </div>
        </header>

        {/* Hero content */}
        <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 max-w-3xl leading-tight">
            Unlimited movies, TV shows, and more
          </h1>
          <p className="text-xl md:text-2xl text-zinc-200 mb-4">
            Watch anywhere. Cancel anytime.
          </p>
          <p className="text-base md:text-lg text-zinc-300 mb-8">
            Ready to watch? Enter your email to create or restart your membership.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xl">
            <input
              type="email"
              placeholder="Email address"
              className="flex-1 bg-black/60 border border-zinc-500 text-white placeholder-zinc-400 px-4 py-4 rounded text-sm focus:outline-none focus:border-white"
            />
            <Link
              href="/register"
              className="bg-netflix-red hover:bg-netflix-red-hover text-white font-semibold px-8 py-4 rounded text-lg transition-colors whitespace-nowrap flex items-center gap-2"
            >
              Get Started
              <span>›</span>
            </Link>
          </div>
        </main>
      </div>

      {/* Features */}
      <div className="border-t border-zinc-800">
        {[
          {
            title: 'Enjoy on your TV',
            desc: 'Watch on Smart TVs, PlayStation, Xbox, Chromecast, Apple TV, Blu-ray players, and more.',
            icon: Monitor,
            img: 'https://picsum.photos/seed/tv/600/400',
            reverse: false,
          },
          {
            title: 'Download your shows to watch offline',
            desc: 'Save your favorites easily and always have something to watch.',
            icon: Download,
            img: 'https://picsum.photos/seed/mobile/600/400',
            reverse: true,
          },
          {
            title: 'Watch everywhere',
            desc: 'Stream unlimited movies and TV shows on your phone, tablet, laptop, and TV.',
            icon: Smartphone,
            img: 'https://picsum.photos/seed/devices/600/400',
            reverse: false,
          },
        ].map((feature, i) => (
          <div key={i} className="border-b border-zinc-800 py-16 px-8 md:px-16">
            <div
              className={`max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12 ${
                feature.reverse ? 'md:flex-row-reverse' : ''
              }`}
            >
              <div className="flex-1">
                <h2 className="text-3xl md:text-5xl font-bold mb-4">{feature.title}</h2>
                <p className="text-xl text-zinc-300">{feature.desc}</p>
              </div>
              <div className="flex-1 relative aspect-video rounded-lg overflow-hidden">
                <Image
                  src={feature.img}
                  alt={feature.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Plans */}
      <div className="py-16 px-8 md:px-16 border-b border-zinc-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-center mb-12">
            Choose the plan that's right for you
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { name: 'Free Trial', price: '$0', quality: 'HD', screens: 1, downloads: false },
              { name: 'Basic', price: '$6.99', quality: 'HD', screens: 1, downloads: false },
              { name: 'Premium', price: '$15.49', quality: 'Full HD', screens: 4, downloads: true },
              { name: '4K Ultra HD', price: '$22.99', quality: '4K+HDR', screens: 6, downloads: true, featured: true },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-lg p-6 border ${
                  plan.featured
                    ? 'border-netflix-red bg-netflix-red/10'
                    : 'border-zinc-700 bg-zinc-900'
                }`}
              >
                {plan.featured && (
                  <p className="text-netflix-red text-xs font-bold uppercase tracking-widest mb-2">
                    Most Popular
                  </p>
                )}
                <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                <p className="text-3xl font-bold mb-4">{plan.price}<span className="text-sm font-normal text-zinc-400">/mo</span></p>
                <ul className="space-y-2 text-sm text-zinc-300">
                  <li>✓ {plan.quality} video quality</li>
                  <li>✓ {plan.screens} screen{plan.screens > 1 ? 's' : ''} at a time</li>
                  <li>{plan.downloads ? '✓' : '✗'} Downloads</li>
                </ul>
                <Link
                  href="/register"
                  className={`mt-6 block text-center py-2 rounded font-semibold text-sm transition-colors ${
                    plan.featured
                      ? 'bg-netflix-red hover:bg-netflix-red-hover text-white'
                      : 'bg-zinc-700 hover:bg-zinc-600 text-white'
                  }`}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-12 px-8 md:px-16 text-zinc-500 text-sm">
        <div className="max-w-6xl mx-auto">
          <p className="mb-6">Questions? Call 1-800-STREAMFLIX</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {['FAQ', 'Help Center', 'Account', 'Media Center', 'Investor Relations', 'Jobs', 'Cookie Preferences', 'Privacy', 'Terms of Use', 'Contact Us', 'Speed Test', 'Legal Notices'].map((link) => (
              <a key={link} href="#" className="hover:underline">{link}</a>
            ))}
          </div>
          <p>© 2024 StreamFlix. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
