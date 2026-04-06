import axios from 'axios';
import { useAuthStore } from '@/store/auth.store';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Request interceptor: attach token + profile
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const { accessToken, activeProfile } = useAuthStore.getState();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    if (activeProfile) {
      config.headers['X-Profile-Id'] = activeProfile.id;
    }
  }
  return config;
});

// Response interceptor: auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const { refreshToken, setTokens, logout } = useAuthStore.getState();
        if (!refreshToken) {
          logout();
          return Promise.reject(error);
        }
        const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        setTokens(data.accessToken, data.refreshToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        useAuthStore.getState().logout();
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  }
);

// ─── API helpers ──────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: (refreshToken: string) => api.post('/auth/logout', { refreshToken }),
  refresh: (refreshToken: string) => api.post('/auth/refresh', { refreshToken }),
  me: () => api.get('/auth/me'),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) =>
    api.post('/auth/reset-password', { token, password }),
};

export const profilesApi = {
  list: () => api.get('/profiles'),
  create: (data: any) => api.post('/profiles', data),
  update: (id: string, data: any) => api.patch(`/profiles/${id}`, data),
  delete: (id: string) => api.delete(`/profiles/${id}`),
  verifyPin: (id: string, pin: string) => api.post(`/profiles/${id}/pin/verify`, { pin }),
};

export const contentApi = {
  list: (params?: any) => api.get('/content', { params }),
  featured: () => api.get('/content/featured'),
  trending: (limit?: number) => api.get('/content/trending', { params: { limit } }),
  newReleases: (limit?: number) => api.get('/content/new-releases', { params: { limit } }),
  bySlug: (slug: string) => api.get(`/content/${slug}`),
  similar: (id: string) => api.get(`/content/${id}/similar`),
  genres: () => api.get('/content/genres'),
  rate: (id: string, data: any) => api.post(`/content/${id}/rate`, data),
  addToList: (id: string) => api.post(`/content/${id}/my-list`),
  removeFromList: (id: string) => api.delete(`/content/${id}/my-list`),
  getMyList: () => api.get('/content/my-list/all'),
};

export const watchApi = {
  updateProgress: (data: any) => api.post('/watch/progress', data),
  getProgress: (contentId: string, episodeId?: string) =>
    api.get('/watch/progress', { params: { contentId, episodeId } }),
  continueWatching: (limit?: number) => api.get('/watch/continue', { params: { limit } }),
  history: (page?: number, limit?: number) =>
    api.get('/watch/history', { params: { page, limit } }),
  clearHistory: () => api.delete('/watch/history'),
};

export const videoApi = {
  streamUrl: (videoId: string) => api.get(`/videos/${videoId}/stream`),
  transcodeStatus: (videoId: string) => api.get(`/videos/${videoId}/transcode-status`),
};

export const recommendationsApi = {
  get: (limit?: number) => api.get('/recommendations', { params: { limit } }),
  homeRows: () => api.get('/recommendations/home'),
};

export const billingApi = {
  createCheckout: (plan: string, successUrl: string, cancelUrl: string) =>
    api.post('/billing/checkout', { plan, successUrl, cancelUrl }),
  getSubscription: () => api.get('/billing/subscription'),
  cancel: () => api.delete('/billing/subscription'),
};

export const notificationsApi = {
  list: () => api.get('/notifications'),
  unreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};
