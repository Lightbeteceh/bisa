import { NextResponse } from 'next/server';
import { getAuthUrl } from '@/lib/tiktok';
import { randomBytes } from 'crypto';

export async function GET() {
  if (!process.env.TIKTOK_CLIENT_KEY) {
    return NextResponse.json(
      { error: 'TIKTOK_CLIENT_KEY is not configured' },
      { status: 500 }
    );
  }

  const state = randomBytes(16).toString('hex');
  const url = getAuthUrl(state);

  const response = NextResponse.redirect(url);
  response.cookies.set('tiktok_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 600,
    path: '/',
  });
  return response;
}
