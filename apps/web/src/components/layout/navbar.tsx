'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, ChevronDown, Menu, X } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/lib/api';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/browse', label: 'Home' },
  { href: '/browse/tv', label: 'TV Shows' },
  { href: '/browse/movies', label: 'Movies' },
  { href: '/browse/new', label: 'New & Popular' },
  { href: '/browse/my-list', label: 'My List' },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, activeProfile, profiles, setActiveProfile, logout, refreshToken } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } finally {
      logout();
      router.push('/login');
    }
  };

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
        scrolled ? 'bg-netflix-black' : 'bg-transparent'
      )}
    >
      <div className="px-4 md:px-8 lg:px-16 py-4 flex items-center gap-6">
        {/* Logo */}
        <Link href="/browse" className="text-netflix-red text-2xl font-bold tracking-tight flex-none">
          STREAMFLIX
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-5 text-sm">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'transition-colors hover:text-white',
                pathname === link.href ? 'text-white font-semibold' : 'text-zinc-300'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Mobile menu button */}
        <button
          className="md:hidden ml-auto"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Right side */}
        <div className="hidden md:flex items-center gap-4 ml-auto">
          {/* Search */}
          <div className="flex items-center">
            <AnimatePresence>
              {searchOpen && (
                <motion.form
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 240, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  onSubmit={handleSearch}
                  className="overflow-hidden"
                >
                  <input
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Titles, people, genres"
                    className="bg-black/80 border border-white/50 text-white text-sm px-3 py-1.5 w-full focus:outline-none"
                    onBlur={() => !searchQuery && setSearchOpen(false)}
                  />
                </motion.form>
              )}
            </AnimatePresence>
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-1 hover:text-zinc-300 transition-colors"
              aria-label="Search"
            >
              <Search size={20} />
            </button>
          </div>

          {/* Notifications */}
          <button className="relative p-1 hover:text-zinc-300 transition-colors" aria-label="Notifications">
            <Bell size={20} />
            <span className="absolute top-0 right-0 w-2 h-2 bg-netflix-red rounded-full" />
          </button>

          {/* Profile menu */}
          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="flex items-center gap-2 group"
              aria-label="Profile menu"
              aria-expanded={profileMenuOpen}
            >
              <div className="w-8 h-8 rounded bg-netflix-red flex items-center justify-center text-sm font-bold">
                {activeProfile?.name[0]?.toUpperCase() || user?.name[0]?.toUpperCase()}
              </div>
              <ChevronDown
                size={16}
                className={cn('transition-transform', profileMenuOpen && 'rotate-180')}
              />
            </button>

            <AnimatePresence>
              {profileMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 top-full mt-2 w-56 bg-black/95 border border-zinc-700 rounded shadow-xl py-2"
                  onMouseLeave={() => setProfileMenuOpen(false)}
                >
                  {/* Profile switcher */}
                  {profiles.map((profile) => (
                    <button
                      key={profile.id}
                      onClick={() => {
                        setActiveProfile(profile);
                        setProfileMenuOpen(false);
                      }}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-zinc-800 transition-colors',
                        activeProfile?.id === profile.id && 'text-white font-semibold'
                      )}
                    >
                      <div className="w-7 h-7 rounded bg-netflix-red flex items-center justify-center text-xs font-bold">
                        {profile.name[0]?.toUpperCase()}
                      </div>
                      {profile.name}
                    </button>
                  ))}

                  <div className="border-t border-zinc-700 my-2" />

                  <Link
                    href="/profiles"
                    className="block px-4 py-2 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    Manage Profiles
                  </Link>
                  <Link
                    href="/account"
                    className="block px-4 py-2 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    Account
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                  >
                    Sign out of StreamFlix
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-netflix-black border-t border-zinc-800 px-4 py-4 space-y-3"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block text-zinc-300 hover:text-white py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={handleLogout}
              className="block text-zinc-300 hover:text-white py-2 w-full text-left"
            >
              Sign Out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
