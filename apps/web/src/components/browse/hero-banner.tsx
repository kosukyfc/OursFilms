'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Info, VolumeX, Volume2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { truncate } from '@/lib/utils';
import type { Content } from '@streamflix/types';

interface HeroBannerProps {
  content: Content;
}

export function HeroBanner({ content }: HeroBannerProps) {
  const [muted, setMuted] = useState(true);
  const [showInfo, setShowInfo] = useState(true);

  // Hide info text after 5s (like Netflix)
  useEffect(() => {
    const timer = setTimeout(() => setShowInfo(false), 8000);
    return () => clearTimeout(timer);
  }, [content.id]);

  return (
    <div className="relative w-full h-[80vh] min-h-[500px] overflow-hidden">
      {/* Backdrop */}
      <Image
        src={content.backdropUrl}
        alt={content.title}
        fill
        priority
        className="object-cover object-top"
        sizes="100vw"
      />

      {/* Gradients */}
      <div className="absolute inset-0 hero-gradient" />
      <div className="absolute bottom-0 left-0 right-0 h-48 bottom-gradient" />
      <div className="absolute top-0 left-0 right-0 h-32 top-gradient" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-end pb-48 px-8 md:px-16">
        <AnimatePresence>
          {showInfo && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className="max-w-xl"
            >
              {content.isOriginal && (
                <p className="text-netflix-red font-semibold text-sm tracking-widest uppercase mb-2">
                  StreamFlix Original
                </p>
              )}
              <h1 className="text-4xl md:text-6xl font-bold mb-4 drop-shadow-lg">
                {content.title}
              </h1>
              <p className="text-sm md:text-base text-zinc-200 mb-6 leading-relaxed">
                {truncate(content.description, 180)}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Buttons */}
        <div className="flex items-center gap-3">
          <Link
            href={`/watch/${content.id}`}
            className="flex items-center gap-2 bg-white text-black font-semibold px-6 py-2.5 rounded hover:bg-white/80 transition-colors text-sm md:text-base"
          >
            <Play size={20} fill="black" />
            Play
          </Link>
          <Link
            href={`/browse/${content.slug}`}
            className="flex items-center gap-2 bg-zinc-600/70 text-white font-semibold px-6 py-2.5 rounded hover:bg-zinc-600/50 transition-colors text-sm md:text-base"
          >
            <Info size={20} />
            More Info
          </Link>

          {/* Mute toggle */}
          <button
            onClick={() => setMuted(!muted)}
            className="ml-auto border border-white/50 rounded-full p-2 hover:border-white transition-colors"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        </div>

        {/* Maturity rating */}
        <div className="flex items-center gap-3 mt-4">
          <span className="border border-zinc-400 text-zinc-300 text-xs px-2 py-0.5">
            {content.maturityRating}
          </span>
          {content.duration && (
            <span className="text-zinc-400 text-sm">{Math.floor(content.duration / 60)}h {content.duration % 60}m</span>
          )}
          {content.releaseYear && (
            <span className="text-zinc-400 text-sm">{content.releaseYear}</span>
          )}
        </div>
      </div>
    </div>
  );
}
