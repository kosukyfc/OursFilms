import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Profile } from '@streamflix/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  activeProfile: Profile | null;
  profiles: Profile[];
  isAuthenticated: boolean;

  setUser: (user: User) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setActiveProfile: (profile: Profile) => void;
  setProfiles: (profiles: Profile[]) => void;
  login: (user: User, accessToken: string, refreshToken: string, profiles: Profile[]) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      activeProfile: null,
      profiles: [],
      isAuthenticated: false,

      setUser: (user) => set({ user }),
      setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),
      setActiveProfile: (profile) => set({ activeProfile: profile }),
      setProfiles: (profiles) => set({ profiles }),

      login: (user, accessToken, refreshToken, profiles) =>
        set({
          user,
          accessToken,
          refreshToken,
          profiles,
          isAuthenticated: true,
          activeProfile: profiles[0] || null,
        }),

      logout: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          activeProfile: null,
          profiles: [],
          isAuthenticated: false,
        }),
    }),
    {
      name: 'streamflix-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        activeProfile: state.activeProfile,
        profiles: state.profiles,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
