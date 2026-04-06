'use client';

import { useCallback, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ContentCard } from './content-card';
import type { Content } from '@streamflix/types';

interface ContentRowProps {
  title: string;
  items: Content[];
  showRank?: boolean;
}

// Each card is 200px wide — matches the original repo's Movie width
const CARD_WIDTH = 200;

export function ContentRow({ title, items, showRank }: ContentRowProps) {
  const [marginLeft, setMarginLeft] = useState(0);

  // Total width of all cards — same as MAX_WIDTH_CONTENT in the original
  const maxWidth = useMemo(() => items.length * CARD_WIDTH, [items]);

  // Mirrors handleScrollMovies from the original repo exactly
  const handleScroll = useCallback(
    (direction: 'left' | 'right') => {
      setMarginLeft((prev) => {
        const next = prev + (direction === 'left' ? -400 : 400);

        // Prevent scrolling past the end or back past the start
        const wouldOverflowRight = maxWidth + next < window.innerWidth;
        const wouldOverflowLeft = next === 400;

        if (wouldOverflowRight || wouldOverflowLeft) return prev;
        return next;
      });
    },
    [maxWidth],
  );

  if (!items || items.length === 0) return null;

  return (
    <div className="section-movies">
      <h2 className="section-title">{title}</h2>

      {/* Left arrow — hidden by default, visible on row hover (CSS) */}
      <button
        type="button"
        className="section-btn section-btn-left"
        onClick={() => handleScroll('right')}
        aria-label="Anterior"
      >
        <ChevronLeft size={40} />
      </button>

      {/* Content strip — slides via marginLeft, no scrollbar */}
      <div
        className="section-content"
        style={{ marginLeft, width: maxWidth }}
      >
        {items.map((item, idx) => (
          <ContentCard
            key={item.id}
            content={item}
            rank={showRank ? idx + 1 : undefined}
          />
        ))}
      </div>

      {/* Right arrow */}
      <button
        type="button"
        className="section-btn section-btn-right"
        onClick={() => handleScroll('left')}
        aria-label="Próximo"
      >
        <ChevronRight size={40} />
      </button>
    </div>
  );
}
