'use client';

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PrivacyLevel, VideoSource } from '@/types';

const PRIVACY_OPTIONS: { value: PrivacyLevel; label: string; desc: string }[] = [
  { value: 'PUBLIC_TO_EVERYONE', label: '🌍 Public', desc: 'Everyone can see this video' },
  { value: 'MUTUAL_FOLLOW_FRIENDS', label: '👥 Friends', desc: 'Only mutual followers' },
  { value: 'SELF_ONLY', label: '🔒 Private', desc: 'Only you can see this' },
];

export default function CreatePost() {
  const router = useRouter();

  // Form state
  const [caption, setCaption] = useState('');
  const [videoSource, setVideoSource] = useState<VideoSource>('PULL_FROM_URL');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoPath, setVideoPath] = useState('');
  const [videoName, setVideoName] = useState('');
  const [privacyLevel, setPrivacyLevel] = useState<PrivacyLevel>('PUBLIC_TO_EVERYONE');
  const [disableDuet, setDisableDuet] = useState(false);
  const [disableComment, setDisableComment] = useState(false);
  const [disableStitch, setDisableStitch] = useState(false);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');

  // UI state
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadFile = useCallback(async (file: File) => {
    setUploading(true);
    setError('');
    const formData = new FormData();
    formData.append('video', file);
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      setError(data.error ?? 'Upload failed');
      return;
    }
    setVideoPath(data.path);
    setVideoName(data.name);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const body: Record<string, unknown> = {
      caption,
      videoSource,
      privacyLevel,
      disableDuet,
      disableComment,
      disableStitch,
      scheduledAt: scheduleEnabled && scheduledAt ? scheduledAt : undefined,
    };

    if (videoSource === 'PULL_FROM_URL') {
      body.videoUrl = videoUrl;
    } else {
      body.videoPath = videoPath;
    }

    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setError(data.error ?? 'Failed to create post');
      return;
    }

    router.push('/');
  };

  const charCount = caption.length;
  const maxChars = 2200;

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Simple nav */}
      <header className="sticky top-0 z-50 border-b border-zinc-800 bg-black/80 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="text-zinc-400 hover:text-white transition-colors flex items-center gap-1"
          >
            ← Back
          </Link>
          <span className="font-semibold">Create Post</span>
          <div className="w-16" />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Caption */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Caption <span className="text-red-400">*</span>
            </label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write your caption… #hashtag @mention"
              rows={4}
              maxLength={maxChars}
              required
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-[#fe2c55] resize-none transition-colors"
            />
            <p className={`text-xs mt-1 text-right ${charCount > maxChars * 0.9 ? 'text-yellow-400' : 'text-zinc-600'}`}>
              {charCount}/{maxChars}
            </p>
          </div>

          {/* Video source tabs */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Video Source
            </label>
            <div className="flex gap-2 mb-4">
              {([
                { value: 'PULL_FROM_URL', label: '🔗 Video URL' },
                { value: 'FILE_UPLOAD', label: '📁 Upload File' },
              ] as { value: VideoSource; label: string }[]).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setVideoSource(opt.value);
                    setError('');
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    videoSource === opt.value
                      ? 'bg-[#fe2c55] text-white'
                      : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {videoSource === 'PULL_FROM_URL' ? (
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://example.com/video.mp4"
                required
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-[#fe2c55] transition-colors"
              />
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`relative cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-colors ${
                  dragOver
                    ? 'border-[#fe2c55] bg-[#fe2c55]/5'
                    : 'border-zinc-700 hover:border-zinc-500'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                {uploading ? (
                  <div>
                    <div className="w-8 h-8 border-2 border-[#fe2c55] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-sm text-zinc-400">Uploading…</p>
                  </div>
                ) : videoPath ? (
                  <div>
                    <p className="text-green-400 font-medium mb-1">✓ Uploaded</p>
                    <p className="text-sm text-zinc-400">{videoName}</p>
                    <p className="text-xs text-zinc-600 mt-2">Click to replace</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-4xl mb-3">🎬</p>
                    <p className="text-sm text-zinc-300 font-medium">
                      Drop a video here or click to browse
                    </p>
                    <p className="text-xs text-zinc-600 mt-1">MP4, MOV, AVI up to 500 MB</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Privacy */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Privacy
            </label>
            <div className="grid gap-2 sm:grid-cols-3">
              {PRIVACY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPrivacyLevel(opt.value)}
                  className={`text-left px-4 py-3 rounded-xl border transition-colors ${
                    privacyLevel === opt.value
                      ? 'border-[#fe2c55] bg-[#fe2c55]/10'
                      : 'border-zinc-700 bg-zinc-900 hover:border-zinc-500'
                  }`}
                >
                  <p className="text-sm font-medium">{opt.label}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Interaction settings */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-3">
              Interaction Settings
            </label>
            <div className="space-y-2">
              {([
                { key: 'disableDuet', label: 'Disable Duet', value: disableDuet, set: setDisableDuet },
                { key: 'disableComment', label: 'Disable Comments', value: disableComment, set: setDisableComment },
                { key: 'disableStitch', label: 'Disable Stitch', value: disableStitch, set: setDisableStitch },
              ] as const).map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <div
                    onClick={() => item.set(!item.value)}
                    className={`w-10 h-5 rounded-full relative transition-colors ${
                      item.value ? 'bg-[#fe2c55]' : 'bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                        item.value ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </div>
                  <span className="text-sm text-zinc-300 group-hover:text-zinc-100 transition-colors">
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Scheduling */}
          <div>
            <label className="flex items-center gap-3 cursor-pointer group mb-3">
              <div
                onClick={() => { setScheduleEnabled(!scheduleEnabled); setScheduledAt(''); }}
                className={`w-10 h-5 rounded-full relative transition-colors ${
                  scheduleEnabled ? 'bg-blue-500' : 'bg-zinc-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    scheduleEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </div>
              <span className="text-sm font-medium text-zinc-300">Schedule for later</span>
            </label>

            {scheduleEnabled && (
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                min={new Date(Date.now() + 60_000).toISOString().slice(0, 16)}
                required={scheduleEnabled}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:border-blue-500 transition-colors"
              />
            )}
          </div>

          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 rounded-lg p-3">
              ⚠ {error}
            </p>
          )}

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting || uploading}
              className="flex-1 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-[#fe2c55] to-[#ff6d4a] hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting
                ? 'Saving…'
                : scheduleEnabled
                ? '🕐 Schedule Post'
                : '💾 Save as Draft'}
            </button>
            <Link
              href="/"
              className="px-6 py-3 rounded-xl font-medium text-zinc-400 bg-zinc-900 border border-zinc-700 hover:border-zinc-500 hover:text-zinc-200 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}
