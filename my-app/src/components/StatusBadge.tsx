import { PostStatus } from '@/types';

const config: Record<PostStatus, { label: string; className: string }> = {
  draft: {
    label: 'Draft',
    className: 'bg-zinc-700 text-zinc-300',
  },
  scheduled: {
    label: 'Scheduled',
    className: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  },
  publishing: {
    label: 'Publishing…',
    className: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 animate-pulse',
  },
  published: {
    label: 'Published',
    className: 'bg-green-500/20 text-green-400 border border-green-500/30',
  },
  failed: {
    label: 'Failed',
    className: 'bg-red-500/20 text-red-400 border border-red-500/30',
  },
};

export default function StatusBadge({ status }: { status: PostStatus }) {
  const { label, className } = config[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}
