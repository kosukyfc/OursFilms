import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s}s`;
}

export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function formatProgress(position: number, duration: number): string {
  const pct = duration > 0 ? Math.round((position / duration) * 100) : 0;
  return `${pct}%`;
}

export function getMaturityColor(rating: string): string {
  const colors: Record<string, string> = {
    G: 'bg-green-600',
    PG: 'bg-blue-600',
    PG13: 'bg-yellow-600',
    R: 'bg-orange-600',
    NC17: 'bg-red-600',
  };
  return colors[rating] || 'bg-gray-600';
}

export function truncate(str: string, length: number): string {
  return str.length > length ? str.slice(0, length) + '...' : str;
}

export function debounce<T extends (...args: any[]) => any>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
