// ─── User & Auth ────────────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  subscriptionPlan: SubscriptionPlan;
  subscriptionStatus: SubscriptionStatus;
  createdAt: string;
}

export type SubscriptionPlan = 'FREE' | 'BASIC' | 'PREMIUM' | '4K';
export type SubscriptionStatus = 'ACTIVE' | 'INACTIVE' | 'TRIAL' | 'CANCELLED';

export interface Profile {
  id: string;
  userId: string;
  name: string;
  avatarUrl: string;
  isKid: boolean;
  language: string;
  maturityRating: MaturityRating;
  pinEnabled: boolean;
  createdAt: string;
}

export type MaturityRating = 'G' | 'PG' | 'PG13' | 'R' | 'NC17';

// ─── Content ─────────────────────────────────────────────────────────────────
export type ContentType = 'MOVIE' | 'SERIES';
export type ContentStatus = 'DRAFT' | 'PROCESSING' | 'PUBLISHED' | 'ARCHIVED';

export interface Genre {
  id: string;
  name: string;
  slug: string;
}

export interface CastMember {
  id: string;
  name: string;
  character: string;
  photoUrl?: string;
  order: number;
}

export interface Content {
  id: string;
  title: string;
  slug: string;
  description: string;
  type: ContentType;
  status: ContentStatus;
  maturityRating: MaturityRating;
  releaseYear: number;
  duration?: number; // minutes, for movies
  posterUrl: string;
  backdropUrl: string;
  trailerUrl?: string;
  genres: Genre[];
  cast: CastMember[];
  averageRating: number;
  totalRatings: number;
  isFeatured: boolean;
  isOriginal: boolean;
  createdAt: string;
}

export interface Season {
  id: string;
  contentId: string;
  seasonNumber: number;
  title?: string;
  description?: string;
  episodes: Episode[];
}

export interface Episode {
  id: string;
  seasonId: string;
  episodeNumber: number;
  title: string;
  description: string;
  duration: number; // seconds
  thumbnailUrl: string;
  introStart?: number;
  introEnd?: number;
  videoId?: string;
}

// ─── Video ────────────────────────────────────────────────────────────────────
export type VideoQuality = '240p' | '480p' | '720p' | '1080p' | '4K';
export type VideoStatus = 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';

export interface VideoStream {
  id: string;
  contentId?: string;
  episodeId?: string;
  status: VideoStatus;
  hlsUrl?: string;
  dashUrl?: string;
  qualities: VideoQuality[];
  subtitles: Subtitle[];
  audioTracks: AudioTrack[];
  duration: number;
  signedUrl?: string;
}

export interface Subtitle {
  id: string;
  language: string;
  label: string;
  url: string;
  isDefault: boolean;
}

export interface AudioTrack {
  id: string;
  language: string;
  label: string;
  isDefault: boolean;
}

// ─── Watch Progress ───────────────────────────────────────────────────────────
export interface WatchProgress {
  id: string;
  profileId: string;
  contentId: string;
  episodeId?: string;
  position: number; // seconds
  duration: number;
  percentage: number;
  completed: boolean;
  updatedAt: string;
}

// ─── Ratings & Lists ──────────────────────────────────────────────────────────
export interface Rating {
  id: string;
  profileId: string;
  contentId: string;
  thumbs?: 'UP' | 'DOWN';
  stars?: number;
  review?: string;
  createdAt: string;
}

export interface MyListItem {
  id: string;
  profileId: string;
  contentId: string;
  content: Content;
  addedAt: string;
}

// ─── Recommendations ──────────────────────────────────────────────────────────
export interface ContentRow {
  id: string;
  title: string;
  type: 'trending' | 'top10' | 'continue' | 'mylist' | 'recommended' | 'new' | 'genre';
  items: Content[];
}

// ─── Subscription & Billing ───────────────────────────────────────────────────
export interface SubscriptionPlanDetails {
  id: SubscriptionPlan;
  name: string;
  price: number;
  currency: string;
  features: string[];
  maxProfiles: number;
  maxQuality: VideoQuality;
  allowDownloads: boolean;
  simultaneousStreams: number;
}

// ─── Admin ────────────────────────────────────────────────────────────────────
export interface TranscodeJob {
  id: string;
  videoId: string;
  status: VideoStatus;
  progress: number;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsSummary {
  totalUsers: number;
  activeUsers: number;
  totalWatchTime: number;
  topContent: Array<{ content: Content; watchCount: number }>;
  revenueThisMonth: number;
}

// ─── API Responses ────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  statusCode: number;
  message: string;
  errors?: Record<string, string[]>;
}

// ─── Notifications ────────────────────────────────────────────────────────────
export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  imageUrl?: string;
  read: boolean;
  createdAt: string;
}
