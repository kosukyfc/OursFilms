import type { Metadata } from 'next';
import { ProfileSelector } from '@/components/profiles/profile-selector';

export const metadata: Metadata = { title: 'Who\'s Watching?' };

export default function ProfilesPage() {
  return <ProfileSelector />;
}
