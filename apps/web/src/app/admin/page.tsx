'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Users, Film, Clock, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function AdminDashboard() {
  const { data: analytics } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => api.get('/admin/analytics').then((r) => r.data),
  });

  const stats = [
    { label: 'Total Users', value: analytics?.totalUsers || 0, icon: Users, color: 'text-blue-400' },
    { label: 'Active Subscribers', value: analytics?.activeUsers || 0, icon: TrendingUp, color: 'text-green-400' },
    { label: 'Total Content', value: analytics?.totalContent || 0, icon: Film, color: 'text-netflix-red' },
    {
      label: 'Watch Hours',
      value: Math.round((analytics?.totalWatchTime || 0) / 3600).toLocaleString(),
      icon: Clock,
      color: 'text-yellow-400',
    },
  ];

  const mockChartData = Array.from({ length: 7 }, (_, i) => ({
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
    users: Math.floor(Math.random() * 1000) + 500,
    streams: Math.floor(Math.random() * 5000) + 2000,
  }));

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-8">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-zinc-400 text-sm">{label}</p>
              <Icon size={20} className={color} />
            </div>
            <p className="text-3xl font-bold">{value.toLocaleString()}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Daily Active Users</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={mockChartData}>
              <XAxis dataKey="day" stroke="#52525b" tick={{ fill: '#a1a1aa', fontSize: 12 }} />
              <YAxis stroke="#52525b" tick={{ fill: '#a1a1aa', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', color: '#fff' }} />
              <Line type="monotone" dataKey="users" stroke="#E50914" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Daily Streams</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={mockChartData}>
              <XAxis dataKey="day" stroke="#52525b" tick={{ fill: '#a1a1aa', fontSize: 12 }} />
              <YAxis stroke="#52525b" tick={{ fill: '#a1a1aa', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', color: '#fff' }} />
              <Bar dataKey="streams" fill="#E50914" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top content */}
      {analytics?.topContent?.length > 0 && (
        <div className="mt-6 bg-zinc-900 border border-zinc-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Top Content</h2>
          <div className="space-y-3">
            {analytics.topContent.slice(0, 5).map((item: any, i: number) => (
              <div key={item.content?.id || i} className="flex items-center gap-4">
                <span className="text-zinc-500 text-sm w-6">{i + 1}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{item.content?.title}</p>
                  <p className="text-xs text-zinc-500">{item.watchCount} views</p>
                </div>
                <div className="w-32 h-1.5 bg-zinc-700 rounded">
                  <div
                    className="h-full bg-netflix-red rounded"
                    style={{ width: `${Math.min((item.watchCount / (analytics.topContent[0]?.watchCount || 1)) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
