import { Navbar } from '@/components/layout/navbar';

export default function BrowseLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-netflix-black">
      <Navbar />
      <main>{children}</main>
    </div>
  );
}
