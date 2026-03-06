import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  // Strip sensitive token data from account before sending to client
  const safeAccount = db.account
    ? {
        userId: db.account.userId,
        displayName: db.account.displayName,
        avatarUrl: db.account.avatarUrl,
        scope: db.account.scope,
        expiresAt: db.account.expiresAt,
      }
    : null;

  return NextResponse.json({ account: safeAccount });
}
