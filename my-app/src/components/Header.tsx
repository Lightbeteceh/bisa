'use client';

import { TikTokAccount } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface HeaderProps {
  account: TikTokAccount | null;
}

export default function Header({ account }: HeaderProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-black/80 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold bg-gradient-to-r from-[#fe2c55] to-[#25f4ee] bg-clip-text text-transparent">
            TikTok Autoposter
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {account ? (
            <>
              <Link
                href="/create"
                className="px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-[#fe2c55] to-[#ff6d4a] text-white hover:opacity-90 transition-opacity"
              >
                + New Post
              </Link>
              <div className="flex items-center gap-2">
                {account.avatarUrl && (
                  <Image
                    src={account.avatarUrl}
                    alt={account.displayName}
                    width={32}
                    height={32}
                    className="rounded-full"
                  />
                )}
                <span className="text-sm text-zinc-300 hidden sm:block">
                  {account.displayName}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors ml-1"
                >
                  Disconnect
                </button>
              </div>
            </>
          ) : (
            <a
              href="/api/auth/tiktok"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-[#fe2c55] to-[#ff6d4a] text-white hover:opacity-90 transition-opacity"
            >
              Connect TikTok
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
