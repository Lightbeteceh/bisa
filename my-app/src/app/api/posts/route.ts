import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getPosts, savePost } from '@/lib/db';
import { ScheduledPost, PrivacyLevel, VideoSource } from '@/types';

export async function GET() {
  const posts = getPosts();
  return NextResponse.json(posts);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const {
    caption,
    videoUrl,
    videoPath,
    videoSource,
    privacyLevel,
    disableDuet,
    disableComment,
    disableStitch,
    scheduledAt,
  } = body as {
    caption: string;
    videoUrl?: string;
    videoPath?: string;
    videoSource: VideoSource;
    privacyLevel: PrivacyLevel;
    disableDuet: boolean;
    disableComment: boolean;
    disableStitch: boolean;
    scheduledAt?: string;
  };

  if (!caption?.trim()) {
    return NextResponse.json({ error: 'Caption is required' }, { status: 400 });
  }
  if (videoSource === 'PULL_FROM_URL' && !videoUrl?.trim()) {
    return NextResponse.json({ error: 'Video URL is required' }, { status: 400 });
  }
  if (videoSource === 'FILE_UPLOAD' && !videoPath?.trim()) {
    return NextResponse.json({ error: 'Video file is required' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const post: ScheduledPost = {
    id: uuidv4(),
    caption: caption.trim(),
    videoUrl,
    videoPath,
    videoSource,
    privacyLevel: privacyLevel ?? 'PUBLIC_TO_EVERYONE',
    disableDuet: disableDuet ?? false,
    disableComment: disableComment ?? false,
    disableStitch: disableStitch ?? false,
    scheduledAt: scheduledAt ?? undefined,
    createdAt: now,
    updatedAt: now,
    status: scheduledAt ? 'scheduled' : 'draft',
  };

  savePost(post);
  return NextResponse.json(post, { status: 201 });
}
