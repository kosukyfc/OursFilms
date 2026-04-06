'use client';

import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { contentApi } from '@/lib/api';

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';

  const { data, isLoading } = useQuery<{ data: any[]; total: number }>({
    queryKey: ['search', query],
    queryFn: async () => {
      const r = await contentApi.list({ search: query, limit: 40 });
      return r.data as { data: any[]; total: number };
    },
    enabled: query.length > 0,
  });

  if (!query) {
    return (
      <div className="pt-24 px-8 md:px-16">
        <p className="text-zinc-400">Start typing to search for movies and TV shows</p>
      </div>
    );
  }

  return (
    <div className="pt-24 px-8 md:px-16 pb-20">
      <h1 className="text-2xl font-semibold mb-6">
        {isLoading ? 'Searching...' : `Results for "${query}"`}
      </h1>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="skeleton aspect-video rounded" />
          ))}
        </div>
      ) : data?.data?.length === 0 ? (
        <p className="text-zinc-400">No results found for "{query}"</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {data?.data?.map((item: any) => (
            <Link
              key={item.id}
              href={`/browse/${item.slug}`}
              className="group relative aspect-video rounded overflow-hidden bg-zinc-800"
            >
              <Image
                src={item.posterUrl}
                alt={item.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <Play size={32} className="opacity-0 group-hover:opacity-100 transition-opacity" fill="white" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-white text-xs font-medium truncate">{item.title}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchResults />
    </Suspense>
  );
}
