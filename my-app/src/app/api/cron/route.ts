import { NextRequest, NextResponse } from 'next/server';
import { getDuePosts, getAccount, getPost, savePost } from '@/lib/db';
import {
  initPublishFromUrl,
  initPublishFromFile,
  uploadVideoChunk,
  refreshAccessToken,
} from '@/lib/tiktok';
import { saveAccount } from '@/lib/db';
import fs from 'fs';
import path from 'path';

const CHUNK_SIZE = 10 * 1024 * 1024;

async function getValidToken(): Promise<string | null> {
  const account = getAccount();
  if (!account) return null;

  if (Date.now() < account.expiresAt - 60_000) {
    return account.accessToken;
  }

  const refreshed = await refreshAccessToken(account.refreshToken);
  if (refreshed.error) return null;

  saveAccount({
    ...account,
    accessToken: refreshed.access_token,
    refreshToken: refreshed.refresh_token,
    expiresAt: Date.now() + refreshed.expires_in * 1000,
  });
  return refreshed.access_token;
}

export async function GET(request: NextRequest) {
  // Protect the cron endpoint with a secret
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const duePosts = getDuePosts();
  if (duePosts.length === 0) {
    return NextResponse.json({ message: 'No due posts', processed: 0 });
  }

  const accessToken = await getValidToken();
  if (!accessToken) {
    return NextResponse.json(
      { error: 'TikTok account not connected' },
      { status: 401 }
    );
  }

  const results: { id: string; status: string; error?: string }[] = [];

  for (const post of duePosts) {
    savePost({ ...post, status: 'publishing', updatedAt: new Date().toISOString() });

    try {
      let publishId: string;

      if (post.videoSource === 'PULL_FROM_URL') {
        if (!post.videoUrl) throw new Error('Video URL is missing');

        const initRes = await initPublishFromUrl(accessToken, {
          caption: post.caption,
          videoUrl: post.videoUrl,
          privacyLevel: post.privacyLevel,
          disableDuet: post.disableDuet,
          disableComment: post.disableComment,
          disableStitch: post.disableStitch,
        });

        if (initRes.error?.code !== 'ok') {
          throw new Error(initRes.error?.message ?? 'Failed to init upload');
        }
        publishId = initRes.data.publish_id;
      } else {
        if (!post.videoPath) throw new Error('Video file path is missing');

        const absolutePath = path.join(
          process.cwd(),
          'public',
          post.videoPath.replace(/^\//, '')
        );

        if (!fs.existsSync(absolutePath)) throw new Error('Video file not found');

        const videoBuffer = fs.readFileSync(absolutePath);
        const videoSize = videoBuffer.length;
        const totalChunkCount = Math.ceil(videoSize / CHUNK_SIZE);

        const initRes = await initPublishFromFile(accessToken, {
          caption: post.caption,
          privacyLevel: post.privacyLevel,
          disableDuet: post.disableDuet,
          disableComment: post.disableComment,
          disableStitch: post.disableStitch,
          videoSize,
          chunkSize: CHUNK_SIZE,
          totalChunkCount,
        });

        if (initRes.error?.code !== 'ok') {
          throw new Error(initRes.error?.message ?? 'Failed to init upload');
        }

        publishId = initRes.data.publish_id;
        const uploadUrl = initRes.data.upload_url!;

        for (let i = 0; i < totalChunkCount; i++) {
          const start = i * CHUNK_SIZE;
          const end = Math.min(start + CHUNK_SIZE, videoSize) - 1;
          const chunk = videoBuffer.slice(start, end + 1);
          const res = await uploadVideoChunk(uploadUrl, chunk, start, end, videoSize);
          if (!res.ok && res.status !== 206) {
            throw new Error(`Chunk ${i + 1} upload failed`);
          }
        }
      }

      savePost({
        ...post,
        status: 'published',
        tiktokPublishId: publishId,
        publishedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        errorMessage: undefined,
      });

      results.push({ id: post.id, status: 'published' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      savePost({
        ...post,
        status: 'failed',
        errorMessage: message,
        updatedAt: new Date().toISOString(),
      });
      results.push({ id: post.id, status: 'failed', error: message });
    }
  }

  return NextResponse.json({ processed: results.length, results });
}
