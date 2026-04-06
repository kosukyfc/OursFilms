import { create } from 'zustand';

interface PlayerState {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  isFullscreen: boolean;
  isTheater: boolean;
  isPiP: boolean;
  isFocusMode: boolean;
  quality: string;
  playbackRate: number;
  showControls: boolean;
  isBuffering: boolean;
  activeSubtitle: string | null;
  activeAudioTrack: string | null;

  setPlaying: (v: boolean) => void;
  setMuted: (v: boolean) => void;
  setVolume: (v: number) => void;
  setCurrentTime: (v: number) => void;
  setDuration: (v: number) => void;
  setFullscreen: (v: boolean) => void;
  setTheater: (v: boolean) => void;
  setPiP: (v: boolean) => void;
  setFocusMode: (v: boolean) => void;
  setQuality: (v: string) => void;
  setPlaybackRate: (v: number) => void;
  setShowControls: (v: boolean) => void;
  setBuffering: (v: boolean) => void;
  setActiveSubtitle: (v: string | null) => void;
  setActiveAudioTrack: (v: string | null) => void;
  reset: () => void;
}

const initialState = {
  isPlaying: false,
  isMuted: false,
  volume: 1,
  currentTime: 0,
  duration: 0,
  isFullscreen: false,
  isTheater: false,
  isPiP: false,
  isFocusMode: false,
  quality: 'auto',
  playbackRate: 1,
  showControls: true,
  isBuffering: false,
  activeSubtitle: null,
  activeAudioTrack: null,
};

export const usePlayerStore = create<PlayerState>((set) => ({
  ...initialState,
  setPlaying: (v) => set({ isPlaying: v }),
  setMuted: (v) => set({ isMuted: v }),
  setVolume: (v) => set({ volume: v }),
  setCurrentTime: (v) => set({ currentTime: v }),
  setDuration: (v) => set({ duration: v }),
  setFullscreen: (v) => set({ isFullscreen: v }),
  setTheater: (v) => set({ isTheater: v }),
  setPiP: (v) => set({ isPiP: v }),
  setFocusMode: (v) => set({ isFocusMode: v }),
  setQuality: (v) => set({ quality: v }),
  setPlaybackRate: (v) => set({ playbackRate: v }),
  setShowControls: (v) => set({ showControls: v }),
  setBuffering: (v) => set({ isBuffering: v }),
  setActiveSubtitle: (v) => set({ activeSubtitle: v }),
  setActiveAudioTrack: (v) => set({ activeAudioTrack: v }),
  reset: () => set(initialState),
}));
