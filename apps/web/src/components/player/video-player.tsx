'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  SkipForward, Settings, Subtitles, PictureInPicture2,
  ArrowLeft, Gauge,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { usePlayerStore } from '@/store/player.store';
import { watchApi } from '@/lib/api';
import { formatDuration, cn } from '@/lib/utils';
import { PlayerControls } from './player-controls';
import { FocusMode } from './focus-mode';

interface VideoPlayerProps {
  src: string;
  contentId: string;
  episodeId?: string;
  subtitles?: Array<{ id: string; language: string; label: string; url: string; isDefault: boolean }>;
  audioTracks?: Array<{ id: string; language: string; label: string; isDefault: boolean }>;
  startPosition?: number;
  duration?: number;
  onEnded?: () => void;
  title?: string;
}

const PROGRESS_SAVE_INTERVAL = 10; // seconds

export function VideoPlayer({
  src,
  contentId,
  episodeId,
  subtitles = [],
  audioTracks = [],
  startPosition = 0,
  duration = 0,
  onEnded,
  title,
}: VideoPlayerProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const shakaRef = useRef<any>(null);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const progressTimerRef = useRef<ReturnType<typeof setInterval>>();
  const lastSavedRef = useRef(0);

  const {
    isPlaying, isMuted, volume, currentTime, isFullscreen,
    isTheater, isFocusMode, showControls, isBuffering,
    setPlaying, setMuted, setVolume, setCurrentTime, setDuration,
    setFullscreen, setTheater, setFocusMode, setShowControls, setBuffering,
    reset,
  } = usePlayerStore();

  // Initialize Shaka Player
  useEffect(() => {
    let player: any;

    const initShaka = async () => {
      if (!videoRef.current || !src) return;

      try {
        const shaka = (await import('shaka-player')).default;
        shaka.polyfill.installAll();

        if (!shaka.Player.isBrowserSupported()) {
          console.warn('Shaka Player not supported, falling back to native HLS');
          videoRef.current.src = src;
          return;
        }

        player = new shaka.Player(videoRef.current);
        shakaRef.current = player;

        player.addEventListener('error', (e: any) => {
          console.error('Shaka error:', e.detail);
        });

        player.addEventListener('buffering', (e: any) => {
          setBuffering(e.buffering);
        });

        await player.load(src);

        // Add subtitles
        for (const sub of subtitles) {
          player.addTextTrackAsync(sub.url, sub.language, 'subtitles', 'text/vtt', '', sub.label);
        }

        // Seek to start position
        if (startPosition > 0 && videoRef.current) {
          videoRef.current.currentTime = startPosition;
        }
      } catch (err) {
        console.error('Shaka init failed, using native:', err);
        if (videoRef.current) {
          videoRef.current.src = src;
          if (startPosition > 0) videoRef.current.currentTime = startPosition;
        }
      }
    };

    initShaka();

    return () => {
      player?.destroy();
      reset();
    };
  }, [src]);

  // Video event listeners
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTimeUpdate = () => setCurrentTime(video.currentTime);
    const onDurationChange = () => setDuration(video.duration || duration);
    const onVolumeChange = () => { setVolume(video.volume); setMuted(video.muted); };
    const onEnded_ = () => { setPlaying(false); onEnded?.(); };
    const onWaiting = () => setBuffering(true);
    const onCanPlay = () => setBuffering(false);

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('durationchange', onDurationChange);
    video.addEventListener('volumechange', onVolumeChange);
    video.addEventListener('ended', onEnded_);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('canplay', onCanPlay);

    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('durationchange', onDurationChange);
      video.removeEventListener('volumechange', onVolumeChange);
      video.removeEventListener('ended', onEnded_);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('canplay', onCanPlay);
    };
  }, []);

  // Save progress every 10s
  useEffect(() => {
    progressTimerRef.current = setInterval(() => {
      if (!videoRef.current || !isPlaying) return;
      const pos = Math.floor(videoRef.current.currentTime);
      if (pos - lastSavedRef.current >= PROGRESS_SAVE_INTERVAL) {
        lastSavedRef.current = pos;
        watchApi.updateProgress({
          contentId,
          episodeId,
          position: pos,
          duration: Math.floor(videoRef.current.duration || duration),
        }).catch(() => {});
      }
    }, 5000);

    return () => clearInterval(progressTimerRef.current);
  }, [contentId, episodeId, isPlaying, duration]);

  // Auto-hide controls
  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    clearTimeout(controlsTimerRef.current);
    if (isPlaying) {
      controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000);
    }
  }, [isPlaying, setShowControls]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (isFocusMode && e.key !== 'Escape') return;
      const video = videoRef.current;
      if (!video) return;

      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          video.paused ? video.play() : video.pause();
          break;
        case 'ArrowRight':
          e.preventDefault();
          video.currentTime = Math.min(video.currentTime + 10, video.duration);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          video.currentTime = Math.max(video.currentTime - 10, 0);
          break;
        case 'ArrowUp':
          e.preventDefault();
          video.volume = Math.min(video.volume + 0.1, 1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          video.volume = Math.max(video.volume - 0.1, 0);
          break;
        case 'm':
          video.muted = !video.muted;
          break;
        case 'f':
          toggleFullscreen();
          break;
        case 'Escape':
          if (isFocusMode) setFocusMode(false);
          break;
      }
      resetControlsTimer();
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isFocusMode, resetControlsTimer]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.paused ? video.play() : video.pause();
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
      setFullscreen(true);
    } else {
      await document.exitFullscreen();
      setFullscreen(false);
    }
  };

  const seek = (time: number) => {
    if (videoRef.current) videoRef.current.currentTime = time;
  };

  const setVolumeLevel = (v: number) => {
    if (videoRef.current) {
      videoRef.current.volume = v;
      videoRef.current.muted = v === 0;
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative bg-black select-none',
        isTheater ? 'w-full' : 'w-full',
        isFullscreen ? 'h-screen' : 'h-screen',
        isFocusMode && 'focus-mode'
      )}
      onMouseMove={resetControlsTimer}
      onClick={togglePlay}
    >
      {/* Video element */}
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        playsInline
        muted={isMuted}
        autoPlay
      />

      {/* Buffering spinner */}
      <AnimatePresence>
        {isBuffering && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls overlay */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 pointer-events-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top bar */}
            <div className="absolute top-0 left-0 right-0 p-4 flex items-center gap-4 pointer-events-auto top-gradient">
              <button
                onClick={() => router.back()}
                className="text-white hover:text-zinc-300 transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft size={24} />
              </button>
              {title && <span className="text-white font-medium">{title}</span>}
            </div>

            {/* Bottom controls */}
            <PlayerControls
              videoRef={videoRef}
              currentTime={currentTime}
              duration={usePlayerStore.getState().duration || duration}
              isPlaying={isPlaying}
              isMuted={isMuted}
              volume={volume}
              isFullscreen={isFullscreen}
              isTheater={isTheater}
              subtitles={subtitles}
              audioTracks={audioTracks}
              onPlayPause={togglePlay}
              onSeek={seek}
              onVolume={setVolumeLevel}
              onMute={() => { if (videoRef.current) videoRef.current.muted = !videoRef.current.muted; }}
              onFullscreen={toggleFullscreen}
              onTheater={() => setTheater(!isTheater)}
              onFocusMode={() => setFocusMode(true)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Focus mode overlay */}
      {isFocusMode && <FocusMode onExit={() => setFocusMode(false)} />}
    </div>
  );
}
