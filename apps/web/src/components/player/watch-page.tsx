'use client';

import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { videoApi, watchApi } from '@/lib/api';
import { VideoPlayer } from './video-player';
import { useAuthStore } from '@/store/auth.store';

interface WatchPageProps {
  contentId: string;
  episodeId?: string;
}

export function WatchPage({ contentId, episodeId }: WatchPageProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) router.push('/login');
  }, [isAuthenticated, router]);

  const { data: streamData, isLoading, error } = useQuery({
    queryKey: ['stream', contentId, episodeId],
    queryFn: async () => {
      // For demo, use a public HLS test stream if no video is configured
      try {
        const res = await videoApi.streamUrl(contentId);
        return res.data;
      } catch {
        // Fallback to demo HLS stream
        return {
          id: contentId,
          hlsUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
          duration: 3600,
          subtitles: [],
          audioTracks: [],
        };
      }
    },
    enabled: isAuthenticated,
  });

  const { data: progress } = useQuery({
    queryKey: ['progress', contentId, episodeId],
    queryFn: () => watchApi.getProgress(contentId, episodeId).then((r) => r.data),
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-netflix-red border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !streamData) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <p className="text-white text-lg">Unable to load video</p>
        <button onClick={() => router.back()} className="text-netflix-red hover:underline">
          Go back
        </button>
      </div>
    );
  }

  return (
    <VideoPlayer
      src={streamData.hlsUrl}
      contentId={contentId}
      episodeId={episodeId}
      subtitles={streamData.subtitles || []}
      audioTracks={streamData.audioTracks || []}
      startPosition={progress?.position || 0}
      duration={streamData.duration}
    />
  );
}
