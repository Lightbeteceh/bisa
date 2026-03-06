'use client';

import { ScheduledPost } from '@/types';
import StatusBadge from './StatusBadge';
import { useState } from 'react';

interface PostCardProps {
  post: ScheduledPost;
  onPublish: (id: string) => void;
  onDelete: (id: string) => void;
  publishing: boolean;
}

export default function PostCard({ post, onPublish, onDelete, publishing }: PostCardProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const formattedDate = post.scheduledAt
    ? new Date(post.scheduledAt).toLocaleString()
    : null;

  const createdAt = new Date(post.createdAt).toLocaleString();

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col gap-3 hover:border-zinc-700 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-zinc-100 leading-relaxed line-clamp-3 break-words">
            {post.caption}
          </p>
        </div>
        <StatusBadge status={post.status} />
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
        <span>Created {createdAt}</span>
        {formattedDate && (
          <span className="text-blue-400">Scheduled for {formattedDate}</span>
        )}
        {post.publishedAt && (
          <span className="text-green-400">Published {new Date(post.publishedAt).toLocaleString()}</span>
        )}
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-zinc-500">
        <span className="bg-zinc-800 px-2 py-0.5 rounded">
          {post.privacyLevel === 'PUBLIC_TO_EVERYONE'
            ? '🌍 Public'
            : post.privacyLevel === 'MUTUAL_FOLLOW_FRIENDS'
            ? '👥 Friends'
            : '🔒 Private'}
        </span>
        <span className="bg-zinc-800 px-2 py-0.5 rounded">
          {post.videoSource === 'PULL_FROM_URL' ? '🔗 URL' : '📁 File'}
        </span>
        {post.disableDuet && (
          <span className="bg-zinc-800 px-2 py-0.5 rounded">No Duet</span>
        )}
        {post.disableComment && (
          <span className="bg-zinc-800 px-2 py-0.5 rounded">No Comments</span>
        )}
        {post.disableStitch && (
          <span className="bg-zinc-800 px-2 py-0.5 rounded">No Stitch</span>
        )}
      </div>

      {post.videoUrl && (
        <p className="text-xs text-zinc-600 truncate">
          <span className="text-zinc-500">URL: </span>
          {post.videoUrl}
        </p>
      )}

      {post.errorMessage && (
        <p className="text-xs text-red-400 bg-red-500/10 rounded-lg p-2">
          ⚠ {post.errorMessage}
        </p>
      )}

      {(post.status === 'draft' || post.status === 'scheduled' || post.status === 'failed') && (
        <div className="flex gap-2 pt-1">
          <button
            onClick={() => onPublish(post.id)}
            disabled={publishing}
            className="flex-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-gradient-to-r from-[#fe2c55] to-[#ff6d4a] text-white hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {publishing ? 'Publishing…' : 'Publish Now'}
          </button>

          {!showConfirm ? (
            <button
              onClick={() => setShowConfirm(true)}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 transition-colors"
            >
              Delete
            </button>
          ) : (
            <>
              <button
                onClick={() => {
                  onDelete(post.id);
                  setShowConfirm(false);
                }}
                className="px-3 py-1.5 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-500 transition-colors"
              >
                Confirm
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="px-3 py-1.5 rounded-lg text-sm font-medium bg-zinc-800 text-zinc-400 hover:bg-zinc-700 transition-colors"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
