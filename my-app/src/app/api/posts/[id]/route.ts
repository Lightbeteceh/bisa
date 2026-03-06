import { NextRequest, NextResponse } from 'next/server';
import { getPost, savePost, deletePost } from '@/lib/db';
import { PrivacyLevel } from '@/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const post = getPost(params.id);
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }
  return NextResponse.json(post);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const post = getPost(params.id);
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }

  if (post.status === 'published') {
    return NextResponse.json(
      { error: 'Cannot edit a published post' },
      { status: 400 }
    );
  }

  const body = await request.json();
  const updated = {
    ...post,
    ...body,
    id: post.id,
    createdAt: post.createdAt,
    updatedAt: new Date().toISOString(),
    privacyLevel: (body.privacyLevel ?? post.privacyLevel) as PrivacyLevel,
    status: body.scheduledAt ? 'scheduled' as const : (body.status ?? post.status),
  };

  savePost(updated);
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const deleted = deletePost(params.id);
  if (!deleted) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
