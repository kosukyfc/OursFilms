import type { Metadata } from 'next';
import { WatchPage } from '@/components/player/watch-page';

export const metadata: Metadata = { title: 'Watch' };

export default function Watch({ params }: { params: { id: string } }) {
  return <WatchPage contentId={params.id} />;
}
