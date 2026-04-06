'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Film, Users, Settings,
  BarChart3, Upload, Bell, Tag,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/content', label: 'Content', icon: Film },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/transcode', label: 'Transcode Jobs', icon: Upload },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/genres', label: 'Genres', icon: Tag },
  { href: '/admin/notifications', label: 'Notifications', icon: Bell },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col">
      <div className="p-6 border-b border-zinc-800">
        <span className="text-netflix-red text-xl font-bold">STREAMFLIX</span>
        <p className="text-zinc-500 text-xs mt-1">Admin Panel</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-colors',
              pathname === href
                ? 'bg-netflix-red text-white'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            )}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-zinc-800">
        <Link href="/browse" className="text-zinc-500 hover:text-white text-sm transition-colors">
          ← Back to App
        </Link>
      </div>
    </aside>
  );
}
