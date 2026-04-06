import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create genres
  const genres = await Promise.all([
    prisma.genre.upsert({ where: { slug: 'action' }, update: {}, create: { name: 'Action', slug: 'action' } }),
    prisma.genre.upsert({ where: { slug: 'drama' }, update: {}, create: { name: 'Drama', slug: 'drama' } }),
    prisma.genre.upsert({ where: { slug: 'comedy' }, update: {}, create: { name: 'Comedy', slug: 'comedy' } }),
    prisma.genre.upsert({ where: { slug: 'thriller' }, update: {}, create: { name: 'Thriller', slug: 'thriller' } }),
    prisma.genre.upsert({ where: { slug: 'sci-fi' }, update: {}, create: { name: 'Sci-Fi', slug: 'sci-fi' } }),
    prisma.genre.upsert({ where: { slug: 'horror' }, update: {}, create: { name: 'Horror', slug: 'horror' } }),
    prisma.genre.upsert({ where: { slug: 'romance' }, update: {}, create: { name: 'Romance', slug: 'romance' } }),
    prisma.genre.upsert({ where: { slug: 'documentary' }, update: {}, create: { name: 'Documentary', slug: 'documentary' } }),
    prisma.genre.upsert({ where: { slug: 'animation' }, update: {}, create: { name: 'Animation', slug: 'animation' } }),
    prisma.genre.upsert({ where: { slug: 'crime' }, update: {}, create: { name: 'Crime', slug: 'crime' } }),
  ]);

  console.log(`✅ Created ${genres.length} genres`);

  // Create admin user
  const adminHash = await bcrypt.hash('Admin123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@streamflix.com' },
    update: {},
    create: {
      email: 'admin@streamflix.com',
      name: 'Admin',
      passwordHash: adminHash,
      emailVerified: true,
      role: 'admin',
      subscriptionPlan: 'ULTRA_4K',
      subscriptionStatus: 'ACTIVE',
      profiles: {
        create: { name: 'Admin', avatarUrl: '/avatars/1.png' },
      },
    },
  });

  // Create demo user
  const userHash = await bcrypt.hash('Demo123!', 12);
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@streamflix.com' },
    update: {},
    create: {
      email: 'demo@streamflix.com',
      name: 'Demo User',
      passwordHash: userHash,
      emailVerified: true,
      subscriptionPlan: 'PREMIUM',
      subscriptionStatus: 'ACTIVE',
      profiles: {
        create: [
          { name: 'Demo', avatarUrl: '/avatars/2.png' },
          { name: 'Kids', avatarUrl: '/avatars/3.png', isKid: true, maturityRating: 'PG' },
        ],
      },
    },
  });

  console.log(`✅ Created users: admin@streamflix.com / demo@streamflix.com`);

  // Create sample movies
  const movies = [
    {
      title: 'Cosmic Odyssey',
      description: 'A breathtaking journey through the cosmos as humanity reaches for the stars in this epic sci-fi adventure.',
      type: 'MOVIE' as const,
      maturityRating: 'PG13' as const,
      releaseYear: 2024,
      duration: 148,
      posterUrl: 'https://picsum.photos/seed/movie1/300/450',
      backdropUrl: 'https://picsum.photos/seed/movie1/1920/1080',
      isFeatured: true,
      isOriginal: true,
      genreSlugs: ['sci-fi', 'action'],
    },
    {
      title: 'The Last Detective',
      description: 'A seasoned detective races against time to solve a series of mysterious disappearances in a small coastal town.',
      type: 'MOVIE' as const,
      maturityRating: 'R' as const,
      releaseYear: 2024,
      duration: 112,
      posterUrl: 'https://picsum.photos/seed/movie2/300/450',
      backdropUrl: 'https://picsum.photos/seed/movie2/1920/1080',
      isFeatured: false,
      isOriginal: true,
      genreSlugs: ['thriller', 'crime'],
    },
    {
      title: 'Laugh Factory',
      description: 'A hilarious comedy about a struggling stand-up comedian who accidentally becomes an internet sensation.',
      type: 'MOVIE' as const,
      maturityRating: 'PG13' as const,
      releaseYear: 2023,
      duration: 95,
      posterUrl: 'https://picsum.photos/seed/movie3/300/450',
      backdropUrl: 'https://picsum.photos/seed/movie3/1920/1080',
      isFeatured: false,
      isOriginal: false,
      genreSlugs: ['comedy', 'romance'],
    },
    {
      title: 'Dark Waters',
      description: 'Deep beneath the ocean surface, a marine biologist discovers a terrifying secret that could change everything.',
      type: 'MOVIE' as const,
      maturityRating: 'R' as const,
      releaseYear: 2024,
      duration: 127,
      posterUrl: 'https://picsum.photos/seed/movie4/300/450',
      backdropUrl: 'https://picsum.photos/seed/movie4/1920/1080',
      isFeatured: true,
      isOriginal: true,
      genreSlugs: ['horror', 'thriller'],
    },
    {
      title: 'Hearts Collide',
      description: 'Two strangers meet on a cross-country train journey and discover that love can be found in the most unexpected places.',
      type: 'MOVIE' as const,
      maturityRating: 'PG' as const,
      releaseYear: 2023,
      duration: 108,
      posterUrl: 'https://picsum.photos/seed/movie5/300/450',
      backdropUrl: 'https://picsum.photos/seed/movie5/1920/1080',
      isFeatured: false,
      isOriginal: false,
      genreSlugs: ['romance', 'drama'],
    },
  ];

  for (const movie of movies) {
    const { genreSlugs, ...data } = movie;
    const slug = `${movie.title.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
    const genreRecords = genres.filter((g) => genreSlugs.includes(g.slug));

    await prisma.content.upsert({
      where: { slug },
      update: {},
      create: {
        ...data,
        slug,
        status: 'PUBLISHED',
        genres: {
          create: genreRecords.map((g) => ({ genreId: g.id })),
        },
        cast: {
          create: [
            { name: 'Alex Johnson', character: 'Lead Role', order: 0 },
            { name: 'Sarah Williams', character: 'Supporting Role', order: 1 },
          ],
        },
      },
    });
  }

  console.log(`✅ Created ${movies.length} movies`);

  // Create sample series
  const series = await prisma.content.upsert({
    where: { slug: 'the-void-chronicles-series' },
    update: {},
    create: {
      title: 'The Void Chronicles',
      slug: 'the-void-chronicles-series',
      description: 'In a dystopian future, a group of rebels fights to reclaim humanity from an all-powerful AI overlord.',
      type: 'SERIES',
      status: 'PUBLISHED',
      maturityRating: 'PG13',
      releaseYear: 2024,
      posterUrl: 'https://picsum.photos/seed/series1/300/450',
      backdropUrl: 'https://picsum.photos/seed/series1/1920/1080',
      isFeatured: true,
      isOriginal: true,
      genres: {
        create: [
          { genreId: genres.find((g) => g.slug === 'sci-fi')!.id },
          { genreId: genres.find((g) => g.slug === 'action')!.id },
        ],
      },
      cast: {
        create: [
          { name: 'Marcus Chen', character: 'Kai Voss', order: 0 },
          { name: 'Elena Rodriguez', character: 'Nova', order: 1 },
        ],
      },
      seasons: {
        create: {
          seasonNumber: 1,
          title: 'Season 1: The Awakening',
          episodes: {
            create: [
              {
                episodeNumber: 1,
                title: 'Pilot',
                description: 'The world as we know it has changed. Kai Voss wakes up to a reality he never imagined.',
                duration: 3240,
                thumbnailUrl: 'https://picsum.photos/seed/ep1/640/360',
                introStart: 30,
                introEnd: 90,
              },
              {
                episodeNumber: 2,
                title: 'The Resistance',
                description: 'Kai joins a group of rebels who have been fighting the AI for years.',
                duration: 2880,
                thumbnailUrl: 'https://picsum.photos/seed/ep2/640/360',
                introStart: 30,
                introEnd: 90,
              },
              {
                episodeNumber: 3,
                title: 'Into the Void',
                description: 'The team ventures into the most dangerous sector of the city.',
                duration: 3120,
                thumbnailUrl: 'https://picsum.photos/seed/ep3/640/360',
                introStart: 30,
                introEnd: 90,
              },
            ],
          },
        },
      },
    },
  });

  console.log(`✅ Created series: ${series.title}`);
  console.log('🎉 Seed complete!');
  console.log('\n📋 Demo credentials:');
  console.log('  Admin: admin@streamflix.com / Admin123!');
  console.log('  User:  demo@streamflix.com / Demo123!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
