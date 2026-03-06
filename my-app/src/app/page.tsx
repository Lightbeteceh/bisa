'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ScheduledPost, TikTokAccount } from '@/types';
import PostCard from '@/components/PostCard';
import Header from '@/components/Header';

type FilterStatus = 'all' | 'scheduled' | 'published' | 'draft' | 'failed';

export default function Dashboard() {
  const [account, setAccount] = useState<TikTokAccount | null>(null);
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [runningCron, setRunningCron] = useState(false);
  const [cronMessage, setCronMessage] = useState('');

  const fetchData = useCallback(async () => {
    const [dbRes, postsRes] = await Promise.all([
      fetch('/api/db'),
      fetch('/api/posts'),
    ]);
    if (dbRes.ok) {
      const db = await dbRes.json();
      setAccount(db.account);
    }
    if (postsRes.ok) {
      const data = await postsRes.json();
      setPosts(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
    // Poll every 30s to pick up status changes
    const interval = setInterval(fetchData, 30_000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handlePublish = async (id: string) => {
    setPublishingId(id);
    const res = await fetch(`/api/posts/${id}/publish`, { method: 'POST' });
    const data = await res.json();
    if (!res.ok) {
      alert(`Failed to publish: ${data.error}`);
    }
    await fetchData();
    setPublishingId(null);
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleRunCron = async () => {
    setRunningCron(true);
    setCronMessage('');
    const res = await fetch('/api/cron');
    const data = await res.json();
    if (res.ok) {
      setCronMessage(
        data.processed === 0
          ? 'No scheduled posts are due yet.'
          : `Published ${data.processed} post(s).`
      );
      await fetchData();
    } else {
      setCronMessage(data.error ?? 'Error running scheduler.');
    }
    setRunningCron(false);
    setTimeout(() => setCronMessage(''), 5000);
  };

  const filteredPosts = posts.filter(
    (p) => filter === 'all' || p.status === filter
  );

  const counts = {
    all: posts.length,
    scheduled: posts.filter((p) => p.status === 'scheduled').length,
    published: posts.filter((p) => p.status === 'published').length,
    draft: posts.filter((p) => p.status === 'draft').length,
    failed: posts.filter((p) => p.status === 'failed').length,
  };

  const filters: { key: FilterStatus; label: string }[] = [
    { key: 'all', label: `All (${counts.all})` },
    { key: 'scheduled', label: `Scheduled (${counts.scheduled})` },
    { key: 'published', label: `Published (${counts.published})` },
    { key: 'draft', label: `Draft (${counts.draft})` },
    { key: 'failed', label: `Failed (${counts.failed})` },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <Header account={account} />

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Hero / Connect prompt */}
        {!account && (
          <div className="mb-10 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-10 text-center">
            <div className="text-5xl mb-4">🎵</div>
            <h1 className="text-3xl font-bold mb-2">TikTok Autoposter</h1>
            <p className="text-zinc-400 mb-6 max-w-md mx-auto">
              Schedule and automatically publish videos to TikTok. Connect your
              account to get started.
            </p>
            <a
              href="/api/auth/tiktok"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-[#fe2c55] to-[#ff6d4a] text-white hover:opacity-90 transition-opacity"
            >
              Connect TikTok Account
            </a>
          </div>
        )}

        {/* Stats row */}
        {account && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Posts', value: counts.all, color: 'text-white' },
              { label: 'Scheduled', value: counts.scheduled, color: 'text-blue-400' },
              { label: 'Published', value: counts.published, color: 'text-green-400' },
              { label: 'Failed', value: counts.failed, color: 'text-red-400' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-4"
              >
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Scheduler trigger */}
        {account && counts.scheduled > 0 && (
          <div className="mb-6 flex items-center gap-3">
            <button
              onClick={handleRunCron}
              disabled={runningCron}
              className="px-4 py-2 rounded-lg text-sm bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors disabled:opacity-50"
            >
              {runningCron ? 'Running scheduler…' : '⚡ Run Scheduler'}
            </button>
            {cronMessage && (
              <span className="text-sm text-zinc-400">{cronMessage}</span>
            )}
            <span className="text-xs text-zinc-600 hidden sm:block">
              Publishes any due scheduled posts
            </span>
          </div>
        )}

        {/* Filter tabs */}
        {posts.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-6">
            {filters.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  filter === key
                    ? 'bg-zinc-700 text-white'
                    : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Posts grid */}
        {loading ? (
          <div className="text-center py-20 text-zinc-500">Loading…</div>
        ) : filteredPosts.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onPublish={handlePublish}
                onDelete={handleDelete}
                publishing={publishingId === post.id}
              />
            ))}
          </div>
        ) : (
          account && (
            <div className="text-center py-20">
              <p className="text-zinc-500 mb-4">
                {filter === 'all'
                  ? 'No posts yet. Create your first post!'
                  : `No ${filter} posts.`}
              </p>
              {filter === 'all' && (
                <Link
                  href="/create"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium bg-gradient-to-r from-[#fe2c55] to-[#ff6d4a] text-white hover:opacity-90 transition-opacity"
                >
                  + Create Post
                </Link>
              )}
            </div>
          )
        )}
      </main>
    </div>
  );
}
