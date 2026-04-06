'use client';

import { useState, useRef } from 'react';
import {
  Play, Pause, Volume2, VolumeX, Volume1,
  Maximize, Minimize, Tv2, Focus, Settings,
  Subtitles, SkipForward,
} from 'lucide-react';
import { formatDuration, cn } from '@/lib/utils';

interface PlayerControlsProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  isFullscreen: boolean;
  isTheater: boolean;
  subtitles: any[];
  audioTracks: any[];
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  onVolume: (v: number) => void;
  onMute: () => void;
  onFullscreen: () => void;
  onTheater: () => void;
  onFocusMode: () => void;
}

export function PlayerControls({
  videoRef, currentTime, duration, isPlaying, isMuted, volume,
  isFullscreen, isTheater, subtitles, audioTracks,
  onPlayPause, onSeek, onVolume, onMute, onFullscreen, onTheater, onFocusMode,
}: PlayerControlsProps) {
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const progressRef = useRef<HTMLDivElement>(null);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    onSeek(ratio * duration);
  };

  const handleProgressHover = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHoverTime(ratio * duration);
    setHoverX(e.clientX - rect.left);
  };

  const changePlaybackRate = (rate: number) => {
    if (videoRef.current) videoRef.current.playbackRate = rate;
    setPlaybackRate(rate);
    setShowSettings(false);
  };

  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div
      className="absolute bottom-0 left-0 right-0 pointer-events-auto bottom-gradient px-4 pb-4 pt-16"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Progress bar */}
      <div
        ref={progressRef}
        className="relative h-1 bg-white/30 rounded cursor-pointer mb-4 group/progress hover:h-3 transition-all"
        onClick={handleProgressClick}
        onMouseMove={handleProgressHover}
        onMouseLeave={() => setHoverTime(null)}
        role="slider"
        aria-label="Video progress"
        aria-valuenow={currentTime}
        aria-valuemin={0}
        aria-valuemax={duration}
      >
        {/* Buffered */}
        <div className="absolute inset-y-0 left-0 bg-white/20 rounded" style={{ width: `${Math.min(progress + 10, 100)}%` }} />
        {/* Progress */}
        <div
          className="absolute inset-y-0 left-0 bg-netflix-red rounded"
          style={{ width: `${progress}%` }}
        />
        {/* Thumb */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-netflix-red rounded-full opacity-0 group-hover/progress:opacity-100 transition-opacity -translate-x-1/2"
          style={{ left: `${progress}%` }}
        />
        {/* Hover time tooltip */}
        {hoverTime !== null && (
          <div
            className="absolute -top-8 bg-black/80 text-white text-xs px-2 py-1 rounded -translate-x-1/2 pointer-events-none"
            style={{ left: hoverX }}
          >
            {formatDuration(hoverTime)}
          </div>
        )}
      </div>

      {/* Controls row */}
      <div className="flex items-center gap-3">
        {/* Play/Pause */}
        <button
          onClick={onPlayPause}
          className="text-white hover:text-zinc-300 transition-colors"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" />}
        </button>

        {/* Skip forward */}
        <button
          onClick={() => onSeek(currentTime + 10)}
          className="text-white hover:text-zinc-300 transition-colors"
          aria-label="Skip 10 seconds"
        >
          <SkipForward size={20} />
        </button>

        {/* Volume */}
        <div className="flex items-center gap-2 group/vol">
          <button onClick={onMute} className="text-white hover:text-zinc-300 transition-colors" aria-label={isMuted ? 'Unmute' : 'Mute'}>
            <VolumeIcon size={20} />
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            onChange={(e) => onVolume(parseFloat(e.target.value))}
            className="w-0 group-hover/vol:w-20 transition-all accent-white cursor-pointer"
            aria-label="Volume"
          />
        </div>

        {/* Time */}
        <span className="text-white text-sm tabular-nums">
          {formatDuration(currentTime)} / {formatDuration(duration)}
        </span>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Settings (playback speed) */}
        <div className="relative">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="text-white hover:text-zinc-300 transition-colors"
            aria-label="Settings"
          >
            <Settings size={20} />
          </button>
          {showSettings && (
            <div className="absolute bottom-full right-0 mb-2 bg-black/90 border border-zinc-700 rounded p-2 min-w-[140px]">
              <p className="text-zinc-400 text-xs mb-2 px-2">Playback Speed</p>
              {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((rate) => (
                <button
                  key={rate}
                  onClick={() => changePlaybackRate(rate)}
                  className={cn(
                    'w-full text-left px-2 py-1 text-sm rounded hover:bg-zinc-800 transition-colors',
                    playbackRate === rate ? 'text-netflix-red' : 'text-white'
                  )}
                >
                  {rate === 1 ? 'Normal' : `${rate}x`}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Subtitles */}
        {subtitles.length > 0 && (
          <button className="text-white hover:text-zinc-300 transition-colors" aria-label="Subtitles">
            <Subtitles size={20} />
          </button>
        )}

        {/* Focus mode */}
        <button
          onClick={onFocusMode}
          className="text-white hover:text-zinc-300 transition-colors"
          aria-label="Focus mode"
        >
          <Focus size={20} />
        </button>

        {/* Theater mode */}
        <button
          onClick={onTheater}
          className="text-white hover:text-zinc-300 transition-colors"
          aria-label="Theater mode"
        >
          <Tv2 size={20} />
        </button>

        {/* Fullscreen */}
        <button
          onClick={onFullscreen}
          className="text-white hover:text-zinc-300 transition-colors"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
        </button>
      </div>
    </div>
  );
}
