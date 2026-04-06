'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import {
  Play, Plus, ThumbsUp, ThumbsDown, Check,
  Star, ChevronDown, ChevronUp,
} from 'lucide-react';
import { contentApi } from '@/lib/api';
import { ContentRow } from '../browse/content-row';
import { formatMinutes, getMaturityColor, cn } from '@/lib/utils';

import type { Content } from '@streamflix/types';

interface ContentDetailPageProps {
  slug: string;
}

export function ContentDetailPage({ slug }: ContentDetailPageProps) {
  const queryClient = useQueryClient();
  const [inList, setInList] = useState(false);
  const [expandedSeason, setExpandedSeason] = useState(0);

  const { data: content, isLoading } = useQuery<Content & { seasons?: any[] }>({
    queryKey: ['content', slug],
    queryFn: async () => {
      const r = await contentApi.bySlug(slug);
      return r.data as Content & { seasons?: any[] };
    },
  });

  const { data: similar } = useQuery<Content[]>({
    queryKey: ['similar', content?.id],
    queryFn: async () => {
      const r = await contentApi.similar(content!.id);
      return r.data as Content[];
    },
    enabled: !!content?.id,
  });

  const addToList = useMutation({
    mutationFn: async () => contentApi.addToList(content!.id),
    onSuccess: () => setInList(true),
  });

  const removeFromList = useMutation({
    mutationFn: async () => contentApi.removeFromList(content!.id),
    onSuccess: () => setInList(false),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen pt-16">
        <div className="skeleton w-full h-[60vh]" />
        <div className="px-8 md:px-16 py-8 space-y-4">
          <div className="skeleton h-10 w-64 rounded" />
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-3/4 rounded" />
        </div>
      </div>
    );
  }

  if (!content) return <div className="min-h-screen pt-16 flex items-center justify-center">Content not found</div>;

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative w-full h-[70vh] min-h-[400px]">
        <Image
          src={content.backdropUrl}
          alt={content.title}
          fill
          priority
          className="object-cover object-top"
          sizes="100vw"
        />
        <div className="absolute inset-0 hero-gradient" />
        <div className="absolute bottom-0 left-0 right-0 h-64 bottom-gradient" />
        <div className="absolute top-0 left-0 right-0 h-32 top-gradient" />
      </div>

      {/* Content info */}
      <div className="relative z-10 -mt-48 px-8 md:px-16 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl"
        >
          {content.isOriginal && (
            <p className="text-netflix-red font-semibold text-sm tracking-widest uppercase mb-2">
              StreamFlix Original
            </p>
          )}
          <h1 className="text-4xl md:text-6xl font-bold mb-4">{content.title}</h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-3 mb-4 text-sm">
            <span className="text-green-400 font-semibold">
              {Math.round((content.averageRating / 5) * 100)}% Match
            </span>
            <span className="text-zinc-300">{content.releaseYear}</span>
            {content.duration && (
              <span className="text-zinc-300">{formatMinutes(content.duration)}</span>
            )}
            <span className={cn('px-1.5 py-0.5 text-xs text-white', getMaturityColor(content.maturityRating))}>
              {content.maturityRating}
            </span>
            {content.type === 'SERIES' && (
              <span className="text-zinc-300">{content.seasons?.length} Season{content.seasons?.length !== 1 ? 's' : ''}</span>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <Link
              href={`/watch/${content.id}`}
              className="flex items-center gap-2 bg-white text-black font-semibold px-8 py-3 rounded hover:bg-white/80 transition-colors"
            >
              <Play size={20} fill="black" />
              Play
            </Link>
            <button
              onClick={() => inList ? removeFromList.mutate() : addToList.mutate()}
              className="flex items-center gap-2 bg-zinc-600/70 text-white font-semibold px-6 py-3 rounded hover:bg-zinc-600/50 transition-colors"
            >
              {inList ? <Check size={20} /> : <Plus size={20} />}
              {inList ? 'In My List' : 'My List'}
            </button>
            <button className="border border-zinc-400 rounded-full p-3 hover:border-white transition-colors" aria-label="Like">
              <ThumbsUp size={20} />
            </button>
            <button className="border border-zinc-400 rounded-full p-3 hover:border-white transition-colors" aria-label="Dislike">
              <ThumbsDown size={20} />
            </button>
          </div>

          {/* Description */}
          <p className="text-zinc-200 text-base leading-relaxed mb-6">{content.description}</p>

          {/* Genres & Cast */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {content.genres?.length > 0 && (
              <div>
                <span className="text-zinc-500">Genres: </span>
                <span className="text-zinc-300">{content.genres.map((g: any) => g.name).join(', ')}</span>
              </div>
            )}
            {content.cast?.length > 0 && (
              <div>
                <span className="text-zinc-500">Cast: </span>
                <span className="text-zinc-300">
                  {content.cast.slice(0, 4).map((c: any) => c.name).join(', ')}
                </span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Episodes (for series) */}
        {content.type === 'SERIES' && (content.seasons?.length ?? 0) > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-semibold mb-6">Episodes</h2>
            {(content.seasons ?? []).map((season: any, idx: number) => (
              <div key={season.id} className="mb-4">
                <button
                  onClick={() => setExpandedSeason(expandedSeason === idx ? -1 : idx)}
                  className="w-full flex items-center justify-between py-3 border-b border-zinc-700 hover:text-zinc-300 transition-colors"
                >
                  <span className="font-semibold">
                    {season.title || `Season ${season.seasonNumber}`}
                  </span>
                  {expandedSeason === idx ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>

                {expandedSeason === idx && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-2 mt-2"
                  >
                    {season.episodes?.map((ep: any) => (
                      <Link
                        key={ep.id}
                        href={`/watch/${content.id}?episode=${ep.id}`}
                        className="flex items-start gap-4 p-3 rounded hover:bg-zinc-800 transition-colors group"
                      >
                        <div className="relative flex-none w-32 aspect-video rounded overflow-hidden bg-zinc-800">
                          <Image
                            src={ep.thumbnailUrl}
                            alt={ep.title}
                            fill
                            className="object-cover"
                            sizes="128px"
                          />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                            <Play size={24} fill="white" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-sm">
                              {ep.episodeNumber}. {ep.title}
                            </span>
                            <span className="text-zinc-400 text-xs flex-none ml-2">
                              {formatMinutes(Math.floor(ep.duration / 60))}
                            </span>
                          </div>
                          <p className="text-zinc-400 text-xs line-clamp-2">{ep.description}</p>
                        </div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Similar content */}
        {similar && similar.length > 0 && (
          <div className="mt-12">
            <ContentRow title="More Like This" items={similar} />
          </div>
        )}
      </div>
    </div>
  );
}
