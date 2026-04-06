export const SUBSCRIPTION_PLANS = {
  FREE: {
    id: 'FREE' as const,
    name: 'Free Trial',
    price: 0,
    currency: 'USD',
    features: ['1 screen at a time', 'HD available', '5 profiles'],
    maxProfiles: 5,
    maxQuality: '1080p' as const,
    allowDownloads: false,
    simultaneousStreams: 1,
    trialDays: 30,
  },
  BASIC: {
    id: 'BASIC' as const,
    name: 'Basic',
    price: 6.99,
    currency: 'USD',
    features: ['1 screen at a time', 'HD available', '5 profiles'],
    maxProfiles: 5,
    maxQuality: '1080p' as const,
    allowDownloads: false,
    simultaneousStreams: 1,
    trialDays: 0,
  },
  PREMIUM: {
    id: 'PREMIUM' as const,
    name: 'Premium',
    price: 15.49,
    currency: 'USD',
    features: ['4 screens at a time', 'Full HD + Ultra HD', '5 profiles', 'Downloads'],
    maxProfiles: 5,
    maxQuality: '1080p' as const,
    allowDownloads: true,
    simultaneousStreams: 4,
    trialDays: 0,
  },
  '4K': {
    id: '4K' as const,
    name: '4K Ultra HD',
    price: 22.99,
    currency: 'USD',
    features: ['6 screens at a time', '4K + HDR + Dolby Atmos', '5 profiles', 'Downloads'],
    maxProfiles: 5,
    maxQuality: '4K' as const,
    allowDownloads: true,
    simultaneousStreams: 6,
    trialDays: 0,
  },
};

export const MATURITY_RATINGS = ['G', 'PG', 'PG13', 'R', 'NC17'] as const;

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'pt-BR', label: 'Português (Brasil)' },
  { code: 'es', label: 'Español' },
] as const;

export const VIDEO_QUALITIES = ['240p', '480p', '720p', '1080p', '4K'] as const;

export const MAX_PROFILES = 5;
export const WATCH_PROGRESS_SAVE_INTERVAL = 10; // seconds
export const CONTINUE_WATCHING_THRESHOLD = 0.95; // 95% = completed
export const INTRO_SKIP_THRESHOLD = 30; // seconds
