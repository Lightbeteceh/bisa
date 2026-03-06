import { NextRequest, NextResponse } from 'next/server';
import { exchangeCode, getUserInfo } from '@/lib/tiktok';
import { saveAccount } from '@/lib/db';
import { TikTokAccount } from '@/types';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(
      new URL(`/?error=${encodeURIComponent(error)}`, request.url)
    );
  }

  const storedState = request.cookies.get('tiktok_oauth_state')?.value;
  if (!state || state !== storedState) {
    return NextResponse.redirect(
      new URL('/?error=invalid_state', request.url)
    );
  }

  if (!code) {
    return NextResponse.redirect(
      new URL('/?error=missing_code', request.url)
    );
  }

  try {
    const tokenData = await exchangeCode(code);
    if (tokenData.error) {
      return NextResponse.redirect(
        new URL(
          `/?error=${encodeURIComponent(tokenData.error_description ?? tokenData.error)}`,
          request.url
        )
      );
    }

    const userInfo = await getUserInfo(tokenData.access_token);
    if (userInfo.error?.code !== 'ok') {
      return NextResponse.redirect(
        new URL(
          `/?error=${encodeURIComponent(userInfo.error?.message ?? 'Failed to fetch user info')}`,
          request.url
        )
      );
    }

    const account: TikTokAccount = {
      userId: userInfo.data.user.open_id,
      displayName: userInfo.data.user.display_name,
      avatarUrl: userInfo.data.user.avatar_url,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresAt: Date.now() + tokenData.expires_in * 1000,
      scope: tokenData.scope,
    };

    saveAccount(account);

    const response = NextResponse.redirect(new URL('/', request.url));
    response.cookies.delete('tiktok_oauth_state');
    return response;
  } catch (err) {
    console.error('OAuth callback error:', err);
    return NextResponse.redirect(
      new URL('/?error=server_error', request.url)
    );
  }
}
