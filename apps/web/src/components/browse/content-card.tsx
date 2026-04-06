'use client';

import { useState } from 'react';
import { Play, Plus, ThumbsUp, ThumbsDown, Check } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { contentApi } from '@/lib/api';
import type { Content } from '@streamflix/types';

interface ContentCardProps {
  content: Content;
  rank?: number;
  progress?: number;
}

export function ContentCard({ content, rank, progress }: ContentCardProps) {
  const queryClient = useQueryClient();
  const [inList, setInList] = useState(false);

  const addToList = useMutation({
    mutationFn: async () => { await contentApi.addToList(content.id); },
    onSuccess: () => {
      setInList(true);
      queryClient.invalidateQueries({ queryKey: ['my-list'] });
    },
  });

  return (
    <div className="movie-item" style={{ position: 'relative', width: 200 }}>
      {/* Rank */}
      {rank && (
        <div
          style={{
            position: 'absolute',
            left: -24,
            bottom: 0,
            fontSize: 80,
            fontWeight: 900,
            color: '#27272a',
            lineHeight: 1,
            pointerEvents: 'none',
            zIndex: 0,
            userSelect: 'none',
          }}
        >
          {rank}
        </div>
      )}

      {/* Poster — slides left on hover via CSS */}
      <div className="movie-poster" style={{ position: 'relative', zIndex: 5 }}>
        <div style={{ position: 'relative', width: '100%', aspectRatio: '2/3' }}>
          <Image
            src={content.posterUrl}
            alt={`Capa de ${content.title}`}
            fill
            className="object-cover"
            sizes="200px"
          />
          {progress !== undefined && progress > 0 && (
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: 4,
                background: '#3f3f46',
              }}
            >
              <div
                style={{
                  height: '100%',
                  background: '#E50914',
                  width: `${Math.min(progress * 100, 100)}%`,
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Info card — slides in from right on hover via CSS */}
      <div className="movie-card">
        <strong>{content.title}</strong>
        <p>{content.description}</p>

        <div className="movie-card-controls">
          {/* Play */}
          <Link
            href={`/watch/${content.id}`}
            onClick={(e) => e.stopPropagation()}
            className="movie-play-btn"
          >
            <Play size={14} fill="currentColor" style={{ marginRight: 4 }} />
            Assistir
          </Link>

          {/* Add to list */}
          <button
            onClick={(e) => { e.stopPropagation(); addToList.mutate(); }}
            className="movie-icon-btn"
            aria-label={inList ? 'Remover da lista' : 'Adicionar à lista'}
          >
            {inList ? <Check size={16} /> : <Plus size={16} />}
          </button>

          {/* Like */}
          <button
            onClick={(e) => e.stopPropagation()}
            className="movie-icon-btn"
            aria-label="Gostei"
          >
            <ThumbsUp size={16} />
          </button>

          {/* Dislike */}
          <button
            onClick={(e) => e.stopPropagation()}
            className="movie-icon-btn"
            aria-label="Não gostei"
          >
            <ThumbsDown size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
