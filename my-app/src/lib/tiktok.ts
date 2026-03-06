import {
  TikTokTokenResponse,
  TikTokUserInfo,
  TikTokPublishInitResponse,
  TikTokPublishStatusResponse,
  PrivacyLevel,
} from '@/types';

const AUTH_URL = 'https://www.tiktok.com/v2/auth/authorize/';
const TOKEN_URL = 'https://open.tiktokapis.com/v2/oauth/token/';
const API_BASE = 'https://open.tiktokapis.com/v2';

function clientKey() {
  return process.env.TIKTOK_CLIENT_KEY ?? '';
}
function clientSecret() {
  return process.env.TIKTOK_CLIENT_SECRET ?? '';
}
function redirectUri() {
  return process.env.TIKTOK_REDIRECT_URI ?? '';
}

export function getAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_key: clientKey(),
    response_type: 'code',
    scope: 'user.info.basic,video.upload,video.publish',
    redirect_uri: redirectUri(),
    state,
  });
  return `${AUTH_URL}?${params.toString()}`;
}

export async function exchangeCode(
  code: string
): Promise<TikTokTokenResponse> {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_key: clientKey(),
      client_secret: clientSecret(),
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri(),
    }),
  });
  return res.json();
}

export async function refreshAccessToken(
  refreshToken: string
): Promise<TikTokTokenResponse> {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_key: clientKey(),
      client_secret: clientSecret(),
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });
  return res.json();
}

export async function getUserInfo(
  accessToken: string
): Promise<TikTokUserInfo> {
  const res = await fetch(
    `${API_BASE}/user/info/?fields=open_id,display_name,avatar_url`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  return res.json();
}

export interface PublishUrlParams {
  caption: string;
  videoUrl: string;
  privacyLevel: PrivacyLevel;
  disableDuet: boolean;
  disableComment: boolean;
  disableStitch: boolean;
}

export async function initPublishFromUrl(
  accessToken: string,
  params: PublishUrlParams
): Promise<TikTokPublishInitResponse> {
  const res = await fetch(`${API_BASE}/post/publish/video/init/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify({
      post_info: {
        title: params.caption,
        privacy_level: params.privacyLevel,
        disable_duet: params.disableDuet,
        disable_comment: params.disableComment,
        disable_stitch: params.disableStitch,
        video_cover_timestamp_ms: 1000,
      },
      source_info: {
        source: 'PULL_FROM_URL',
        video_url: params.videoUrl,
      },
    }),
  });
  return res.json();
}

export interface PublishFileParams {
  caption: string;
  privacyLevel: PrivacyLevel;
  disableDuet: boolean;
  disableComment: boolean;
  disableStitch: boolean;
  videoSize: number;
  chunkSize: number;
  totalChunkCount: number;
}

export async function initPublishFromFile(
  accessToken: string,
  params: PublishFileParams
): Promise<TikTokPublishInitResponse> {
  const res = await fetch(`${API_BASE}/post/publish/video/init/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify({
      post_info: {
        title: params.caption,
        privacy_level: params.privacyLevel,
        disable_duet: params.disableDuet,
        disable_comment: params.disableComment,
        disable_stitch: params.disableStitch,
        video_cover_timestamp_ms: 1000,
      },
      source_info: {
        source: 'FILE_UPLOAD',
        video_size: params.videoSize,
        chunk_size: params.chunkSize,
        total_chunk_count: params.totalChunkCount,
      },
    }),
  });
  return res.json();
}

export async function uploadVideoChunk(
  uploadUrl: string,
  chunk: Buffer,
  startByte: number,
  endByte: number,
  totalSize: number
): Promise<Response> {
  return fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Range': `bytes ${startByte}-${endByte}/${totalSize}`,
      'Content-Length': String(chunk.length),
    },
    body: chunk,
  });
}

export async function checkPublishStatus(
  accessToken: string,
  publishId: string
): Promise<TikTokPublishStatusResponse> {
  const res = await fetch(`${API_BASE}/post/publish/status/fetch/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify({ publish_id: publishId }),
  });
  return res.json();
}
