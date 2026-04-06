'use client';

import { useQuery } from '@tanstack/react-query';
import { HeroBanner } from './hero-banner';
import { ContentRow } from './content-row';
import { RowSkeleton } from './row-skeleton';
import { recommendationsApi, contentApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

export function BrowsePage() {
  const { activeProfile } = useAuthStore();

  const { data: homeRows, isLoading: rowsLoading } = useQuery({
    queryKey: ['home-rows', activeProfile?.id],
    queryFn: () => recommendationsApi.homeRows().then((r) => r.data),
    enabled: !!activeProfile,
  });

  const { data: featured } = useQuery({
    queryKey: ['featured'],
    queryFn: () => contentApi.featured().then((r) => r.data),
  });

  const { data: trending } = useQuery({
    queryKey: ['trending'],
    queryFn: () => contentApi.trending(20).then((r) => r.data),
  });

  const heroContent = featured?.[0] || trending?.[0];

  return (
    <div className="relative">
      {/* Hero Banner */}
      {heroContent && <HeroBanner content={heroContent} />}

      {/* Content Rows */}
      <div className="relative z-10 -mt-32 pb-20 space-y-8">
        {rowsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <RowSkeleton key={i} />)
        ) : (
          homeRows?.map((row: any) => (
            <ContentRow key={row.id} title={row.title} items={row.items} type={row.type} />
          ))
        )}

        {/* Additional static rows */}
        {trending && trending.length > 0 && (
          <ContentRow title="Trending Now" items={trending} type="trending" showRank />
        )}
      </div>
    </div>
  );
}
