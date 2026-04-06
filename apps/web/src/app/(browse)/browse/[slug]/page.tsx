import type { Metadata } from 'next';
import { ContentDetailPage } from '@/components/content/content-detail-page';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: params.slug.replace(/-/g, ' ') };
}

export default function ContentDetail({ params }: Props) {
  return <ContentDetailPage slug={params.slug} />;
}
